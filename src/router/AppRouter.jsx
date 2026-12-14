import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/authorizationContext';
import LoginPage from '../pages/authorizationPage';
import MainLayout from '../components/layout/MainLayout';
import EquipmentListPage from '../pages/EquipmentListPage';
import EquipmentDetailPage from '../pages/EquipmentDetailPage';
import DirectoriesPage from '../pages/DirectoriesPage';
import AnalyticsPage from '../pages/AnalyticsPage';
import GraphicsPage from '../pages/GraphicsPage';
import NotFoundPage from '../pages/NotFoundPage';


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
                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <MainLayout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<EquipmentListPage />} />
                    <Route path="equipment/:id" element={<EquipmentDetailPage />} />
                    <Route path="rooms" element={<DirectoriesPage type="rooms" />} />
                    <Route path="responsibles" element={<DirectoriesPage type="responsibles" />} />
                    <Route path="repairs" element={<DirectoriesPage type="repairs" />} />
                    <Route path="analytics" element={<AnalyticsPage />} />
                    <Route path="graphics" element={<GraphicsPage />} />
                </Route>
                {/* Страница 404 для любых несуществующих адресов */}
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </BrowserRouter>
    );
}
