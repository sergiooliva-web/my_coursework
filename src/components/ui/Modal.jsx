import { useEffect } from 'react';

// Универсальное модальное окно: служит контейнером для любых форм (добавление техники, заявки на ремонт и т.д.)
export default function Modal({ isOpen, onClose, title, subtitle, children }) {
  // Закрываем окно по нажатию клавиши Escape, пока оно открыто
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Если окно закрыто — ничего не рендерим
  if (!isOpen) return null;

  return (
    // Клик по затемнённому фону закрывает модальное окно
    <div className="modal-overlay" onClick={onClose}>
      {/* stopPropagation не даёт клику внутри окна всплыть до фона и закрыть его */}
      <div className="modal-window" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">{title}</h2>
            {subtitle && <p className="modal-subtitle">{subtitle}</p>}
          </div>

          {/* Кнопка закрытия без иконочных библиотек */}
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            title="Закрыть"
            aria-label="Закрыть окно"
          >
            ×
          </button>
        </div>

        {/* Сюда подставляется содержимое конкретной формы */}
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}