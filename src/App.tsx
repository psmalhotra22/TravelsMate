
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { AuthProvider } from "./AuthContext";
import ProtectedRoute from "./ProtectedRoute";

import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";

import Dashboard from "./pages/Dashboard";
import AddTravel from "./pages/AddTravel";
import TravelHistory from "./pages/TravelHistory";
import Settings from "./pages/Settings";
import MonthlyRecords from "./pages/MonthlyRecords";
import Login from "./pages/Login";
import { PWAInstallProvider } from "./PWAInstallContext";

import "./App.css";

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="main-content">
        <Header
          onMenuClick={() => setSidebarOpen(true)}
        />

        <div className="page-container">
          <Routes>
            <Route path="/" element={<Dashboard />} />

            <Route
              path="/travel/add"
              element={<AddTravel />}
            />

            <Route
              path="/travel/history"
              element={<TravelHistory />}
            />

            <Route
              path="/settings"
              element={<Settings />}
            />

            <Route
              path="/reports"
              element={<MonthlyRecords />}
            />

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </div>
      </main>
    </div>
  );
}


export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PWAInstallProvider>
          <Routes>
            <Route
              path="/login"
              element={<Login />}
            />

            <Route element={<ProtectedRoute />}>
              <Route
                path="/*"
                element={<AppLayout />}
              />
            </Route>
          </Routes>
        </PWAInstallProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
