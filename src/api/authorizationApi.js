const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// Реальный запрос авторизации на сервер
export const loginRequest = async (login, password) => {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ login, password }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Неверный логин или пароль');
  }

  const user = {
    id: data.id,
    login: data.login,
    fullName: data.fullName ?? data.full_name,
    role: data.role,
  };

  // Сохраняем ID пользователя для передачи в заголовке X-User-Id
  localStorage.setItem('current_user_id', String(user.id));

  return user;
};

// Очистка при выходе из системы
export const logoutRequest = () => {
  localStorage.removeItem('current_user_id');
};
