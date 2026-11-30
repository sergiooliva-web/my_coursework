import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

// Находим в index.html контейнер <div id="root"> и отрисовываем внутри него приложение
createRoot(document.getElementById('root')).render(
  // Оборачиваем App в StrictMode для дополнительных проверок в режиме разработки
  <StrictMode>
    <App />
  </StrictMode>
);