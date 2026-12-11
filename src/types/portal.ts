export type NewsCategory =
  | 'Últimas'
  | 'Mercado da Bola'
  | 'Brasileirão'
  | 'Libertadores'
  | 'Bastidores'
  | 'Colunas';

export interface Article {
  id: string;
  title: string;
  subtitle: string;
  category: NewsCategory;
  author: string;
  publishedAt: string;
  readTime: string;
  views: number;
  featured: boolean;
  heroSlot?: 'lead' | 'secondary' | 'none';
  imageUrl?: string;
  imageCaption?: string;
  content: string[];
  pullQuote?: string;
  status: 'published' | 'draft';
}

export interface NextMatch {
  competition: string;
  round: string;
  opponent: string;
  isHome: boolean;
  dateLabel: string;
  timeLabel: string;
  stadium: string;
  broadcast: string;
}

export interface StandingsRow {
  position: number;
  team: string;
  points: number;
  played: number;
  wins: number;
  goalDiff: number;
  isGremio?: boolean;
}

export interface PollOption {
  id: string;
  label: string;
  votes: number;
}

export interface FanPoll {
  question: string;
  options: PollOption[];
}

export type ThemePreset = 'tricolor-classico' | 'arena-noturna' | 'copeiro-editorial';

export interface ThemeSettings {
  siteName: string;
  tagline: string;
  preset: ThemePreset;
  primaryColor: string;
  darkMode: boolean;
  showBreakingRibbon: boolean;
  breakingText: string;
  heroLayout: '3-tier-grid' | 'editorial-split';
  widgets: {
    nextMatch: boolean;
    standings: boolean;
    mostRead: boolean;
    fanPoll: boolean;
  };
  footerNote: string;
}

export interface WpThemeFile {
  path: string;
  language: 'php' | 'css' | 'js' | 'txt' | 'svg';
  description: string;
  content: string;
}
