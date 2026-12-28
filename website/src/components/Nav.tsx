import { Component, createSignal, onMount, onCleanup, Show } from 'solid-js';
import { A, useLocation } from '@solidjs/router';
import HemoLogo from './HemoLogo';
import { useI18n } from '../i18n/I18nContext';

interface NavProps {
  onToggleDocsSidebar?: () => void;
  onToggleMobileDocsMenu?: () => void;
}

const Nav: Component<NavProps> = (props) => {
  const location = useLocation();
  const { locale, setLocale, t } = useI18n();
  const [isDark, setIsDark] = createSignal(false);
  const [mobileMenuOpen, setMobileMenuOpen] = createSignal(false);
  const [scrolled, setScrolled] = createSignal(false);

  const isDocsPage = () => location.pathname.startsWith('/docs');

  onMount(() => {
    const stored = localStorage.getItem('hemo-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const dark = stored === 'dark' || (!stored && prefersDark);
    setIsDark(dark);
    document.documentElement.classList.toggle('dark', dark);

    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', handleScroll, { passive: true });
    onCleanup(() => window.removeEventListener('scroll', handleScroll));
  });

  const toggleTheme = () => {
    const newDark = !isDark();
    
    // Use View Transitions API for smooth theme switching
    if (document.startViewTransition) {
      document.startViewTransition(() => {
        setIsDark(newDark);
        document.documentElement.classList.toggle('dark', newDark);
        localStorage.setItem('hemo-theme', newDark ? 'dark' : 'light');
      });
    } else {
      setIsDark(newDark);
      document.documentElement.classList.toggle('dark', newDark);
      localStorage.setItem('hemo-theme', newDark ? 'dark' : 'light');
    }
  };

  const isActive = (path: string) => {
    if (path === '/docs') return location.pathname.startsWith('/docs');
    return location.pathname === path;
  };

  return (
    <header class={`nav ${isDocsPage() && scrolled() ? 'nav--scrolled' : ''} ${isDocsPage() ? 'nav--docs' : ''}`}>
      <div class="nav__inner">
        <div class="nav__brand">
          <Show when={isDocsPage()}>
            {/* Docs sidebar toggle — desktop */}
            <button
              class="nav__docs-sidebar-toggle nav__docs-sidebar-toggle--desktop"
              onClick={props.onToggleDocsSidebar}
              aria-label="Toggle sidebar"
            >
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2} stroke-linecap="round">
                <rect x={3} y={3} width={18} height={18} rx={2} />
                <path d="M9 3v18" />
              </svg>
            </button>
            {/* Docs sidebar toggle — mobile */}
            <button
              class="nav__docs-sidebar-toggle nav__docs-sidebar-toggle--mobile"
              onClick={props.onToggleMobileDocsMenu}
              aria-label="Toggle menu"
            >
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2} stroke-linecap="round">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </Show>
          <HemoLogo size="md" />
          <nav class="nav__links">
            <A href="/#modules" class="nav__link">{t().nav.modules}</A>
            <A href="/#integration" class="nav__link">{t().nav.integration}</A>
            <A href="/docs" class={`nav__link ${isActive('/docs') ? 'nav__link--active' : ''}`}>
              {t().nav.documentation}
            </A>
          </nav>
        </div>

        <div class="nav__actions">
          <div class="nav__lang">
            <button
              class={`nav__lang-item ${locale() === 'en' ? 'nav__lang-item--active' : ''}`}
              onClick={() => setLocale('en')}
            >
              EN
            </button>
            <span class="nav__lang-divider" />
            <button
              class={`nav__lang-item ${locale() === 'fr' ? 'nav__lang-item--active' : ''}`}
              onClick={() => setLocale('fr')}
            >
              FR
            </button>
          </div>

          <button
            class="nav__icon-btn nav__theme-toggle"
            onClick={toggleTheme}
            aria-label={t().nav.toggleTheme}
          >
            <Show
              when={isDark()}
              fallback={
                <svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2} stroke-linecap="round">
                  <circle cx={12} cy={12} r={4} />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
              }
            >
              <svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2} stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            </Show>
          </button>

          <span class="nav__divider" />

          <a
            href="https://github.com/yannouuuu/Hemo"
            target="_blank"
            rel="noopener noreferrer"
            class="nav__github"
          >
            <svg width={19} height={19} viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-1.02s2.04.75 3 1.02c2.295-1.545 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
            <span>{t().nav.github}</span>
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
              <path d="M7 17L17 7M17 7H7M17 7v10" />
            </svg>
          </a>

          <button
            class="nav__mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen())}
            aria-label={t().nav.toggleMenu}
            aria-expanded={mobileMenuOpen()}
          >
            <span class={`nav__mobile-toggle-line ${mobileMenuOpen() ? 'open' : ''}`} />
            <span class={`nav__mobile-toggle-line ${mobileMenuOpen() ? 'open' : ''}`} />
          </button>
        </div>
      </div>

      <Show when={mobileMenuOpen()}>
        <div class="nav__mobile-menu">
          <A href="/#modules" class="nav__mobile-link" onClick={() => setMobileMenuOpen(false)}>
            {t().nav.modules}
          </A>
          <A href="/#integration" class="nav__mobile-link" onClick={() => setMobileMenuOpen(false)}>
            {t().nav.integration}
          </A>
          <A href="/docs" class="nav__mobile-link" onClick={() => setMobileMenuOpen(false)}>
            {t().nav.documentation}
          </A>
          <a
            href="https://github.com/yannouuuu/Hemo"
            target="_blank"
            rel="noopener noreferrer"
            class="nav__mobile-link"
          >
            {t().nav.github}
          </a>
        </div>
      </Show>
    </header>
  );
};

export default Nav;
