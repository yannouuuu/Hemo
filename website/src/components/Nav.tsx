import { Component } from 'solid-js';
import { A } from '@solidjs/router';
import HemoLogo from './HemoLogo';

const Nav: Component = () => {
  return (
    <header class="nav">
      <div class="nav__inner">
        <div class="nav__brand">
          <HemoLogo size="md" />
          <nav class="nav__links">
            <A href="/#modules" class="nav__link">Modules</A>
            <A href="/#integration" class="nav__link">Integration</A>
            <A href="/docs" class="nav__link nav__link--active">Documentation</A>
          </nav>
        </div>
        <div class="nav__actions">
          <div class="nav__lang">
            <span class="nav__lang-item nav__lang-item--active">EN</span>
            <span class="nav__lang-divider" />
            <span class="nav__lang-item">FR</span>
          </div>
          <button class="nav__icon-btn" aria-label="Toggle theme">
            <img src="/assets/icons/theme.svg" alt="" width={19} height={19} />
          </button>
          <span class="nav__divider" />
          <a
            href="https://github.com/yannouuuu/Hemo"
            target="_blank"
            rel="noopener noreferrer"
            class="nav__github"
          >
            <img src="/assets/icons/github-mark.svg" alt="" width={19} height={19} />
            <span>GitHub</span>
            <img src="/assets/icons/external-link.svg" alt="" width={14} height={14} />
          </a>
        </div>
      </div>
    </header>
  );
};

export default Nav;
