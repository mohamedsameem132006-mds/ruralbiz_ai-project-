import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { LocationProvider } from "./context/LocationContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ProtectedRoute, PublicOnlyRoute } from "./components/common/ProtectedRoute";

// Layout
import DashboardLayout from "./components/layout/DashboardLayout";

// Pages
import Home from "./pages/Home/Home";
import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import Dashboard from "./pages/Dashboard/Dashboard";
import BusinessAdvisor from "./pages/BusinessAdvisor/BusinessAdvisor";
import MarketAnalysis from "./pages/MarketAnalysis/MarketAnalysis";
import FinancialPlanner from "./pages/FinancialPlanner/FinancialPlanner";
import LoanCalculator from "./pages/LoanCalculator/LoanCalculator";
import GovernmentSchemes from "./pages/GovernmentSchemes/GovernmentSchemes";
import Reports from "./pages/Reports/Reports";
import Profile from "./pages/Profile/Profile";
import Settings from "./pages/Settings/Settings";
import BusinessForm from "./pages/BusinessForm/BusinessForm";
import LocationIntelligence from "./pages/LocationIntelligence/LocationIntelligence";

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <LanguageProvider>
          <LocationProvider>
            <BrowserRouter>
            <Routes>
              {/* Public Home Page */}
              <Route path="/" element={<Home />} />

              {/* Authentication Pages (Redirect to dashboard if already logged in) */}
              <Route
                path="/login"
                element={
                  <PublicOnlyRoute>
                    <Login />
                  </PublicOnlyRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicOnlyRoute>
                    <Register />
                  </PublicOnlyRoute>
                }
              />

              {/* Protected Dashboard Routes (Statewide Tamil Nadu Modules) */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="location-intelligence" element={<LocationIntelligence />} />
                <Route path="advisor" element={<BusinessAdvisor />} />
                <Route path="market-analysis" element={<MarketAnalysis />} />
                <Route path="financial-planner" element={<FinancialPlanner />} />
                <Route path="loan-calculator" element={<LoanCalculator />} />
                <Route path="government-schemes" element={<GovernmentSchemes />} />
                <Route path="reports" element={<Reports />} />
                <Route path="profile" element={<Profile />} />
                <Route path="settings" element={<Settings />} />
                <Route path="business-form" element={<BusinessForm />} />
              </Route>

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </LocationProvider>
      </LanguageProvider>
    </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
