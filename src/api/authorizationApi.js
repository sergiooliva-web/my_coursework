// Импортируем временный список пользователей из папки data
import usersData from '../data/users.json';

// Имитация POST-запроса /api/auth/login на сервер
export const loginRequest = async (login, password) => {
  // Ищем совпадение логина и пароля (позже это будет делать сервер в базе данных)
  const foundUser = usersData.find(
    (u) => u.login === login && u.password === password
  );

  // Если пользователь не найден — имитируем ошибку ответа от сервера
  if (!foundUser) {
    throw new Error('Неверный логин или пароль');
  }

  // Возвращаем безопасные данные без пароля (как это делает настоящий API)
  return {
    id: foundUser.id,
    login: foundUser.login,
    fullName: foundUser.fullName,
    role: foundUser.role,
  };
};
