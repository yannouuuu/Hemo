import { render } from 'solid-js/web';
import { Router, Route } from '@solidjs/router';
import App from './App';
import Landing from './pages/Landing';
import Docs from './pages/Docs';
import { I18nProvider } from './i18n/I18nContext';
import './styles/global.css';

render(
  () => (
    <I18nProvider>
      <Router root={App}>
        <Route path="/" component={Landing} />
        <Route path="/docs" component={Docs} />
        <Route path="/docs/:slug" component={Docs} />
      </Router>
    </I18nProvider>
  ),
  document.getElementById('root')!
);
