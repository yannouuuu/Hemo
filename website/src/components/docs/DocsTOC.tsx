import { Component, For, Show, createMemo, createSignal, onMount, onCleanup } from 'solid-js';
import { useParams, useLocation } from '@solidjs/router';
import { findPage, extractHeadings } from '../../docs';
import { useI18n } from '../../i18n/I18nContext';

const DocsTOC: Component = () => {
  const { t } = useI18n();
  const params = useParams();
  const location = useLocation();
  const [activeId, setActiveId] = createSignal<string>('');

  const currentSlug = () => {
    if (params.slug) return params.slug;
    const path = location.pathname.replace(/^\/docs\/?/, '');
    return path || 'introduction';
  };

  const page = createMemo(() => findPage(currentSlug()));
  const headings = createMemo(() => (page() ? extractHeadings(page()!) : []));

  // Scroll-spy: track which heading is currently in view
  let observer: IntersectionObserver | null = null;

  onMount(() => {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      {
        rootMargin: '-80px 0px -70% 0px',
        threshold: 0,
      }
    );

    // Observe all heading elements
    const timeout = setTimeout(() => {
      headings().forEach((h) => {
        const el = document.getElementById(h.id);
        if (el && observer) observer.observe(el);
      });
    }, 100);

    onCleanup(() => clearTimeout(timeout));
  });

  onCleanup(() => {
    observer?.disconnect();
  });

  // Re-observe when page changes
  createMemo(() => {
    const slug = currentSlug();
    if (observer) {
      observer.disconnect();
      setTimeout(() => {
        headings().forEach((h) => {
          const el = document.getElementById(h.id);
          if (el && observer) observer.observe(el);
        });
      }, 100);
    }
  });

  return (
    <aside class="docs-toc">
      <Show when={headings().length > 0}>
        <div class="docs-toc__header">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
            <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
          </svg>
          <span>{t().docs.onThisPage}</span>
        </div>
        <nav class="docs-toc__nav">
          <For each={headings()}>
            {(heading) => (
              <a
                href={`#${heading.id}`}
                class={`docs-toc__item ${activeId() === heading.id ? 'docs-toc__item--active' : ''}`}
                style={{ 'padding-left': heading.level === 3 ? '24px' : '12px' }}
                onClick={() => setActiveId(heading.id)}
              >
                {heading.label}
              </a>
            )}
          </For>
        </nav>
      </Show>

      <a
        href="https://github.com/yannouuuu/Hemo/edit/main/docs"
        target="_blank"
        rel="noopener noreferrer"
        class="docs-toc__edit"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
        </svg>
        <span>{t().docs.editOnGithub}</span>
      </a>
    </aside>
  );
};

export default DocsTOC;
