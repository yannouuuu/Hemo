import { Component, For, createSignal, onMount, onCleanup } from 'solid-js';
import { A, useLocation } from '@solidjs/router';
import { useI18n } from '../../i18n/I18nContext';

const DocsSidebar: Component = () => {
  const { t } = useI18n();
  const location = useLocation();
  const [searchOpen, setSearchOpen] = createSignal(false);

  const navGroups = () => [
    {
      title: t().docs.gettingStarted,
      items: [
        { label: t().docs.quickStart, href: '/docs' },
        { label: t().docs.architecture, href: '/docs/architecture' },
      ],
    },
    {
      title: t().docs.apiGuides,
      items: [
        { label: 'hemo-core', href: '/docs/hemo-core' },
        { label: 'hemo-scodoc', href: '/docs/hemo-scodoc' },
        { label: 'hemo-moodle', href: '/docs/hemo-moodle' },
      ],
    },
    {
      title: t().docs.reference,
      items: [
        { label: t().docs.cliReference, href: '/docs/cli-reference' },
        { label: t().docs.jsonSchemas, href: '/docs/json-schemas' },
      ],
    },
    {
      title: t().docs.contributing,
      items: [
        { label: t().docs.addService, href: '/docs/add-a-service' },
        { label: 'CONTRIBUTING.md', href: 'https://github.com/yannouuuu/Hemo/blob/main/CONTRIBUTING.md', external: true },
      ],
    },
  ];

  const isActive = (href: string) => {
    if (href === '/docs') return location.pathname === '/docs' || location.pathname === '/docs/';
    return location.pathname.startsWith(href);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      setSearchOpen(true);
    }
    if (e.key === 'Escape') {
      setSearchOpen(false);
    }
  };

  onMount(() => {
    document.addEventListener('keydown', handleKeyDown);
  });

  onCleanup(() => {
    document.removeEventListener('keydown', handleKeyDown);
  });

  return (
    <>
      <aside class="docs-sidebar">
        <button class="docs-search" onClick={() => setSearchOpen(true)}>
          <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
            <circle cx={11} cy={11} r={8} />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <span class="docs-search__placeholder">{t().docs.search}</span>
          <kbd class="docs-search__kbd">⌘ K</kbd>
        </button>

        <nav class="docs-nav">
          <For each={navGroups()}>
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
                          <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
                            <path d="M7 17L17 7M17 7H7M17 7v10" />
                          </svg>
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

      {searchOpen() && (
        <div class="docs-search-modal" onClick={() => setSearchOpen(false)}>
          <div class="docs-search-modal__content" onClick={(e) => e.stopPropagation()}>
            <div class="docs-search-modal__input-wrapper">
              <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
                <circle cx={11} cy={11} r={8} />
                <path d="M21 21l-4.35-4.35" />
              </svg>
              <input
                type="text"
                placeholder={t().docs.searchPlaceholder}
                class="docs-search-modal__input"
                autofocus
              />
              <kbd class="docs-search-modal__esc">ESC</kbd>
            </div>
            <div class="docs-search-modal__results">
              <p class="docs-search-modal__hint">{t().docs.searchHint}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DocsSidebar;
