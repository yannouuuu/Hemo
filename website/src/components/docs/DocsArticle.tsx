import { Component } from 'solid-js';

const CodeBlock: Component<{ code: string; lang?: string }> = (props) => {
  const copy = () => {
    navigator.clipboard.writeText(props.code);
  };

  return (
    <div class="docs-code">
      <pre class="docs-code__pre"><code>{props.code}</code></pre>
      <button class="docs-code__copy" onClick={copy} aria-label="Copy code">
        <img src="/assets/icons/copy-docs.svg" alt="" width={17} height={17} />
      </button>
    </div>
  );
};

const DocsArticle: Component = () => {
  return (
    <article class="docs-article">
      <header class="docs-article__header">
        <nav class="docs-breadcrumb">
          <span class="docs-breadcrumb__item">Getting started</span>
          <img src="/assets/icons/chevron-right.svg" alt="" width={14} height={14} />
          <span class="docs-breadcrumb__item docs-breadcrumb__item--active">Quick start</span>
        </nav>
        <div class="docs-article__title-block">
          <h1 class="docs-article__title">Quick start</h1>
          <p class="docs-article__summary">
            Run Hemo locally with sample data, then connect to a live university service.
          </p>
        </div>
      </header>

      <section id="prerequisites" class="docs-section">
        <h2 class="docs-section__title">Prerequisites</h2>
        <p class="docs-section__desc">Install these tools before you start.</p>
        <ul class="docs-checklist">
          <li class="docs-checklist__item">
            <img src="/assets/icons/check.svg" alt="" width={17} height={17} />
            <span>Blood 0.0.24</span>
          </li>
          <li class="docs-checklist__item">
            <img src="/assets/icons/check.svg" alt="" width={17} height={17} />
            <span>Clang 16 or later</span>
          </li>
        </ul>
      </section>

      <section id="fetch-dependencies" class="docs-section">
        <h2 class="docs-section__title">Fetch dependencies</h2>
        <p class="docs-section__desc">
          Clone the <a href="https://github.com/yannouuuu/Hemo" target="_blank" rel="noopener noreferrer" class="docs-link">Hemo repository</a> and run these commands from the project root to fetch packages and check your setup.
        </p>
        <CodeBlock code={`blood pkg fetch
blood check && blood lint && blood test`} />
      </section>

      <section id="run-offline-demo" class="docs-section">
        <h2 class="docs-section__title">Run the offline demo</h2>
        <p class="docs-section__desc">
          Try ScoDoc, Moodle, and ENT together using local fixtures. The demo returns JSON without a network connection or a university account.
        </p>
        <CodeBlock code="blood run hemo.cli.main -- demo" />
      </section>

      <section id="query-live-service" class="docs-section">
        <h2 class="docs-section__title">Query a live service</h2>
        <p class="docs-section__desc">
          Use the Lille preset to request Moodle's public configuration. The <code class="docs-inline-code">--live</code> flag switches from fixtures to the university server.
        </p>
        <CodeBlock code="blood run hemo.cli.main -- moodle public-config --live -u lille" />
      </section>

      <a href="/docs/architecture" class="docs-next">
        <div class="docs-next__content">
          <span class="docs-next__label">Next</span>
          <span class="docs-next__title">Architecture</span>
        </div>
        <img src="/assets/icons/arrow-right-docs.svg" alt="" width={20} height={20} />
      </a>
    </article>
  );
};

export default DocsArticle;
