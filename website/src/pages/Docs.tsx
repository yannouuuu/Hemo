import { Component, createMemo, createSignal, Show, onMount, onCleanup } from 'solid-js';
import { useParams, useLocation, A } from '@solidjs/router';
import Nav from '../components/Nav';
import Footer from '../components/Footer';
import DocsSidebar from '../components/docs/DocsSidebar';
import DocsTOC from '../components/docs/DocsTOC';
import DocPageRenderer from '../components/docs/DocPageRenderer';
import { findPage, getAdjacentPages } from '../docs';
import '../styles/components.css';
import '../styles/docs.css';

const Docs: Component = () => {
  const params = useParams();
  const location = useLocation();
  const [sidebarCollapsed, setSidebarCollapsed] = createSignal(false);
  const [mobileMenuOpen, setMobileMenuOpen] = createSignal(false);

  // Close mobile menu on route change
  createMemo(() => {
    location.pathname;
    setMobileMenuOpen(false);
  });

  const currentSlug = () => {
    if (params.slug) return params.slug;
    const path = location.pathname.replace(/^\/docs\/?/, '');
    return path || 'introduction';
  };

  const page = createMemo(() => findPage(currentSlug()));
  const adjacent = createMemo(() => getAdjacentPages(currentSlug()));

  const toggleSidebar = () => setSidebarCollapsed(!sidebarCollapsed());
  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen());

  return (
    <div class="docs-page">
      <Nav onToggleDocsSidebar={toggleSidebar} onToggleMobileDocsMenu={toggleMobileMenu} />
      <div
        class="docs-layout"
        data-sidebar-collapsed={sidebarCollapsed()}
      >
        {/* Mobile backdrop */}
        <div
          class="docs-sidebar-backdrop"
          data-visible={mobileMenuOpen()}
          onClick={() => setMobileMenuOpen(false)}
        />
        <DocsSidebar
          collapsed={sidebarCollapsed()}
          mobileOpen={mobileMenuOpen()}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
        <main class="docs-main">
          <Show
            when={page()}
            fallback={
              <div class="docs-article">
                <h1 class="docs-article__title">Page not found</h1>
                <p class="docs-article__summary">
                  The documentation page « {currentSlug()} » doesn't exist.{' '}
                  <A href="/docs/introduction" class="docs-link">Go to Introduction</A>
                </p>
              </div>
            }
          >
            <div class="docs-article-wrapper">
              <DocPageRenderer page={page()!} />
              <nav class="docs-prev-next">
                <Show when={adjacent().prev}>
                  <A href={`/docs/${adjacent().prev!.slug}`} class="docs-prev-next__link docs-prev-next__link--prev">
                    <span class="docs-prev-next__label">← Previous</span>
                    <span class="docs-prev-next__title">{adjacent().prev!.title}</span>
                  </A>
                </Show>
                <Show when={adjacent().next}>
                  <A href={`/docs/${adjacent().next!.slug}`} class="docs-prev-next__link docs-prev-next__link--next">
                    <span class="docs-prev-next__label">Next →</span>
                    <span class="docs-prev-next__title">{adjacent().next!.title}</span>
                  </A>
                </Show>
              </nav>
            </div>
          </Show>
        </main>
        <DocsTOC />
      </div>
      <Footer />
    </div>
  );
};

export default Docs;
