import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import FoodSearchPage from './pages/FoodSearchPage';
import FoodDetailPage from './pages/FoodDetailPage';
import DietPlanCreatePage from './pages/DietPlanCreatePage';
import DietPlanListPage from './pages/DietPlanListPage';
import DietPlanViewPage from './pages/DietPlanViewPage';
import PractitionersPage from './pages/PractitionersPage';
import PractitionerViewPage from './pages/PractitionerViewPage';
import AppointmentSuccessPage from './pages/AppointmentSuccessPage';
import PractitionerAppointmentsPage from './pages/PractitionerAppointmentsPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/user/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/food/search"
              element={
                <ProtectedRoute>
                  <FoodSearchPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/food/detail/:id"
              element={
                <ProtectedRoute>
                  <FoodDetailPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/diet-plan/create"
              element={
                <ProtectedRoute>
                  <DietPlanCreatePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/diet-plan/list"
              element={
                <ProtectedRoute>
                  <DietPlanListPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/diet-plan/view/:id"
              element={
                <ProtectedRoute>
                  <DietPlanViewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/practitioners"
              element={
                <ProtectedRoute>
                  <PractitionersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/practitioners/:id"
              element={
                <ProtectedRoute>
                  <PractitionerViewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/practitioners/:id/success"
              element={
                <ProtectedRoute>
                  <AppointmentSuccessPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/practitioners/:id/appointments"
              element={
                <ProtectedRoute>
                  <PractitionerAppointmentsPage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}
