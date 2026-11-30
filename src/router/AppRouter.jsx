import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/authorizationContext';
import LoginPage from '../pages/authorizationPage';
import MainLayout from '../components/layout/MainLayout';


// Защищённый маршрут: пускает только авторизованных пользователей
function ProtectedRoute({ children }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Открытая страница входа */}
        <Route path="/login" element={<LoginPage />} />
        {/* Закрытая часть приложения внутри общего каркаса MainLayout */}
                {/* Закрытая часть приложения внутри общего каркаса MainLayout */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
