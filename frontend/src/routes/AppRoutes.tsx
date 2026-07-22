import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import DashboardPage from "../pages/DashboardPage";
import HorseListPage from "../pages/HorseListPage";
import HorseFormPage from "../pages/HorseFormPage";
import HorseDetailPage from "../pages/HorseDetailPage";
import ClubManagementPage from "../pages/ClubManagementPage";
import { useAuth } from "../context/AuthContext";
import MainLayout from "../layouts/MainLayout";

const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const auth = useAuth();
  return auth.token ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }: { children: JSX.Element }) => {
  const auth = useAuth();
  return auth.token && auth.user?.role === "FEDERATION_ADMIN" ? children : <Navigate to="/dashboard" />;
};

const AppRoutes = () => (
  <BrowserRouter>
    <MainLayout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/horses"
          element={
            <ProtectedRoute>
              <HorseListPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/horses/new"
          element={
            <ProtectedRoute>
              <HorseFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/horses/:id"
          element={
            <ProtectedRoute>
              <HorseDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/horses/:id/edit"
          element={
            <ProtectedRoute>
              <HorseFormPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/clubs"
          element={
            <AdminRoute>
              <ClubManagementPage />
            </AdminRoute>
          }
        />
      </Routes>
    </MainLayout>
  </BrowserRouter>
);

export default AppRoutes;
