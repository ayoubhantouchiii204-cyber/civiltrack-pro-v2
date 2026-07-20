/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { About } from './pages/About';
import { Dashboard } from './pages/Dashboard';
import { Projects } from './pages/Projects';
import { NewProject } from './pages/NewProject';
import { Boq } from './pages/Boq';
import { Planning } from './pages/Planning';
import { DailyProgress } from './pages/DailyProgress';
import { Analysis } from './pages/Analysis';
import { Reports } from './pages/Reports';
import { Notifications } from './pages/Notifications';
import { Stakeholders } from './pages/Stakeholders';
import { Photos } from './pages/Photos';
import { Files } from './pages/Files';
import { AiAssistant } from './pages/AiAssistant';
import { ProjectDetails } from './pages/ProjectDetails';
import { Profile } from './pages/Profile';
import { AutoSaveProvider } from './contexts/AutoSaveContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { Settings } from './pages/Settings';

// Auth Components
import { AuthProvider } from './contexts/AuthContext';
import { AuthLayout } from './layouts/AuthLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { SplashScreen } from './pages/auth/SplashScreen';
import { Welcome } from './pages/auth/Welcome';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { VerifyEmail } from './pages/auth/VerifyEmail';
import { WorkspaceSelection } from './pages/auth/WorkspaceSelection';
import { ForgotPassword } from './pages/auth/ForgotPassword';

import { PhotosProvider } from './contexts/PhotosContext';

const router = createBrowserRouter([
  {
    path: "/",
    element: <SplashScreen />,
  },
  {
    path: "/auth",
    element: <AuthLayout />,
    children: [
      { path: "welcome", element: <Welcome /> },
      { path: "login", element: <Login /> },
      { path: "register", element: <Register /> },
      { path: "verify-email", element: <VerifyEmail /> },
      { path: "workspace-selection", element: <WorkspaceSelection /> },
      { path: "forgot-password", element: <ForgotPassword /> },
    ]
  },
  {
    path: "/app",
    element: (
      <ProtectedRoute>
        <SettingsProvider>
          <PhotosProvider>
            <AutoSaveProvider>
              <Layout />
            </AutoSaveProvider>
          </PhotosProvider>
        </SettingsProvider>
      </ProtectedRoute>
    ),
    children: [
      { path: "dashboard", element: <Dashboard /> },
      { path: "projects", element: <Projects /> },
      { path: "projects/new", element: <NewProject /> },
      { path: "projects/edit/:id", element: <NewProject /> },
      { path: "projects/:id", element: <ProjectDetails /> },
      { path: "boq", element: <Boq /> },
      { path: "ai", element: <AiAssistant /> },
      { path: "schedule", element: <Planning /> },
      { path: "progress", element: <DailyProgress /> },
      { path: "analytics", element: <Analysis /> },
      { path: "reports", element: <Reports /> },
      { path: "photos", element: <Photos /> },
      { path: "notifications", element: <Notifications /> },
      { path: "stakeholders", element: <Stakeholders /> },
      { path: "files", element: <Files /> },
      { path: "settings", element: <Settings /> },
      { path: "profile", element: <Profile /> },
      { path: "about", element: <About /> },
      { path: "*", element: <Navigate to="/app/dashboard" replace /> },
    ],
  },
  { path: "*", element: <Navigate to="/" replace /> }
]);

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
