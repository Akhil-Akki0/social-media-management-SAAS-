import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_COOKIE_NAME = 'toclks_session';
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

interface StoredUser {
  email: string;
  passwordSalt: string;
  passwordHash: string;
  name: string;
  creatorFocus: string;
  profileCompleted: boolean;
  defaultTone: string;
  defaultPlatforms: ('youtube' | 'instagram' | 'facebook')[];
}

interface StoredSession {
  tokenHash: string;
  email: string;
  rememberMe: boolean;
  expiresAt: number;
}

// Server-side in-memory stores (no plaintext passwords, no hardcoded demo accounts)
const usersStore = new Map<string, StoredUser>();
const sessionsStore = new Map<string, StoredSession>();

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function signToken(token: string): string {
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(token).digest('hex');
  return `${token}.${sig}`;
}

function verifySignedToken(cookieValue: string): string | null {
  const dotIdx = cookieValue.lastIndexOf('.');
  if (dotIdx <= 0) return null;
  const token = cookieValue.slice(0, dotIdx);
  const sig = cookieValue.slice(dotIdx + 1);
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(token).digest('hex');
  const sigBuf = Buffer.from(sig, 'hex');
  const expBuf = Buffer.from(expectedSig, 'hex');
  if (sigBuf.length !== expBuf.length || sigBuf.length === 0) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  return token;
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      result[k] = decodeURIComponent(v);
    }
  }
  return result;
}

function isHttpsRequest(req: Request): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') return true;
  return req.secure;
}

function setSessionCookie(req: Request, res: Response, signedValue: string, rememberMe: boolean): void {
  const attrs = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(signedValue)}`,
    'HttpOnly',
    'Path=/',
  ];
  if (rememberMe) {
    attrs.push(`Max-Age=${30 * 24 * 60 * 60}`);
  }
  if (isHttpsRequest(req)) {
    attrs.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    attrs.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function clearSessionCookie(req: Request, res: Response): void {
  const attrs = [
    `${SESSION_COOKIE_NAME}=`,
    'HttpOnly',
    'Path=/',
    'Max-Age=0',
  ];
  if (isHttpsRequest(req)) {
    attrs.push('SameSite=None', 'Secure', 'Partitioned');
  } else {
    attrs.push('SameSite=Lax');
  }
  res.setHeader('Set-Cookie', attrs.join('; '));
}

function verifyMutationOrigin(req: Request): boolean {
  if (req.headers['x-requested-with'] === 'XMLHttpRequest') return true;
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '').toString().split(',')[0].trim();
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function getAuthenticatedSession(req: Request): { session: StoredSession; user: StoredUser } | null {
  const cookies = parseCookies(req);
  const rawCookie = cookies[SESSION_COOKIE_NAME];
  if (!rawCookie) return null;
  const token = verifySignedToken(rawCookie);
  if (!token) return null;
  const tokenHash = hashToken(token);
  const session = sessionsStore.get(tokenHash);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    sessionsStore.delete(tokenHash);
    return null;
  }
  const user = usersStore.get(session.email);
  if (!user) {
    sessionsStore.delete(tokenHash);
    return null;
  }
  return { session, user };
}

function serializeUser(user: StoredUser) {
  return {
    email: user.email,
    name: user.name,
    creatorFocus: user.creatorFocus,
    profileCompleted: user.profileCompleted,
    defaultTone: user.defaultTone,
    defaultPlatforms: user.defaultPlatforms,
  };
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, hasGeminiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // Check current HttpOnly session on startup
  app.get('/api/auth/session', (req, res) => {
    const auth = getAuthenticatedSession(req);
    if (!auth) {
      res.json({ authenticated: false, rememberMe: false });
      return;
    }
    res.json({
      authenticated: true,
      rememberMe: auth.session.rememberMe,
      expiresAt: new Date(auth.session.expiresAt).toISOString(),
      user: serializeUser(auth.user),
    });
  });

  // Register a new user account (hashed with scrypt, HttpOnly session cookie)
  app.post('/api/auth/register', (req, res) => {
    if (!verifyMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }

    const { email = '', password = '', name = '', rememberMe = true } = req.body ?? {};
    const normalizedEmail = String(email).trim().toLowerCase();
    const rawPassword = String(password);
    const trimmedName = String(name).trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (rawPassword.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (usersStore.has(normalizedEmail)) {
      res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
      return;
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const passwordHash = hashPassword(rawPassword, salt);

    const newUser: StoredUser = {
      email: normalizedEmail,
      passwordSalt: salt,
      passwordHash,
      name: trimmedName,
      creatorFocus: '',
      profileCompleted: false,
      defaultTone: 'Clear & Engaging',
      defaultPlatforms: ['youtube', 'instagram', 'facebook'],
    };
    usersStore.set(normalizedEmail, newUser);

    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(token);
    const persist = Boolean(rememberMe);
    const ttlMs = persist ? 30 * 24 * 60 * 60 * 1000 : 4 * 60 * 60 * 1000;
    const expiresAt = Date.now() + ttlMs;

    sessionsStore.set(tokenHash, {
      tokenHash,
      email: normalizedEmail,
      rememberMe: persist,
      expiresAt,
    });

    setSessionCookie(req, res, signToken(token), persist);
    res.status(201).json({
      authenticated: true,
      rememberMe: persist,
      expiresAt: new Date(expiresAt).toISOString(),
      user: serializeUser(newUser),
    });
  });

  // Login with email, password, and Remember Me preference
  app.post('/api/auth/login', (req, res) => {
    if (!verifyMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }

    const { email = '', password = '', rememberMe = false } = req.body ?? {};
    const normalizedEmail = String(email).trim().toLowerCase();
    const rawPassword = String(password);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail) || !rawPassword) {
      res.status(400).json({ error: 'Please provide both a valid email address and password.' });
      return;
    }

    const user = usersStore.get(normalizedEmail);
    if (!user || !verifyPassword(rawPassword, user.passwordSalt, user.passwordHash)) {
      res.status(401).json({
        error:
          'Invalid email or password. If you have not created an account in this session yet, please register first.',
      });
      return;
    }

    const token = crypto.randomBytes(32).toString('hex');
    const tokenHash = hashToken(token);
    const persist = Boolean(rememberMe);
    const ttlMs = persist ? 30 * 24 * 60 * 60 * 1000 : 4 * 60 * 60 * 1000;
    const expiresAt = Date.now() + ttlMs;

    sessionsStore.set(tokenHash, {
      tokenHash,
      email: normalizedEmail,
      rememberMe: persist,
      expiresAt,
    });

    setSessionCookie(req, res, signToken(token), persist);
    res.json({
      authenticated: true,
      rememberMe: persist,
      expiresAt: new Date(expiresAt).toISOString(),
      user: serializeUser(user),
    });
  });

  // Update authenticated user's profile
  app.post('/api/auth/profile', (req, res) => {
    if (!verifyMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }

    const auth = getAuthenticatedSession(req);
    if (!auth) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }

    const { name, creatorFocus, defaultTone, defaultPlatforms, profileCompleted } = req.body ?? {};
    if (typeof name === 'string') auth.user.name = name.trim();
    if (typeof creatorFocus === 'string') auth.user.creatorFocus = creatorFocus.trim();
    if (typeof defaultTone === 'string' && defaultTone.trim()) {
      auth.user.defaultTone = defaultTone.trim();
    }
    if (Array.isArray(defaultPlatforms)) {
      const valid = defaultPlatforms.filter(
        (p): p is 'youtube' | 'instagram' | 'facebook' =>
          p === 'youtube' || p === 'instagram' || p === 'facebook'
      );
      auth.user.defaultPlatforms = valid;
    }
    if (typeof profileCompleted === 'boolean') {
      auth.user.profileCompleted = profileCompleted;
    }

    res.json({ user: serializeUser(auth.user) });
  });

  // Honest password reset request endpoint (no fake emailed token or auth bypass)
  app.post('/api/auth/forgot-password', (req, res) => {
    if (!verifyMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }

    const { email = '' } = req.body ?? {};
    const normalizedEmail = String(email).trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }

    res.json({
      accepted: true,
      emailDeliveryConfigured: false,
      message:
        'Password reset request validated. Automated reset emails require an outbound email provider connected to your production auth backend.',
    });
  });

  // Logout & revoke active session token
  app.post('/api/auth/logout', (req, res) => {
    if (!verifyMutationOrigin(req)) {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }

    const cookies = parseCookies(req);
    const rawCookie = cookies[SESSION_COOKIE_NAME];
    if (rawCookie) {
      const token = verifySignedToken(rawCookie);
      if (token) {
        sessionsStore.delete(hashToken(token));
      }
    }
    clearSessionCookie(req, res);
    res.json({ ok: true });
  });

  app.post('/api/ai/generate-copy', async (req, res) => {
    try {
      const {
        videoTitle = '',
        fileName = '',
        durationSeconds = 0,
        topicOrNotes = '',
        tone = 'Clear & Engaging',
        platforms = ['youtube', 'instagram', 'facebook'],
      } = req.body ?? {};

      if (!String(topicOrNotes).trim() && !String(videoTitle).trim() && !String(fileName).trim()) {
        res.status(400).json({ error: 'Please provide a video topic, working title, or file name.' });
        return;
      }

      const ai = getAiClient();

      const prompt = [
        'Prepare multi-platform video publishing copy for a creator workspace.',
        `Working Title: ${videoTitle || 'Untitled Video'}`,
        `File Name: ${fileName || 'local-video.mp4'}`,
        `Duration (seconds): ${durationSeconds || 'Unknown'}`,
        `Tone: ${tone}`,
        `Target Platforms: ${Array.isArray(platforms) ? platforms.join(', ') : 'youtube, instagram, facebook'}`,
        `Video Context & Notes: ${topicOrNotes || 'General creator video update'}`,
        '',
        'Generate tailored, high-clarity copy for each platform:',
        '- 3 concise title variations',
        '- A 1-sentence opening hook for the first 3 seconds of the video',
        '- YouTube: SEO-friendly title, structured description with chapters/CTA, and 6-8 relevant tags',
        '- Instagram: Scroll-stopping Reels caption and 8-12 concise hashtags (without # prefix or with #, consistent clean strings)',
        '- Facebook: Conversational Page video/Reels post copy and 4-6 hashtags',
        '- 2 practical thumbnail visual framing ideas',
      ].join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are an editorial video copy strategist for Toclks. Write natural, human, jargon-free titles, captions, descriptions, and hashtags tailored to YouTube, Instagram, and Facebook. Avoid generic buzzwords.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              titleVariations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Three distinct video title ideas.',
              },
              hookSuggestion: {
                type: Type.STRING,
                description: 'A punchy opening spoken or on-screen hook for the first 3 seconds.',
              },
              youtube: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['title', 'description', 'tags'],
              },
              instagram: {
                type: Type.OBJECT,
                properties: {
                  caption: { type: Type.STRING },
                  hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['caption', 'hashtags'],
              },
              facebook: {
                type: Type.OBJECT,
                properties: {
                  postCopy: { type: Type.STRING },
                  hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
                },
                required: ['postCopy', 'hashtags'],
              },
              thumbnailIdeas: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'titleVariations',
              'hookSuggestion',
              'youtube',
              'instagram',
              'facebook',
              'thumbnailIdeas',
            ],
          },
        },
      });

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to generate AI copy.';
      console.error('AI Studio generation error:', err);
      const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/ai/refine-copy', async (req, res) => {
    try {
      const { currentText = '', instruction = '', platform = 'youtube', tone = 'Clear & Engaging' } =
        req.body ?? {};

      if (!String(currentText).trim() || !String(instruction).trim()) {
        res.status(400).json({ error: 'Both current copy and a refinement instruction are required.' });
        return;
      }

      const ai = getAiClient();
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Platform: ${platform}\nTone: ${tone}\nInstruction: ${instruction}\n\nCurrent copy:\n${currentText}\n\nReturn only the refined copy text without extra commentary.`,
        config: {
          systemInstruction:
            'You are an editorial video copy editor. Refine the provided social video copy cleanly according to the instruction. Return plain text only.',
        },
      });

      res.json({ refinedText: (response.text ?? '').trim() });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to refine copy.';
      console.error('AI Studio refine error:', err);
      const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Toclks server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
