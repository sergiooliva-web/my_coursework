// Навигационные ссылки, вложенные маршруты и программный переход после выхода
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
// Хук доступа к данным текущего пользователя и словарь человекочитаемых ролей
import { useAuth, ROLE_LABELS } from '../../context/authorizationContext';

// Основной каркас интерфейса для авторизованных страниц приложения
export default function MainLayout() {
  // Получаем данные авторизованного пользователя и функцию выхода из системы
  const { user, logout } = useAuth();
  // Хук для перенаправления на страницу входа после выхода из аккаунта
  const navigate = useNavigate();

  // Очищает сессию пользователя и переводит его на экран /login
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    // Общий контейнер раскладки: боковая панель слева и рабочая область справа
    <div className="layout-wrapper">
      {/* Боковое меню навигации */}
      <aside className="sidebar">
        {/* Название и краткое описание системы */}
        <div className="sidebar-brand">
          <div>
            <div className="brand-title">УКТВУ-аудиторий</div>
            <div className="brand-subtitle">Учет техники в вузе</div>
          </div>
        </div>

        {/* Заголовок раздела навигации */}
        <div className="sidebar-section-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>

        {/* Основные разделы приложения с подсветкой активного маршрута */}
        <nav className="sidebar-nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <span>Реестр техники</span>
          </NavLink>
          <NavLink to="/rooms" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <span>Аудитории</span>
          </NavLink>
          <NavLink to="/responsibles" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <span>Ответственные лица</span>
          </NavLink>
          <NavLink to="/repairs" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <span>Ремонты</span>
          </NavLink>
          <NavLink to="/analytics" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <span>Аналитика и отчеты</span>
          </NavLink>
          <NavLink to="/graphics" className={({ isActive }) => (isActive ? 'side-link active' : 'side-link')}>
            <span>Графики</span>
          </NavLink>
        </nav>

        {/* Нижняя часть боковой панели: информационная карточка и профиль пользователя */}
        <div className="sidebar-bottom">
          <div className="control-card">
            <div className="control-header">
              <span>Данные под контролем</span>
            </div>
            <p className="control-text">
              Единый реестр оборудования
            </p>
          </div>

          {/* Блок текущего пользователя и кнопка выхода отображаются при активной сессии */}
          {user && (
            <div className="user-profile-box">
              <div className="user-meta">
                <div className="user-role-title">{user.fullName}</div>
                <div className="user-role-sub">{ROLE_LABELS[user.role]}</div>
              </div>
              <button onClick={handleLogout} className="icon-btn" title="Выйти">
                Выйти
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Правая область с содержимым выбранной страницы и подвалом */}
      <div className="main-area">
        <main className="content-area">
          {/* Сюда React Router подставляет активную дочернюю страницу */}
          <Outlet />
        </main>

        {/* Нижний колонтитул приложения */}
        <footer className="app-footer">
          <span>УКТВУ-аудиторий • Система учета компьютерной техники</span>
          <span>Последняя синхронизация: сегодня, 09:41</span>
        </footer>
      </div>
    </div>
  );
}