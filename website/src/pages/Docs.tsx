import { Component } from 'solid-js';
import Nav from '../components/Nav';
import Footer from '../components/Footer';
import DocsSidebar from '../components/docs/DocsSidebar';
import DocsTOC from '../components/docs/DocsTOC';
import DocsArticle from '../components/docs/DocsArticle';
import { useI18n } from '../i18n/I18nContext';
import '../styles/components.css';
import '../styles/docs.css';

const Docs: Component = () => {
  const { t } = useI18n();

  const tocItems = () => [
    { id: 'prerequisites', label: t().docs.prerequisites },
    { id: 'fetch-dependencies', label: t().docs.fetchDeps },
    { id: 'run-offline-demo', label: t().docs.runDemo },
    { id: 'query-live-service', label: t().docs.queryLive },
  ];

  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', 'min-height': '100vh' }}>
      <Nav />
      <div class="docs-layout">
        <DocsSidebar />
        <DocsArticle />
        <DocsTOC items={tocItems()} />
      </div>
      <Footer />
    </div>
  );
};

export default Docs;
