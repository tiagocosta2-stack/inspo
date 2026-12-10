export interface MediaTags {
  category: string[];
  screens: string[];
  uiElements: string[];
  flows: string[];
  platform: string;
  colorScheme: string;
  style: string;
}

export interface Comment {
  id: string;
  text: string;
  createdAt: string;
}

export interface RepoMeta {
  owner: string;
  repo: string;
  description: string;
  stars: number;
  language: string | null;
  homepage: string | null;
}

export interface InspireItem {
  id: string;
  url: string;
  mediaType: 'image' | 'video' | 'repo';
  title: string;
  product: string;
  uploadedAt: string;
  tags: MediaTags;
  section?: 'inspo' | 'our-work' | 'resources' | 'skills' | 'assets' | 'open-source';
  category?: string;
  githubRepo?: string;
  comments?: Comment[];
  repoMeta?: RepoMeta;
  prototypeUrl?: string;
}

// Legacy alias
export type InspireImage = InspireItem;

export const CATEGORIES = ['Web', 'Interface', 'Branding', 'Motion', 'Illustration', 'Posters', 'Print'];

export const TAXONOMY = {
  category: [
    'Education', 'Health & Fitness', 'Lifestyle', 'Business',
    'Shopping', 'Travel', 'Finance', 'Social', 'Entertainment', 'Productivity',
  ],
  screens: [
    'Home', 'Login', 'Welcome & Get Started', 'Payment Method',
    'Notifications', 'Onboarding', 'Settings', 'Profile', 'Search',
    'Checkout', 'Dashboard', 'Feed',
  ],
  uiElements: [
    'Text Field', 'Table', 'Tab Bar', 'Button', 'Stacked List',
    'Card', 'Modal', 'Navigation Bar', 'Bottom Sheet', 'Form',
    'Chart', 'Hero Section', 'Carousel',
  ],
  flows: [
    'Editing Profile', 'Chatting & Sending Messages', 'Filtering & Sorting',
    'Subscribing & Upgrading', 'Browsing Tutorial', 'Authentication',
    'Checkout Flow', 'Onboarding',
  ],
  platform: ['iOS', 'Android', 'Web', 'Desktop', 'Cross-Platform'],
  colorScheme: ['Light', 'Dark', 'Both'],
  style: ['Minimal', 'Flat', '3D', 'Glassmorphism', 'Material', 'Illustrated', 'Gradient', 'Skeuomorphic'],
};

export const FILTER_COLUMNS: { key: keyof MediaTags; label: string }[] = [
  { key: 'category', label: 'Categories' },
  { key: 'screens', label: 'Screens' },
  { key: 'uiElements', label: 'UI Elements' },
  { key: 'flows', label: 'Flows' },
];

export const ACCEPTED_TYPES = {
  image: ['image/png', 'image/jpeg', 'image/gif', 'image/webp'],
  video: ['video/mp4', 'video/quicktime', 'video/webm', 'video/mov'],
};

export function getMediaType(mimeType: string): 'image' | 'video' {
  if (ACCEPTED_TYPES.video.includes(mimeType)) return 'video';
  return 'image';
}
