// Подключаем базовую оболочку модального окна без иконочных библиотек
import Modal from '../ui/Modal';

// Модальное окно подтверждения удаления записи:
// выводит поясняющий текст и кнопки отмены / подтверждения
export default function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Подтверждение удаления',
  subtitle = 'Действие нельзя будет отменить после подтверждения',
  message,
  confirmText = 'Удалить',
  cancelText = 'Отмена',
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      subtitle={subtitle}
    >
      <div className="modal-body">
        {typeof message === 'string' ? <p>{message}</p> : message}
      </div>

      <div className="modal-footer">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          {cancelText}
        </button>
        <button type="button" className="btn btn-primary" onClick={onConfirm}>
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}