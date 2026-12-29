import { Component, createSignal, Show } from 'solid-js';
import { useI18n } from '../../i18n/I18nContext';

const CodeBlock: Component<{ code: string; lang?: string }> = (props) => {
  const { t } = useI18n();
  const [copied, setCopied] = createSignal(false);

  const copy = async () => {
    await navigator.clipboard.writeText(props.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div class="docs-code">
      <pre class="docs-code__pre"><code>{props.code}</code></pre>
      <button
        class="docs-code__copy"
        onClick={copy}
        aria-label={t().docs.copyCode}
        title={copied() ? t().docs.copied : t().docs.copyCode}
      >
        <Show
          when={copied()}
          fallback={
            <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
              <rect x={9} y={9} width={13} height={13} rx={2} />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          }
        >
          <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </Show>
      </button>
    </div>
  );
};

const DocsArticle: Component = () => {
  const { t } = useI18n();

  return (
    <article class="docs-article">
      <header class="docs-article__header">
        <nav class="docs-breadcrumb">
          <span class="docs-breadcrumb__item">{t().docs.breadcrumbHome}</span>
          <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
            <path d="M9 18l6-6-6-6" />
          </svg>
          <span class="docs-breadcrumb__item docs-breadcrumb__item--active">{t().docs.breadcrumbCurrent}</span>
        </nav>
        <div class="docs-article__title-block">
          <h1 class="docs-article__title">{t().docs.articleTitle}</h1>
          <p class="docs-article__summary">{t().docs.articleSummary}</p>
        </div>
      </header>

      <section id="prerequisites" class="docs-section">
        <h2 class="docs-section__title">{t().docs.prerequisites}</h2>
        <p class="docs-section__desc">{t().docs.prerequisitesDesc}</p>
        <ul class="docs-checklist">
          <li class="docs-checklist__item">
            <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
              <path d="M20 6L9 17l-5-5" />
            </svg>
            <span>Blood 0.0.25</span>
          </li>
          <li class="docs-checklist__item">
            <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
              <path d="M20 6L9 17l-5-5" />
            </svg>
            <span>Clang 16 or later</span>
          </li>
        </ul>
      </section>

      <section id="fetch-dependencies" class="docs-section">
        <h2 class="docs-section__title">{t().docs.fetchDeps}</h2>
        <p class="docs-section__desc">
          {t().docs.fetchDepsDesc} <a href="https://github.com/yannouuuu/Hemo" target="_blank" rel="noopener noreferrer" class="docs-link">Hemo</a> {t().docs.fetchDepsDesc2}
        </p>
        <CodeBlock code={`blood pkg fetch
blood check && blood lint && blood test`} />
      </section>

      <section id="run-offline-demo" class="docs-section">
        <h2 class="docs-section__title">{t().docs.runDemo}</h2>
        <p class="docs-section__desc">{t().docs.runDemoDesc}</p>
        <CodeBlock code="blood run hemo.cli.main -- demo" />
      </section>

      <section id="query-live-service" class="docs-section">
        <h2 class="docs-section__title">{t().docs.queryLive}</h2>
        <p class="docs-section__desc">
          {t().docs.queryLiveDesc1} <code class="docs-inline-code">--live</code> {t().docs.queryLiveDesc2}
        </p>
        <CodeBlock code="blood run hemo.cli.main -- discover example.edu --live --json > campus.json" />
      </section>

      <a href="/docs/architecture" class="docs-next">
        <div class="docs-next__content">
          <span class="docs-next__label">{t().docs.next}</span>
          <span class="docs-next__title">{t().docs.nextTitle}</span>
        </div>
        <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={2}>
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
      </a>
    </article>
  );
};

export default DocsArticle;
