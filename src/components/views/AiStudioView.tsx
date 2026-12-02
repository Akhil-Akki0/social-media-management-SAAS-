import { useEffect, useState } from 'react';
import type { GeneratedCopyResponse, PlatformCopy, PlatformId, VideoItem } from '../../types';
import { DEFAULT_COPY, formatDuration } from '../../utils/storage';

interface AiStudioViewProps {
  videos: VideoItem[];
  selectedVideoId: string | null;
  defaultTone: string;
  onSelectVideo: (id: string | null) => void;
  onSaveCopyToVideo: (videoId: string, copy: PlatformCopy) => void;
  onSendToScheduler: (videoId: string) => void;
  onUploadClick: () => void;
}

const TONES = ['Clear & Engaging', 'Educational', 'Behind-the-Scenes', 'Punchy & Short'];

export function AiStudioView({
  videos,
  selectedVideoId,
  defaultTone,
  onSelectVideo,
  onSaveCopyToVideo,
  onSendToScheduler,
  onUploadClick,
}: AiStudioViewProps) {
  const activeVideo = videos.find((v) => v.id === selectedVideoId) ?? videos[0] ?? null;

  const [workingTitle, setWorkingTitle] = useState('');
  const [topicNotes, setTopicNotes] = useState('');
  const [tone, setTone] = useState(defaultTone || 'Clear & Engaging');
  const [activeTab, setActiveTab] = useState<PlatformId>('youtube');
  const [copy, setCopy] = useState<PlatformCopy>({ ...DEFAULT_COPY });

  const [generating, setGenerating] = useState(false);
  const [refining, setRefining] = useState(false);
  const [refinePrompt, setRefinePrompt] = useState('');
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (activeVideo) {
      setWorkingTitle(activeVideo.title);
      setTopicNotes(activeVideo.notes);
      setCopy({ ...DEFAULT_COPY, ...activeVideo.copy });
    }
    setError('');
    setStatusMessage('');
  }, [activeVideo?.id]);

  const handleGenerate = async () => {
    setError('');
    setStatusMessage('');
    if (!workingTitle.trim() && !topicNotes.trim()) {
      setError('Enter a video title or brief topic summary before generating copy.');
      return;
    }

    setGenerating(true);
    try {
      const response = await fetch('/api/ai/generate-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          videoTitle: workingTitle.trim(),
          fileName: activeVideo?.fileName || '',
          durationSeconds: activeVideo?.durationSeconds || 0,
          topicOrNotes: topicNotes.trim(),
          tone,
          platforms: activeVideo?.platforms.length
            ? activeVideo.platforms
            : ['youtube', 'instagram', 'facebook'],
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate AI copy.');
      }

      const generated = data as GeneratedCopyResponse;
      const updatedCopy: PlatformCopy = {
        youtubeTitle: generated.youtube?.title || workingTitle,
        youtubeDescription: generated.youtube?.description || '',
        youtubeTags: Array.isArray(generated.youtube?.tags) ? generated.youtube.tags : [],
        instagramCaption: generated.instagram?.caption || '',
        instagramHashtags: Array.isArray(generated.instagram?.hashtags)
          ? generated.instagram.hashtags
          : [],
        facebookCopy: generated.facebook?.postCopy || '',
        facebookHashtags: Array.isArray(generated.facebook?.hashtags)
          ? generated.facebook.hashtags
          : [],
        hookSuggestion: generated.hookSuggestion || '',
        titleVariations: Array.isArray(generated.titleVariations) ? generated.titleVariations : [],
        thumbnailIdeas: Array.isArray(generated.thumbnailIdeas) ? generated.thumbnailIdeas : [],
      };

      setCopy(updatedCopy);
      if (activeVideo) {
        onSaveCopyToVideo(activeVideo.id, updatedCopy);
        setStatusMessage('Generated and saved draft copy to this video.');
      } else {
        setStatusMessage('Generated draft copy.');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI Studio service.');
    } finally {
      setGenerating(false);
    }
  };

  const handleRefine = async (instructionOverride?: string) => {
    const instruction = (instructionOverride || refinePrompt).trim();
    if (!instruction) return;

    const currentText =
      activeTab === 'youtube'
        ? copy.youtubeDescription
        : activeTab === 'instagram'
          ? copy.instagramCaption
          : copy.facebookCopy;

    if (!currentText.trim()) {
      setError('Generate or enter copy for this platform before refining.');
      return;
    }

    setRefining(true);
    setError('');
    try {
      const response = await fetch('/api/ai/refine-copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentText,
          instruction,
          platform: activeTab,
          tone,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to refine copy.');
      }
      const nextText = data.refinedText || currentText;
      const updated: PlatformCopy = {
        ...copy,
        ...(activeTab === 'youtube' ? { youtubeDescription: nextText } : {}),
        ...(activeTab === 'instagram' ? { instagramCaption: nextText } : {}),
        ...(activeTab === 'facebook' ? { facebookCopy: nextText } : {}),
      };
      setCopy(updated);
      if (activeVideo) onSaveCopyToVideo(activeVideo.id, updated);
      setRefinePrompt('');
      setStatusMessage(`Refined ${activeTab} copy.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to refine copy.');
    } finally {
      setRefining(false);
    }
  };

  const handleCopyText = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  const handleSaveManualEdits = () => {
    if (!activeVideo) return;
    onSaveCopyToVideo(activeVideo.id, copy);
    setStatusMessage('Saved changes to video metadata.');
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Left: Brief & Generator Controls */}
        <section className="xl:col-span-1 rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-5">
          <div>
            <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              AI Studio Brief
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Draft tailored titles, hooks, captions, and hashtags for every channel
            </p>
          </div>

          {videos.length > 0 ? (
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Source Video
              </span>
              <select
                value={activeVideo?.id || ''}
                onChange={(e) => onSelectVideo(e.target.value || null)}
                className="h-11 px-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
              >
                {videos.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.title} ({formatDuration(v.durationSeconds)})
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <div className="rounded-lg bg-light-surface-container-low/75 dark:bg-dark-surface-container-low border border-dashed border-light-outline-variant/70 dark:border-dark-outline-variant p-3.5 flex items-center justify-between gap-3">
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No videos uploaded yet — draft from a topic or upload first.
              </span>
              <button
                type="button"
                onClick={onUploadClick}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline shrink-0"
              >
                Upload
              </button>
            </div>
          )}

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Working Title
            </span>
            <input
              type="text"
              value={workingTitle}
              onChange={(e) => setWorkingTitle(e.target.value)}
              placeholder="e.g. How we batch-film 5 short videos in one hour"
              className="h-11 px-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-pastel-purple"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Context &amp; Key Points
            </span>
            <textarea
              rows={4}
              value={topicNotes}
              onChange={(e) => setTopicNotes(e.target.value)}
              placeholder="Outline what viewers learn, tools shown, or the call to action..."
              className="p-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-pastel-purple resize-y"
            />
          </label>

          <div className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Editorial Tone
            </span>
            <div className="grid grid-cols-2 gap-2">
              {TONES.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTone(t)}
                  className={`h-9 px-3 rounded-md font-label text-label-sm border transition-colors truncate ${
                    tone === t
                      ? 'bg-pastel-purple/75 dark:bg-dark-primary/25 border-light-primary/50 text-light-primary dark:text-dark-primary'
                      : 'bg-light-surface-container-low/70 dark:bg-dark-surface-container-low border-light-outline-variant/45 dark:border-dark-outline-variant/50 text-light-on-surface-variant dark:text-dark-on-surface-variant'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md bg-light-error-container dark:bg-dark-error-container px-3.5 py-2.5 text-light-on-error-container dark:text-dark-on-error-container font-body text-body-sm"
            >
              {error}
            </div>
          )}

          {statusMessage && (
            <div className="rounded-md bg-pastel-mint dark:bg-success/25 px-3.5 py-2.5 text-success dark:text-pastel-mint font-body text-body-sm">
              {statusMessage}
            </div>
          )}

          <button
            type="button"
            disabled={generating}
            onClick={handleGenerate}
            className="h-11 px-5 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-lg shadow-[0_10px_24px_-8px_var(--theme-glow-strong)] transition-colors whitespace-nowrap disabled:opacity-60 inline-flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
            <span>{generating ? 'Drafting copy...' : 'Generate Platform Copy'}</span>
          </button>
        </section>

        {/* Right: Platform Copy Workspace */}
        <section className="xl:col-span-2 rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-5">
          {/* Title Variations & Hook */}
          {(copy.titleVariations && copy.titleVariations.length > 0) || copy.hookSuggestion ? (
            <div className="rounded-lg bg-light-surface-container-low/75 dark:bg-dark-surface-container-low border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-4 flex flex-col gap-3">
              {copy.hookSuggestion && (
                <div>
                  <div className="font-label text-label-sm text-light-primary dark:text-dark-primary">
                    Opening 3-Second Hook
                  </div>
                  <p className="font-body text-body-md text-light-on-surface dark:text-dark-on-surface mt-0.5">
                    {copy.hookSuggestion}
                  </p>
                </div>
              )}
              {copy.titleVariations && copy.titleVariations.length > 0 && (
                <div>
                  <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1.5">
                    Title Ideas (click to apply to YouTube)
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {copy.titleVariations.map((titleOpt, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          const updated = { ...copy, youtubeTitle: titleOpt };
                          setCopy(updated);
                          setActiveTab('youtube');
                        }}
                        className="text-left rounded-md px-3 py-2 bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/40 dark:border-dark-outline-variant/50 hover:border-light-primary font-title text-title-md text-light-on-surface dark:text-dark-on-surface transition-colors"
                      >
                        {idx + 1}. {titleOpt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}

          {/* Platform Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/50">
              {(['youtube', 'instagram', 'facebook'] as PlatformId[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-1.5 rounded-md font-label text-label-md capitalize transition-colors whitespace-nowrap ${
                    activeTab === tab
                      ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeVideo && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveManualEdits}
                  className="h-9 px-3.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:bg-pastel-purple/40 transition-colors whitespace-nowrap"
                >
                  Save Copy
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleSaveManualEdits();
                    onSendToScheduler(activeVideo.id);
                  }}
                  className="h-9 px-3.5 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-md transition-colors whitespace-nowrap"
                >
                  Send to Scheduler
                </button>
              </div>
            )}
          </div>

          {/* Active Platform Editor */}
          {activeTab === 'youtube' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    YouTube Video Title
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText('yt-title', copy.youtubeTitle)}
                    className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
                  >
                    {copiedField === 'yt-title' ? 'Copied' : 'Copy title'}
                  </button>
                </div>
                <input
                  type="text"
                  value={copy.youtubeTitle}
                  onChange={(e) => setCopy({ ...copy, youtubeTitle: e.target.value })}
                  placeholder="YouTube title will appear here..."
                  className="h-11 px-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    YouTube Description
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyText('yt-desc', copy.youtubeDescription)}
                    className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
                  >
                    {copiedField === 'yt-desc' ? 'Copied' : 'Copy description'}
                  </button>
                </div>
                <textarea
                  rows={6}
                  value={copy.youtubeDescription}
                  onChange={(e) => setCopy({ ...copy, youtubeDescription: e.target.value })}
                  placeholder="Structured YouTube description with summary and call to action..."
                  className="p-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary resize-y"
                />
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Tags (comma separated)
                </span>
                <input
                  type="text"
                  value={copy.youtubeTags.join(', ')}
                  onChange={(e) =>
                    setCopy({
                      ...copy,
                      youtubeTags: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="video workflow, creator tips, behind the scenes"
                  className="h-11 px-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:outline-none focus:border-light-primary"
                />
              </label>
            </div>
          )}

          {activeTab === 'instagram' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Instagram Reels Caption
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        'ig-cap',
                        `${copy.instagramCaption}\n\n${copy.instagramHashtags
                          .map((h) => (h.startsWith('#') ? h : `#${h}`))
                          .join(' ')}`
                      )
                    }
                    className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
                  >
                    {copiedField === 'ig-cap' ? 'Copied' : 'Copy caption + tags'}
                  </button>
                </div>
                <textarea
                  rows={6}
                  value={copy.instagramCaption}
                  onChange={(e) => setCopy({ ...copy, instagramCaption: e.target.value })}
                  placeholder="Instagram Reels caption..."
                  className="p-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary resize-y"
                />
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Hashtags (space or comma separated)
                </span>
                <input
                  type="text"
                  value={copy.instagramHashtags
                    .map((h) => (h.startsWith('#') ? h : `#${h}`))
                    .join(' ')}
                  onChange={(e) =>
                    setCopy({
                      ...copy,
                      instagramHashtags: e.target.value
                        .split(/[\s,]+/)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="#videoproduction #creatorstudio #reels"
                  className="h-11 px-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:outline-none focus:border-light-primary"
                />
              </label>
            </div>
          )}

          {activeTab === 'facebook' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Facebook Page Post Copy
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      handleCopyText(
                        'fb-copy',
                        `${copy.facebookCopy}\n\n${copy.facebookHashtags
                          .map((h) => (h.startsWith('#') ? h : `#${h}`))
                          .join(' ')}`
                      )
                    }
                    className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
                  >
                    {copiedField === 'fb-copy' ? 'Copied' : 'Copy post'}
                  </button>
                </div>
                <textarea
                  rows={6}
                  value={copy.facebookCopy}
                  onChange={(e) => setCopy({ ...copy, facebookCopy: e.target.value })}
                  placeholder="Conversational Facebook post copy..."
                  className="p-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary resize-y"
                />
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                  Facebook Hashtags
                </span>
                <input
                  type="text"
                  value={copy.facebookHashtags
                    .map((h) => (h.startsWith('#') ? h : `#${h}`))
                    .join(' ')}
                  onChange={(e) =>
                    setCopy({
                      ...copy,
                      facebookHashtags: e.target.value
                        .split(/[\s,]+/)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="#facebookreels #creator"
                  className="h-11 px-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm focus:outline-none focus:border-light-primary"
                />
              </label>
            </div>
          )}

          {/* Quick AI Refinement Bar */}
          <div className="pt-4 border-t border-light-outline-variant/35 dark:border-dark-outline-variant/45 flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Quick refine:
              </span>
              {['Make shorter', 'Add discussion question CTA', 'More conversational'].map(
                (preset) => (
                  <button
                    key={preset}
                    type="button"
                    disabled={refining}
                    onClick={() => handleRefine(preset)}
                    className="h-8 px-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/45 dark:border-dark-outline-variant/50 text-light-on-surface dark:text-dark-on-surface font-label text-label-sm hover:border-light-primary transition-colors disabled:opacity-50"
                  >
                    {preset}
                  </button>
                )
              )}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={refinePrompt}
                onChange={(e) => setRefinePrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleRefine();
                  }
                }}
                placeholder={`Refine ${activeTab} copy (e.g. emphasize 60-second setup)...`}
                className="flex-1 h-10 px-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:border-light-primary"
              />
              <button
                type="button"
                disabled={refining || !refinePrompt.trim()}
                onClick={() => handleRefine()}
                className="h-10 px-4 rounded-md bg-light-secondary hover:opacity-90 text-light-on-secondary font-label text-label-md transition-opacity whitespace-nowrap disabled:opacity-50"
              >
                {refining ? 'Refining...' : 'Refine'}
              </button>
            </div>
          </div>

          {copy.thumbnailIdeas && copy.thumbnailIdeas.length > 0 && (
            <div className="rounded-lg bg-light-surface-container-low/65 dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/50 p-4">
              <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mb-1">
                Thumbnail Framing Ideas
              </div>
              <ul className="list-disc pl-5 flex flex-col gap-1 font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                {copy.thumbnailIdeas.map((idea, i) => (
                  <li key={i}>{idea}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
