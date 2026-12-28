import { Component } from 'solid-js';
import Nav from '../components/Nav';
import Footer from '../components/Footer';
import DocsSidebar from '../components/docs/DocsSidebar';
import DocsTOC from '../components/docs/DocsTOC';
import DocsArticle from '../components/docs/DocsArticle';
import '../styles/components.css';
import '../styles/docs.css';

const tocItems = [
  { id: 'prerequisites', label: 'Prerequisites' },
  { id: 'fetch-dependencies', label: 'Fetch dependencies' },
  { id: 'run-offline-demo', label: 'Run the offline demo' },
  { id: 'query-live-service', label: 'Query a live service' },
];

const Docs: Component = () => {
  return (
    <div style={{ display: 'flex', 'flex-direction': 'column', 'min-height': '100vh' }}>
      <Nav />
      <div class="docs-layout">
        <DocsSidebar />
        <DocsArticle />
        <DocsTOC items={tocItems} />
      </div>
      <Footer />
    </div>
  );
};

export default Docs;
