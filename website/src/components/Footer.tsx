import { Component } from 'solid-js';
import HemoLogo from './HemoLogo';

const Footer: Component = () => {
  return (
    <footer class="footer">
      <div class="footer__inner">
        <div class="footer__top">
          <HemoLogo size="sm" />
          <nav class="footer__links">
            <a href="/docs" class="footer__link">Docs</a>
            <a
              href="https://github.com/yannouuuu/Hemo/blob/main/CONTRIBUTING.md"
              target="_blank"
              rel="noopener noreferrer"
              class="footer__link footer__link--external"
            >
              CONTRIBUTING.md
              <img src="/assets/icons/external-link-small.svg" alt="" width={14} height={14} />
            </a>
            <a
              href="https://github.com/yannouuuu/Hemo"
              target="_blank"
              rel="noopener noreferrer"
              class="footer__link footer__link--external"
            >
              GitHub
              <img src="/assets/icons/external-link-small.svg" alt="" width={14} height={14} />
            </a>
          </nav>
        </div>
        <div class="footer__bottom">
          <span>MIT License</span>
          <span>Built in Blood</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
