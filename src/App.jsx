import { useState } from 'react'
import { AuthProvider } from './context/authorizationContext';
import AppRouter from './router/AppRouter';

// Корневой компонент всего приложения
export default function App() {
  return (
    // Оборачиваем приложение в AuthProvider, чтобы любая страница внутри AppRouter
    // могла узнать, авторизован ли пользователь и какая у него роль (через хук useAuth)
    <AuthProvider>
      {/* Отрисовываем текущую страницу в зависимости от адреса в браузере */}
      <AppRouter />
    </AuthProvider>
  );
}
