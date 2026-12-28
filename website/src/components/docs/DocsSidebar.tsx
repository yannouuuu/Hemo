import { Component, For } from 'solid-js';
import { A, useLocation } from '@solidjs/router';

interface NavGroup {
  title: string;
  items: { label: string; href: string; external?: boolean }[];
}

const navGroups: NavGroup[] = [
  {
    title: 'Getting started',
    items: [
      { label: 'Quick start', href: '/docs' },
      { label: 'Architecture', href: '/docs/architecture' },
    ],
  },
  {
    title: 'API guides',
    items: [
      { label: 'hemo-core', href: '/docs/hemo-core' },
      { label: 'hemo-scodoc', href: '/docs/hemo-scodoc' },
      { label: 'hemo-moodle', href: '/docs/hemo-moodle' },
    ],
  },
  {
    title: 'Reference',
    items: [
      { label: 'CLI reference', href: '/docs/cli-reference' },
      { label: 'JSON Schemas', href: '/docs/json-schemas' },
    ],
  },
  {
    title: 'Contributing',
    items: [
      { label: 'Add a new service', href: '/docs/add-a-service' },
      { label: 'CONTRIBUTING.md', href: 'https://github.com/yannouuuu/Hemo/blob/main/CONTRIBUTING.md', external: true },
    ],
  },
];

const DocsSidebar: Component = () => {
  const location = useLocation();

  const isActive = (href: string) => {
    if (href === '/docs') return location.pathname === '/docs' || location.pathname === '/docs/';
    return location.pathname.startsWith(href);
  };

  return (
    <aside class="docs-sidebar">
      <button class="docs-search">
        <img src="/assets/icons/search.svg" alt="" width={17} height={17} />
        <span class="docs-search__placeholder">Search docs</span>
        <kbd class="docs-search__kbd">⌘ K</kbd>
      </button>

      <nav class="docs-nav">
        <For each={navGroups}>
          {(group) => (
            <div class="docs-nav__group">
              <h4 class="docs-nav__heading">{group.title}</h4>
              <div class="docs-nav__items">
                <For each={group.items}>
                  {(item) => (
                    item.external ? (
                      <a
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        class="docs-nav__item docs-nav__item--external"
                      >
                        <span>{item.label}</span>
                        <img src="/assets/icons/external-link-docs.svg" alt="" width={13} height={13} />
                      </a>
                    ) : (
                      <A
                        href={item.href}
                        class={`docs-nav__item ${isActive(item.href) ? 'docs-nav__item--active' : ''}`}
                      >
                        {item.label}
                      </A>
                    )
                  )}
                </For>
              </div>
            </div>
          )}
        </For>
      </nav>
    </aside>
  );
};

export default DocsSidebar;
