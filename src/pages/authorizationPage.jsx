import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/authorizationContext';
// Подключаем функцию входа из нашего слоя API
import { loginRequest } from '../api/authorizationApi';

// Компонент страницы входа
export default function LoginPage() {
  // Хуки компонента
  const [loginValue, setLoginValue] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  // Делаем обработчик асинхронным (async), так как запрос к API возвращает Promise
  const handleSubmit = async (e) => {
    // Отменяем стандартную перезагрузку страницы при отправке формы
    e.preventDefault();
    // Очищаем старое сообщение об ошибке перед новой проверкой
    setError('');

    // Убираем случайные пробелы в начале и в конце логина
    const cleanLogin = loginValue.trim();

    // Если логин или пароль пустые, показываем ошибку и останавливаем функцию
    if (!cleanLogin || !password) {
      setError('Введите логин и пароль');
      return;
    }

    try {
      // Отправляем логин и пароль в API и ждём проверенные данные пользователя
      const userData = await loginRequest(cleanLogin, password);

      // Сохраняем пользователя в глобальный контекст и переходим на главную
      login(userData);
      navigate('/');
    } catch (err) {
      // Если API вернул ошибку (неверный логин или пароль), выводим её текст на экран
      setError(err.message);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="login">Логин</label>
            <input
              id="login"
              type="text"
              value={loginValue}
              onChange={(e) => setLoginValue(e.target.value)}
              placeholder="Введите логин"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Пароль</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Введите пароль"
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn btn-primary btn-block">
            Войти
          </button>
        </form>

        <div className="demo-roles">
          <div className="demo-buttons">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => alert('Обратитесь к администратору ИТ-отдела для сброса пароля.')}
            >
              Забыл пароль?
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
