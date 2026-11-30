import { createContext, useContext, useState } from 'react';

// Создаём пустой контекст авторизации
const AuthContext = createContext(null);

// Константы ролей (значения в верхнем регистре строго совпадают с users.json)
export const ROLES = {
  ADMIN: 'ADMIN',
  OPERATOR: 'OPERATOR',
  ACCOUNTANT: 'ACCOUNTANT',
};

// Человекочитаемые названия ролей для отображения в интерфейсе (например, в шапке)
export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Администратор (ИТ-специалист)',
  [ROLES.OPERATOR]: 'Оператор учета (МОЛ / Комиссия)',
  [ROLES.ACCOUNTANT]: 'Бухгалтер',
};

export function AuthProvider({ children }) {
  // Инициализируем состояние пользователя: при первом открытии проверяем localStorage,
  // чтобы сессия не сбрасывалась при обновлении страницы (F5)
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('my_coursework_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      // Если в хранилище оказались битые данные — очищаем и начинаем с null
      localStorage.removeItem('my_coursework_user');
      return null;
    }
  });

  // Функция входа: сохраняет пользователя в память React и в localStorage браузера
  const login = (userData) => {
    setUser(userData);
    localStorage.setItem('my_coursework_user', JSON.stringify(userData));
  };

  // Функция выхода: очищает состояние и удаляет запись из localStorage
  const logout = () => {
    setUser(null);
    localStorage.removeItem('my_coursework_user');
  };

  return (
    // Раздаём текущего пользователя и функции управления всем дочерним компонентам
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Удобный хук, чтобы в любом компоненте писать const { user, logout } = useAuth()
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth должен использоваться внутри AuthProvider');
  }
  return context;
}
