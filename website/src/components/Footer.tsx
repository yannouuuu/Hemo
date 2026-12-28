import { Component } from 'solid-js';
import HemoLogo from './HemoLogo';
import { useI18n } from '../i18n/I18nContext';

const Footer: Component = () => {
  const { t } = useI18n();

  return (
    <footer class="footer">
      <div class="footer__inner">
        <div class="footer__top">
          <HemoLogo size="sm" />
          <nav class="footer__links">
            <a href="/docs" class="footer__link">{t().footer.docs}</a>
            <a
              href="https://github.com/yannouuuu/Hemo/blob/main/CONTRIBUTING.md"
              target="_blank"
              rel="noopener noreferrer"
              class="footer__link footer__link--external"
            >
              {t().footer.contributing}
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
                <path d="M7 17L17 7M17 7H7M17 7v10" />
              </svg>
            </a>
            <a
              href="https://github.com/yannouuuu/Hemo"
              target="_blank"
              rel="noopener noreferrer"
              class="footer__link footer__link--external"
            >
              {t().footer.github}
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
                <path d="M7 17L17 7M17 7H7M17 7v10" />
              </svg>
            </a>
          </nav>
        </div>
        <div class="footer__bottom">
          <span>{t().footer.license}</span>
          <span>{t().footer.builtIn}</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
