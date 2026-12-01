import React from 'react';
import ReactDOM from 'react-dom/client';
import ElectionDeck from './components/ElectionDeck.jsx';
import './index.css';

ReactDOM.createRoot(document.getElementById('deck-root')).render(
  <React.StrictMode>
    <ElectionDeck standalone />
  </React.StrictMode>
);
