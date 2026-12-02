import type { PixelTheme } from '../types';

export interface PixelThemeUi {
  header: string;
  footer: string;
  brandTile: string;
  navLink: string;
  accentLink: string;
  heroCard: string;
  sectionCard: string;
  subCard: string;
  benefitCard: string;
  eyebrow: string;
  heading: string;
  body: string;
  muted: string;
  primaryBtn: string;
  secondaryBtn: string;
  switcherShell: string;
  switcherActive: string;
  switcherIdle: string;
  input: string;
  inputIconBtn: string;
  checkbox: string;
  divider: string;
  alertError: string;
  alertInfo: string;
  chipActive: string;
  chipIdle: string;
  iconTiles: [string, string, string, string];
  stepLabels: [string, string, string];
  platformTiles: [string, string, string];
}

export const PIXEL_THEME_UI: Record<PixelTheme, PixelThemeUi> = {
  nebula: {
    header:
      'bg-[#090522]/68 border-[#a855f7]/25 shadow-[0_12px_36px_-16px_rgba(45,20,120,0.55)]',
    footer: 'bg-[#090522]/72 border-[#a855f7]/25',
    brandTile:
      'bg-[#5b2bd6]/85 text-[#7cf5ff] border border-[#a855f7]/45 shadow-[0_8px_20px_-6px_rgba(91,43,214,0.6),inset_0_1px_0_rgba(240,171,252,0.3)]',
    navLink: 'text-[#d4cef5] hover:text-[#7cf5ff]',
    accentLink: 'text-[#7cf5ff] hover:text-[#f0abfc]',
    heroCard:
      'bg-[#0e082b]/68 border-[#a855f7]/35 shadow-[0_24px_64px_-16px_rgba(45,20,120,0.65),inset_0_1px_0_rgba(240,171,252,0.18)]',
    sectionCard:
      'bg-[#0e082b]/72 border-[#a855f7]/32 shadow-[0_24px_64px_-16px_rgba(21,11,61,0.72),inset_0_1px_0_rgba(240,171,252,0.16)]',
    subCard:
      'bg-[#150b3d]/62 border-[#a855f7]/28 hover:border-[#7cf5ff]/50 shadow-[0_12px_30px_-14px_rgba(7,5,26,0.65),inset_0_1px_0_rgba(240,171,252,0.1)]',
    benefitCard:
      'bg-[#110a33]/66 border-[#a855f7]/30 hover:border-[#7cf5ff]/55 shadow-[0_18px_42px_-14px_rgba(21,11,61,0.7),inset_0_1px_0_rgba(240,171,252,0.14)]',
    eyebrow: 'text-[#7cf5ff]',
    heading: 'text-[#f2f0ff]',
    body: 'text-[#d4cef5]',
    muted: 'text-[#a9a4d6]',
    primaryBtn:
      'bg-[#7cf5ff] text-[#07051a] hover:bg-[#a5f3fc] shadow-[0_10px_28px_-8px_rgba(124,245,255,0.45)]',
    secondaryBtn:
      'bg-[#150b3d]/75 border-[#a855f7]/45 text-[#f2f0ff] hover:bg-[#2d1478]/80 hover:border-[#7cf5ff]/55',
    switcherShell: 'bg-[#150b3d]/70 border-[#a855f7]/30',
    switcherActive: 'bg-[#5b2bd6]/75 text-[#7cf5ff] border border-[#7cf5ff]/40 shadow-sm',
    switcherIdle: 'text-[#d4cef5]/80 hover:text-[#f2f0ff]',
    input:
      'bg-[#090522]/75 border-[#a855f7]/35 text-[#f2f0ff] placeholder:text-[#9c94cb] focus:outline-none focus:border-[#7cf5ff] focus:ring-2 focus:ring-[#7cf5ff]/25',
    inputIconBtn: 'text-[#b7afe4] hover:text-[#7cf5ff]',
    checkbox: 'border-[#a855f7]/50 bg-[#090522]/75 text-[#7cf5ff] accent-[#7cf5ff]',
    divider: 'border-[#a855f7]/25',
    alertError: 'bg-[#7a1236]/55 border border-[#fb7185]/45 text-[#ffe4e6]',
    alertInfo: 'bg-[#150b3d]/80 border border-[#7cf5ff]/40 text-[#cffafe]',
    chipActive: 'bg-[#5b2bd6]/55 border-[#7cf5ff]/60 text-[#7cf5ff]',
    chipIdle:
      'bg-[#150b3d]/60 border-[#a855f7]/30 text-[#d4cef5] hover:border-[#7cf5ff]/45',
    iconTiles: [
      'bg-[#5b2bd6]/35 text-[#7cf5ff] border border-[#a855f7]/35',
      'bg-[#a855f7]/25 text-[#f0abfc] border border-[#f0abfc]/30',
      'bg-[#0e7fa8]/30 text-[#7cf5ff] border border-[#7cf5ff]/30',
      'bg-[#16a34a]/25 text-[#86efac] border border-[#86efac]/30',
    ],
    stepLabels: ['text-[#7cf5ff]', 'text-[#f0abfc]', 'text-[#c084fc]'],
    platformTiles: [
      'bg-[#a855f7]/25 text-[#f0abfc] border border-[#f0abfc]/35',
      'bg-[#5b2bd6]/35 text-[#7cf5ff] border border-[#a855f7]/40',
      'bg-[#0e7fa8]/30 text-[#7cf5ff] border border-[#7cf5ff]/35',
    ],
  },
  ocean: {
    header:
      'bg-[#031224]/68 border-[#22d3ee]/25 shadow-[0_12px_36px_-16px_rgba(11,74,111,0.55)]',
    footer: 'bg-[#031224]/72 border-[#22d3ee]/25',
    brandTile:
      'bg-[#0e7fa8]/85 text-[#ffffff] border border-[#22d3ee]/50 shadow-[0_8px_20px_-6px_rgba(34,211,238,0.45),inset_0_1px_0_rgba(165,243,252,0.3)]',
    navLink: 'text-[#ccebf9] hover:text-[#22d3ee]',
    accentLink: 'text-[#22d3ee] hover:text-[#a5f3fc]',
    heroCard:
      'bg-[#04172b]/68 border-[#22d3ee]/35 shadow-[0_24px_64px_-16px_rgba(6,32,58,0.7),inset_0_1px_0_rgba(165,243,252,0.18)]',
    sectionCard:
      'bg-[#04172b]/72 border-[#22d3ee]/32 shadow-[0_24px_64px_-16px_rgba(2,6,23,0.75),inset_0_1px_0_rgba(165,243,252,0.16)]',
    subCard:
      'bg-[#06203a]/62 border-[#22d3ee]/28 hover:border-[#a5f3fc]/50 shadow-[0_12px_30px_-14px_rgba(2,6,23,0.65),inset_0_1px_0_rgba(165,243,252,0.1)]',
    benefitCard:
      'bg-[#061d36]/66 border-[#22d3ee]/30 hover:border-[#a5f3fc]/55 shadow-[0_18px_42px_-14px_rgba(2,6,23,0.7),inset_0_1px_0_rgba(165,243,252,0.14)]',
    eyebrow: 'text-[#22d3ee]',
    heading: 'text-[#f0f9ff]',
    body: 'text-[#ccebf9]',
    muted: 'text-[#93c5fd]',
    primaryBtn:
      'bg-[#22d3ee] text-[#020617] hover:bg-[#a5f3fc] shadow-[0_10px_28px_-8px_rgba(34,211,238,0.45)]',
    secondaryBtn:
      'bg-[#06203a]/75 border-[#22d3ee]/45 text-[#f0f9ff] hover:bg-[#0b4a6f]/80 hover:border-[#a5f3fc]/55',
    switcherShell: 'bg-[#06203a]/70 border-[#22d3ee]/30',
    switcherActive: 'bg-[#0e7fa8]/75 text-[#ffffff] border border-[#22d3ee]/50 shadow-sm',
    switcherIdle: 'text-[#ccebf9]/80 hover:text-[#f0f9ff]',
    input:
      'bg-[#031224]/75 border-[#22d3ee]/35 text-[#f0f9ff] placeholder:text-[#7fb8d8] focus:outline-none focus:border-[#22d3ee] focus:ring-2 focus:ring-[#22d3ee]/25',
    inputIconBtn: 'text-[#93c5fd] hover:text-[#22d3ee]',
    checkbox: 'border-[#22d3ee]/50 bg-[#031224]/75 text-[#22d3ee] accent-[#22d3ee]',
    divider: 'border-[#22d3ee]/25',
    alertError: 'bg-[#7a1236]/55 border border-[#fb7185]/45 text-[#ffe4e6]',
    alertInfo: 'bg-[#06203a]/80 border border-[#22d3ee]/40 text-[#cffafe]',
    chipActive: 'bg-[#0e7fa8]/55 border-[#22d3ee]/60 text-[#a5f3fc]',
    chipIdle:
      'bg-[#06203a]/60 border-[#22d3ee]/30 text-[#ccebf9] hover:border-[#a5f3fc]/45',
    iconTiles: [
      'bg-[#0e7fa8]/35 text-[#a5f3fc] border border-[#22d3ee]/35',
      'bg-[#22d3ee]/25 text-[#ffffff] border border-[#a5f3fc]/30',
      'bg-[#0b4a6f]/45 text-[#67e8f9] border border-[#22d3ee]/35',
      'bg-[#06b6d4]/25 text-[#a5f3fc] border border-[#67e8f9]/30',
    ],
    stepLabels: ['text-[#22d3ee]', 'text-[#a5f3fc]', 'text-[#7dd3fc]'],
    platformTiles: [
      'bg-[#0e7fa8]/35 text-[#a5f3fc] border border-[#22d3ee]/35',
      'bg-[#22d3ee]/25 text-[#ffffff] border border-[#a5f3fc]/35',
      'bg-[#0b4a6f]/45 text-[#67e8f9] border border-[#22d3ee]/35',
    ],
  },
  sunset: {
    header:
      'bg-[#190512]/68 border-[#fb7185]/25 shadow-[0_12px_36px_-16px_rgba(122,18,54,0.55)]',
    footer: 'bg-[#190512]/72 border-[#fb7185]/25',
    brandTile:
      'bg-[#d1304a]/85 text-[#fff1c2] border border-[#fb7185]/50 shadow-[0_8px_20px_-6px_rgba(209,48,74,0.55),inset_0_1px_0_rgba(253,186,116,0.3)]',
    navLink: 'text-[#fde2cf] hover:text-[#fdba74]',
    accentLink: 'text-[#fdba74] hover:text-[#fff1c2]',
    heroCard:
      'bg-[#220718]/68 border-[#fb7185]/35 shadow-[0_24px_64px_-16px_rgba(122,18,54,0.65),inset_0_1px_0_rgba(253,186,116,0.18)]',
    sectionCard:
      'bg-[#220718]/72 border-[#fb7185]/32 shadow-[0_24px_64px_-16px_rgba(16,4,15,0.75),inset_0_1px_0_rgba(253,186,116,0.16)]',
    subCard:
      'bg-[#3b0a2e]/58 border-[#fb7185]/28 hover:border-[#fdba74]/50 shadow-[0_12px_30px_-14px_rgba(16,4,15,0.65),inset_0_1px_0_rgba(253,186,116,0.1)]',
    benefitCard:
      'bg-[#2b091e]/66 border-[#fb7185]/30 hover:border-[#fdba74]/55 shadow-[0_18px_42px_-14px_rgba(16,4,15,0.7),inset_0_1px_0_rgba(253,186,116,0.14)]',
    eyebrow: 'text-[#fdba74]',
    heading: 'text-[#fff1f2]',
    body: 'text-[#fde2cf]',
    muted: 'text-[#fda4af]',
    primaryBtn:
      'bg-[#fdba74] text-[#10040f] hover:bg-[#fff1c2] shadow-[0_10px_28px_-8px_rgba(251,113,133,0.45)]',
    secondaryBtn:
      'bg-[#3b0a2e]/75 border-[#fb7185]/45 text-[#fff1f2] hover:bg-[#7a1236]/80 hover:border-[#fdba74]/55',
    switcherShell: 'bg-[#3b0a2e]/70 border-[#fb7185]/30',
    switcherActive: 'bg-[#d1304a]/75 text-[#fff1c2] border border-[#fdba74]/45 shadow-sm',
    switcherIdle: 'text-[#fde2cf]/80 hover:text-[#fff1f2]',
    input:
      'bg-[#1a0513]/75 border-[#fb7185]/35 text-[#fff1f2] placeholder:text-[#d99aa8] focus:outline-none focus:border-[#fdba74] focus:ring-2 focus:ring-[#fdba74]/25',
    inputIconBtn: 'text-[#fda4af] hover:text-[#fdba74]',
    checkbox: 'border-[#fb7185]/50 bg-[#1a0513]/75 text-[#fdba74] accent-[#fdba74]',
    divider: 'border-[#fb7185]/25',
    alertError: 'bg-[#7a1236]/75 border border-[#fb7185]/55 text-[#ffe4e6]',
    alertInfo: 'bg-[#3b0a2e]/80 border border-[#fdba74]/40 text-[#ffedd5]',
    chipActive: 'bg-[#d1304a]/55 border-[#fdba74]/60 text-[#fff1c2]',
    chipIdle:
      'bg-[#3b0a2e]/60 border-[#fb7185]/30 text-[#fde2cf] hover:border-[#fdba74]/45',
    iconTiles: [
      'bg-[#d1304a]/35 text-[#fff1c2] border border-[#fb7185]/35',
      'bg-[#fb7185]/25 text-[#fdba74] border border-[#fdba74]/30',
      'bg-[#7a1236]/45 text-[#fecdd3] border border-[#fb7185]/35',
      'bg-[#f97316]/25 text-[#fff1c2] border border-[#fdba74]/30',
    ],
    stepLabels: ['text-[#fdba74]', 'text-[#fb7185]', 'text-[#fff1c2]'],
    platformTiles: [
      'bg-[#d1304a]/35 text-[#fff1c2] border border-[#fb7185]/35',
      'bg-[#fb7185]/25 text-[#fdba74] border border-[#fdba74]/35',
      'bg-[#7a1236]/45 text-[#fecdd3] border border-[#fb7185]/35',
    ],
  },
  matrix: {
    header:
      'bg-[#031208]/70 border-[#4ade80]/25 shadow-[0_12px_36px_-16px_rgba(11,90,34,0.55)]',
    footer: 'bg-[#031208]/74 border-[#4ade80]/25',
    brandTile:
      'bg-[#16a34a]/85 text-[#f0fff4] border border-[#4ade80]/50 shadow-[0_8px_20px_-6px_rgba(74,222,128,0.45),inset_0_1px_0_rgba(187,247,208,0.3)]',
    navLink: 'text-[#d1fae5] hover:text-[#4ade80]',
    accentLink: 'text-[#4ade80] hover:text-[#bbf7d0]',
    heroCard:
      'bg-[#04180c]/70 border-[#4ade80]/35 shadow-[0_24px_64px_-16px_rgba(11,90,34,0.6),inset_0_1px_0_rgba(187,247,208,0.18)]',
    sectionCard:
      'bg-[#04180c]/74 border-[#4ade80]/32 shadow-[0_24px_64px_-16px_rgba(2,10,6,0.78),inset_0_1px_0_rgba(187,247,208,0.16)]',
    subCard:
      'bg-[#06240f]/64 border-[#4ade80]/28 hover:border-[#bbf7d0]/50 shadow-[0_12px_30px_-14px_rgba(2,10,6,0.7),inset_0_1px_0_rgba(187,247,208,0.1)]',
    benefitCard:
      'bg-[#051e0f]/68 border-[#4ade80]/30 hover:border-[#bbf7d0]/55 shadow-[0_18px_42px_-14px_rgba(2,10,6,0.75),inset_0_1px_0_rgba(187,247,208,0.14)]',
    eyebrow: 'text-[#4ade80]',
    heading: 'text-[#f0fff4]',
    body: 'text-[#d1fae5]',
    muted: 'text-[#86efac]',
    primaryBtn:
      'bg-[#4ade80] text-[#020a06] hover:bg-[#bbf7d0] shadow-[0_10px_28px_-8px_rgba(74,222,128,0.45)]',
    secondaryBtn:
      'bg-[#06240f]/75 border-[#4ade80]/45 text-[#f0fff4] hover:bg-[#0b5a22]/80 hover:border-[#bbf7d0]/55',
    switcherShell: 'bg-[#06240f]/72 border-[#4ade80]/30',
    switcherActive: 'bg-[#16a34a]/75 text-[#f0fff4] border border-[#4ade80]/50 shadow-sm',
    switcherIdle: 'text-[#d1fae5]/80 hover:text-[#f0fff4]',
    input:
      'bg-[#031208]/78 border-[#4ade80]/35 text-[#f0fff4] placeholder:text-[#7bc795] focus:outline-none focus:border-[#4ade80] focus:ring-2 focus:ring-[#4ade80]/25',
    inputIconBtn: 'text-[#86efac] hover:text-[#4ade80]',
    checkbox: 'border-[#4ade80]/50 bg-[#031208]/78 text-[#4ade80] accent-[#4ade80]',
    divider: 'border-[#4ade80]/25',
    alertError: 'bg-[#7a1236]/55 border border-[#fb7185]/45 text-[#ffe4e6]',
    alertInfo: 'bg-[#06240f]/82 border border-[#4ade80]/40 text-[#dcfce7]',
    chipActive: 'bg-[#16a34a]/55 border-[#4ade80]/60 text-[#f0fff4]',
    chipIdle:
      'bg-[#06240f]/62 border-[#4ade80]/30 text-[#d1fae5] hover:border-[#bbf7d0]/45',
    iconTiles: [
      'bg-[#16a34a]/30 text-[#bbf7d0] border border-[#4ade80]/35',
      'bg-[#4ade80]/25 text-[#f0fff4] border border-[#bbf7d0]/30',
      'bg-[#0b5a22]/45 text-[#86efac] border border-[#4ade80]/35',
      'bg-[#22c55e]/25 text-[#bbf7d0] border border-[#4ade80]/30',
    ],
    stepLabels: ['text-[#4ade80]', 'text-[#bbf7d0]', 'text-[#86efac]'],
    platformTiles: [
      'bg-[#16a34a]/30 text-[#bbf7d0] border border-[#4ade80]/35',
      'bg-[#4ade80]/25 text-[#f0fff4] border border-[#bbf7d0]/35',
      'bg-[#0b5a22]/45 text-[#86efac] border border-[#4ade80]/35',
    ],
  },
};
