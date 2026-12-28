import type { DocPage } from './types';
import { docCategories } from './types';
import { gettingStartedPages } from './getting-started';
import { architecturePages } from './architecture';
import { conceptsPages } from './concepts';
import { apiPagesCore } from './api-core';
import { apiPagesServices } from './api-services';
import { cliPages } from './cli';
import { guidesPages } from './guides';

export * from './types';

export const docPages: DocPage[] = [
  ...gettingStartedPages,
  ...architecturePages,
  ...conceptsPages,
  ...apiPagesCore,
  ...apiPagesServices,
  ...cliPages,
  ...guidesPages,
];

export function findPage(slug: string): DocPage | undefined {
  return docPages.find((p) => p.slug === slug);
}

export function findCategory(slug: string) {
  return docCategories.find((c) => c.pages.some((p) => p.slug === slug));
}

export function getAdjacentPages(slug: string): {
  prev?: { slug: string; title: string };
  next?: { slug: string; title: string };
} {
  const allPages = docCategories.flatMap((c) => c.pages);
  const idx = allPages.findIndex((p) => p.slug === slug);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? allPages[idx - 1] : undefined,
    next: idx < allPages.length - 1 ? allPages[idx + 1] : undefined,
  };
}

// Extract headings from blocks for TOC
export function extractHeadings(page: DocPage): { id: string; label: string; level: number }[] {
  return page.blocks
    .filter((b): b is Extract<DocPage['blocks'][number], { type: 'heading' }> => b.type === 'heading')
    .map((b) => ({ id: b.id, label: b.text, level: b.level }));
}
