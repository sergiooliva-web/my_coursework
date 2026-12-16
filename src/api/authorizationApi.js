const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// Реальный запрос авторизации на сервер (REST API v1)
export const loginRequest = async (login, password) => {
  const response = await fetch(`${API_URL}/api/v1/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ login, password }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail || data.message || 'Неверный логин или пароль');
  }

  const userData = data.user ?? data;
  const user = {
    id: userData.id,
    login: userData.login,
    fullName: userData.fullName ?? userData.full_name,
    role: userData.role,
  };

  if (data.accessToken) {
    localStorage.setItem('access_token', data.accessToken);
  }
  localStorage.setItem('current_user_id', String(user.id));

  return user;
};

// Очистка при выходе из системы
export const logoutRequest = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('current_user_id');
};
