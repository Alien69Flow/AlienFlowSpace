import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import ConsentAnalytics from './components/ConsentAnalytics';
import './index.css';
import './styles/headerTicker.css';
import './styles/sheetShort.css';
import './styles/cardsMobile.css';
import DaoLoader from './components/DaoLoader';

const container = document.getElementById('root');

if (container) {
  // index.html ships a static fallback (real headings and copy) so the page is
  // readable — and crawlable — before JavaScript runs. Drop it here, before the
  // first render, so the fallback and the app never coexist: one <h1>, not two.
  container.replaceChildren();

  ReactDOM.createRoot(container).render(
    <React.StrictMode>
      <DaoLoader />
      <App />
      {/* Vercel Analytics and Speed Insights load only after explicit cookie consent. */}
      <ConsentAnalytics />
    </React.StrictMode>
  );
}
