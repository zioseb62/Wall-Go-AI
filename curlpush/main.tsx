import React from 'react';
import ReactDOM from 'react-dom/client';
import CurlpushApp from './CurlpushApp';
import './curlpush.css';

const rootEl = document.getElementById('root');
if (!rootEl) {
  throw new Error('Could not find root element to mount Curlpush');
}

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <CurlpushApp />
  </React.StrictMode>
);
