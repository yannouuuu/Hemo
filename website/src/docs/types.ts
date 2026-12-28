// Documentation types and category structure.

export type BlockType =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; level: 2 | 3; text: string; id: string }
  | { type: 'code'; code: string; lang: string; title?: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'callout'; variant: 'info' | 'warning' | 'tip'; title: string; text: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'cards'; items: { title: string; description: string; href?: string; icon?: string }[] };

export interface DocPage {
  slug: string;
  title: string;
  description: string;
  category: string;
  blocks: BlockType[];
}

export interface DocCategory {
  id: string;
  label: string;
  pages: { slug: string; title: string }[];
}

export const docCategories: DocCategory[] = [
  {
    id: 'getting-started',
    label: 'Getting Started',
    pages: [
      { slug: 'introduction', title: 'Introduction' },
      { slug: 'installation', title: 'Installation' },
      { slug: 'quick-start', title: 'Quick Start' },
      { slug: 'first-query', title: 'Your First Query' },
    ],
  },
  {
    id: 'architecture',
    label: 'Architecture',
    pages: [
      { slug: 'overview', title: 'Overview' },
      { slug: 'effect-system', title: 'Effect System' },
      { slug: 'module-isolation', title: 'Module Isolation' },
      { slug: 'transports', title: 'Transports & CAS' },
    ],
  },
  {
    id: 'concepts',
    label: 'Core Concepts',
    pages: [
      { slug: 'blood', title: 'The Blood Language' },
      { slug: 'algebraic-effects', title: 'Algebraic Effects' },
      { slug: 'error-handling', title: 'Error Handling' },
      { slug: 'i18n', title: 'Internationalization' },
    ],
  },
  {
    id: 'api',
    label: 'API Guides',
    pages: [
      { slug: 'hemo-core', title: 'hemo-core' },
      { slug: 'hemo-scodoc', title: 'hemo-scodoc' },
      { slug: 'hemo-moodle', title: 'hemo-moodle' },
      { slug: 'hemo-ent', title: 'hemo-ent' },
      { slug: 'hemo-directory', title: 'hemo-directory' },
      { slug: 'hemo-live', title: 'hemo-live' },
    ],
  },
  {
    id: 'cli',
    label: 'CLI Reference',
    pages: [
      { slug: 'cli-overview', title: 'Overview' },
      { slug: 'cli-commands', title: 'Commands' },
      { slug: 'cli-flags', title: 'Flags & Env Vars' },
      { slug: 'cli-json', title: 'JSON Contract' },
      { slug: 'cli-exit-codes', title: 'Exit Codes' },
    ],
  },
  {
    id: 'guides',
    label: 'Guides',
    pages: [
      { slug: 'add-a-service', title: 'Add a Service' },
      { slug: 'multi-language', title: 'Use from Any Language' },
      { slug: 'university-presets', title: 'University Presets' },
      { slug: 'ent-providers', title: 'ENT Providers' },
    ],
  },
];
