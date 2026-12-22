import type { HeroTone, LandscapeVariant } from '$lib/index';

export type AppCategory = 'web' | 'field' | 'bots';

export interface TeamApp {
  id: string;
  name: string;
  description: string;
  category: AppCategory;
  /** Botanical landscape variant from @frc2064/ui, when the app has one. */
  variant?: LandscapeVariant;
  /** Ambient card backdrop matching LandscapeBand tones. */
  tone: HeroTone;
  /** Primary destination opened when clicking the card. Null if self-hosted with no public repo yet. */
  href: string | null;
  /** Whether href opens a live web app or a GitHub repository. */
  linkKind: 'live' | 'github' | 'self-hosted';
  /** Short pill label shown in the card footer (domain or runtime target). */
  destinationLabel: string;
  /** Optional short secondary tag (e.g. "Pit PC", "Robot", "Discord bot"). */
  runtimeTag?: string;
  /** Optional GitHub repository URL for live apps, for search metadata. */
  repoUrl?: string;
  /** Extra keywords for search matching. */
  keywords?: string[];
}

export const TEAM_APPS: TeamApp[] = [
  // Live web apps (*.2064.team)
  {
    id: 'cacao',
    name: 'Cacao',
    description: 'Income, purchase requests, grants, and sponsor tracking.',
    category: 'web',
    variant: 'cacao',
    tone: 'neutral',
    href: 'https://finance.2064.team',
    linkKind: 'live',
    destinationLabel: 'finance.2064.team',
    repoUrl: 'https://github.com/FRC-2064/cacao',
    keywords: ['finance', 'money', 'budget', 'expenses', 'grants', 'sponsors', 'reimbursements']
  },
  {
    id: 'monstera',
    name: 'Monstera',
    description: 'Offline match scouting, team analysis, and QR transfers.',
    category: 'web',
    variant: 'monstera',
    tone: 'teal',
    href: 'https://scout.2064.team',
    linkKind: 'live',
    destinationLabel: 'scout.2064.team',
    repoUrl: 'https://github.com/FRC-2064/Monstera',
    keywords: ['scouting', 'matches', 'qr', 'teams', 'analysis']
  },
  {
    id: 'bins',
    name: 'Bin Studio',
    description: 'Gridfinity scoop bin generator and shop print list tracker.',
    category: 'web',
    tone: 'neutral',
    href: 'https://bins.2064.team',
    linkKind: 'live',
    destinationLabel: 'bins.2064.team',
    repoUrl: 'https://github.com/FRC-2064/bins.2064.team',
    keywords: ['bins', 'gridfinity', '3d print', 'stl', '3mf', 'bambu', 'packout', 'shop']
  },

  // Pit, robot & driver-station apps (local -> GitHub)
  {
    id: 'kapok',
    name: 'Kapok',
    description: 'Pit PC dashboard for match footage, robot logs, checklists, and Pit TV.',
    category: 'field',
    variant: 'kapok',
    tone: 'teal',
    href: 'https://github.com/FRC-2064/Kapok',
    linkKind: 'github',
    destinationLabel: 'FRC-2064/Kapok',
    runtimeTag: 'Pit PC',
    keywords: ['pit', 'tv', 'logs', 'tickets', 'checklists', 'transfers']
  },
  {
    id: 'bromeliad',
    name: 'Bromeliad',
    description: 'Coprocessor service recording match camera streams on the robot.',
    category: 'field',
    variant: 'bromeliad',
    tone: 'violet',
    href: 'https://github.com/FRC-2064/Bromeliad',
    linkKind: 'github',
    destinationLabel: 'FRC-2064/Bromeliad',
    runtimeTag: 'Robot',
    keywords: ['camera', 'video', 'recording', 'ffmpeg', 'coprocessor']
  },
  {
    id: 'liana',
    name: 'Liana',
    description: 'Driver Station control board and NetworkTables 4 telemetry.',
    category: 'field',
    variant: 'liana',
    tone: 'teal',
    href: 'https://github.com/FRC-2064/Liana',
    linkKind: 'github',
    destinationLabel: 'FRC-2064/Liana',
    runtimeTag: 'Driver Station',
    keywords: ['controls', 'driver station', 'nt4', 'networktables', 'telemetry', 'dashboard']
  },
  {
    id: 'rhizome',
    name: 'Rhizome',
    description: 'Autonomous route planning and offline field simulation.',
    category: 'field',
    variant: 'rhizome',
    tone: 'neutral',
    href: 'https://github.com/FRC-2064/Rhizome',
    linkKind: 'github',
    destinationLabel: 'FRC-2064/Rhizome',
    runtimeTag: 'Desktop',
    keywords: ['auto', 'autonomous', 'path', 'simulation', 'waypoints']
  },

  // Bots & shared UI library
  {
    id: 'canopy',
    name: 'Canopy',
    description: 'Discord bot keeping team schedule posts synced with Google Calendar.',
    category: 'bots',
    variant: 'canopy',
    tone: 'blue',
    href: 'https://github.com/FRC-2064/canopy',
    linkKind: 'github',
    destinationLabel: 'FRC-2064/canopy',
    runtimeTag: 'Discord bot',
    keywords: ['discord', 'calendar', 'schedule', 'meetings', 'bot']
  },
  {
    id: 'banyan',
    name: 'Banyan',
    description: 'Discord forum bot for code reviews, Drive docs, and coding tasks.',
    category: 'bots',
    variant: 'banyan',
    tone: 'blue',
    href: null,
    linkKind: 'self-hosted',
    destinationLabel: '#banyan · Databoi',
    runtimeTag: 'Discord bot',
    keywords: ['discord', 'bot', 'ai', 'agent', 'reviews', 'pr', 'databoi']
  },
  {
    id: 'heliconia',
    name: 'Heliconia',
    description: 'Svelte 5 component library and botanical design system (@frc2064/ui).',
    category: 'bots',
    variant: 'heliconia',
    tone: 'neutral',
    href: 'https://github.com/FRC-2064/ui',
    linkKind: 'github',
    destinationLabel: 'FRC-2064/ui',
    runtimeTag: 'UI library',
    keywords: ['ui', 'components', 'design', 'svelte', 'theme', 'icons', 'banners']
  }
];
