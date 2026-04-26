import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { Toaster } from "sonner";
import { QueryProvider } from "../api";
import { LanguageProvider } from "./context/LanguageContext";
import { AuthProvider } from "./context/AuthContext";
import { FactoryProvider } from "./context/FactoryContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { LoginPage } from "./pages/LoginPage";
import { OTPPage } from "./pages/OTPPage";
import { RegisterPage } from "./pages/RegisterPage";
import { AppLayout } from "./components/layout/AppLayout";
import { Dashboard } from "./pages/Dashboard";
import { ReportsPage } from "./pages/ReportsPage";
import { OpportunitiesPage } from "./pages/OpportunitiesPage";
import { AIWorkspace } from "./pages/AIWorkspace";
import { AgentsHub } from "./pages/AgentsHub";
import { WhatIfPage } from "./pages/WhatIfPage";
import { ForecastPage } from "./pages/ForecastPage";
import { InventoryPage } from "./pages/InventoryPage";
import { ProductionPage } from "./pages/ProductionPage";
import { OrdersPage } from "./pages/OrdersPage";
import { CostsPage } from "./pages/CostsPage";
import { QualityPage } from "./pages/QualityPage";
import { IntegrationsPage } from "./pages/IntegrationsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { FactoriesPage } from "./pages/FactoriesPage";
import { ExpenseListPage } from "./pages/expenses/ExpenseListPage";
import { ExpenseCreatePage } from "./pages/expenses/ExpenseCreatePage";
import { ExpenseDetailPage } from "./pages/expenses/ExpenseDetailPage";
import { ExpenseEditPage } from "./pages/expenses/ExpenseEditPage";
import { ExpenseImportPage } from "./pages/expenses/ExpenseImportPage";
import { ExpenseReportPage } from "./pages/expenses/ExpenseReportPage";
import { CostCalculatorPage } from "./pages/cost-calculator/CostCalculatorPage";

export default function App() {
  return (
    <QueryProvider>
      <LanguageProvider>
        <BrowserRouter>
          <AuthProvider>
            <FactoryProvider>
              <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/otp" element={<OTPPage />} />
                <Route path="/register" element={<RegisterPage />} />

                <Route
                  path="/app"
                  element={
                    <ProtectedRoute>
                      <AppLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/app/brain" replace />} />
                  <Route path="brain" element={<Dashboard />} />
                  <Route path="reports" element={<ReportsPage />} />
                  <Route path="opportunities" element={<OpportunitiesPage />} />
                  <Route path="forecast" element={<ForecastPage />} />
                  <Route path="inventory" element={<InventoryPage />} />
                  <Route path="production" element={<ProductionPage />} />
                  <Route path="orders" element={<OrdersPage />} />
                  <Route path="costs" element={<CostsPage />} />
                  <Route path="quality" element={<QualityPage />} />
                  <Route path="ai" element={<AIWorkspace />} />
                  <Route path="agents" element={<AgentsHub />} />
                  <Route path="whatif" element={<WhatIfPage />} />
                  <Route path="factories" element={<FactoriesPage />} />
                  <Route path="expenses" element={<ExpenseListPage />} />
                  <Route path="expenses/new" element={<ExpenseCreatePage />} />
                  <Route path="expenses/import" element={<ExpenseImportPage />} />
                  <Route path="expenses/report" element={<ExpenseReportPage />} />
                  <Route path="expenses/:id" element={<ExpenseDetailPage />} />
                  <Route path="expenses/:id/edit" element={<ExpenseEditPage />} />
                  <Route path="cost-calculator" element={<CostCalculatorPage />} />
                  <Route path="integrations" element={<IntegrationsPage />} />
                  <Route path="settings/*" element={<SettingsPage />} />
                </Route>
              </Routes>
            </FactoryProvider>
          </AuthProvider>
        </BrowserRouter>
        <Toaster position="bottom-right" />
      </LanguageProvider>
    </QueryProvider>
  );
}
