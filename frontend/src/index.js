import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './aesthetic-theme.css';
import './styles/dark-theme.css';
import './styles/app-theme.css';
import './styles/auth-pages.css';
import './styles/site-footer.css';
import './styles/info-page.css';
import App from './App';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);