import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/public/LandingPage';
import AboutPage from './pages/public/AboutPage';
import PublicCropsPage from './pages/public/PublicCropsPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

import FarmerOverview from './pages/farmer/FarmerOverview';
import RecommendCropPage from './pages/farmer/RecommendCropPage';
import RecommendationResultPage from './pages/farmer/RecommendationResultPage';
import RecommendationHistoryPage from './pages/farmer/RecommendationHistoryPage';
import ExploreCropsPage from './pages/farmer/ExploreCropsPage';
import CropComparisonPage from './pages/farmer/CropComparisonPage';
import FarmingGuidancePage from './pages/farmer/FarmingGuidancePage';
import ProfilePage from './pages/farmer/ProfilePage';

import AdminOverview from './pages/admin/AdminOverview';
import UserManagementPage from './pages/admin/UserManagementPage';
import CropManagementPage from './pages/admin/CropManagementPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import SystemActivityPage from './pages/admin/SystemActivityPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <ToastProvider>
            <Routes>
            {/* Public Pages */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/crops" element={<PublicCropsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Farmer Dashboard */}
            <Route
              path="/farmer"
              element={
                <ProtectedRoute role="farmer">
                  <FarmerOverview />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/recommend"
              element={
                <ProtectedRoute role="farmer">
                  <RecommendCropPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/results/:id"
              element={
                <ProtectedRoute role="farmer">
                  <RecommendationResultPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/history"
              element={
                <ProtectedRoute role="farmer">
                  <RecommendationHistoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/crops"
              element={
                <ProtectedRoute role="farmer">
                  <ExploreCropsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/compare"
              element={
                <ProtectedRoute role="farmer">
                  <CropComparisonPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/guidance"
              element={
                <ProtectedRoute role="farmer">
                  <FarmingGuidancePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/farmer/profile"
              element={
                <ProtectedRoute role="farmer">
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Admin Dashboard */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute role="admin">
                  <AdminOverview />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/users"
              element={
                <ProtectedRoute role="admin">
                  <UserManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/crops"
              element={
                <ProtectedRoute role="admin">
                  <CropManagementPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/analytics"
              element={
                <ProtectedRoute role="admin">
                  <AdminAnalyticsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/activity"
              element={
                <ProtectedRoute role="admin">
                  <SystemActivityPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute role="admin">
                  <AdminReportsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/settings"
              element={
                <ProtectedRoute role="admin">
                  <AdminSettingsPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ToastProvider>
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
