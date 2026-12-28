import { Component, For, createSignal, onMount, onCleanup, Show } from 'solid-js';
import { A, useParams, useLocation } from '@solidjs/router';
import { docCategories } from '../../docs';
import { useI18n } from '../../i18n/I18nContext';

interface DocsSidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const DocsSidebar: Component<DocsSidebarProps> = (props) => {
  const { t } = useI18n();
  const params = useParams();
  const location = useLocation();
  const [searchOpen, setSearchOpen] = createSignal(false);

  const currentSlug = () => {
    if (params.slug) return params.slug;
    const path = location.pathname.replace(/^\/docs\/?/, '');
    return path || 'introduction';
  };

  const isActive = (slug: string) => currentSlug() === slug;

  const handleKeyDown = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      setSearchOpen(true);
    }
    if (e.key === 'Escape') {
      setSearchOpen(false);
      props.onCloseMobile();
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
      <aside
        class="docs-sidebar"
        data-mobile-open={props.mobileOpen}
      >
        {/* Mobile close button */}
        <div class="docs-sidebar__mobile-header">
          <button
            class="docs-sidebar-toggle"
            onClick={props.onCloseMobile}
            aria-label="Close menu"
          >
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <button class="docs-search" onClick={() => setSearchOpen(true)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
            <circle cx={11} cy={11} r={8} />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <span class="docs-search__placeholder">{t().docs.search}</span>
          <kbd class="docs-search__kbd">⌘K</kbd>
        </button>

        <nav class="docs-nav">
          <For each={docCategories}>
            {(category) => (
              <div class="docs-nav__group">
                <h4 class="docs-nav__heading">{category.label}</h4>
                <div class="docs-nav__items">
                  <For each={category.pages}>
                    {(page) => (
                      <A
                        href={`/docs/${page.slug}`}
                        class={`docs-nav__item ${isActive(page.slug) ? 'docs-nav__item--active' : ''}`}
                        onClick={props.onCloseMobile}
                      >
                        {page.title}
                      </A>
                    )}
                  </For>
                </div>
              </div>
            )}
          </For>
        </nav>
      </aside>

      <Show when={searchOpen()}>
        <div class="docs-search-modal" onClick={() => setSearchOpen(false)}>
          <div class="docs-search-modal__content" onClick={(e) => e.stopPropagation()}>
            <div class="docs-search-modal__input-wrapper">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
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
      </Show>
    </>
  );
};

export default DocsSidebar;
