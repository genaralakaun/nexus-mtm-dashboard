import '@/lib/errorReporter';
import { enableMapSet } from "immer";
enableMapSet();
import { StrictMode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import '@/index.css'
import { HomePage } from '@/pages/HomePage'
import { AgentNetworkPage } from '@/pages/AgentNetworkPage'
import { TransactionLedgerPage } from '@/pages/TransactionLedgerPage'
import { RegistrationPage } from '@/pages/RegistrationPage'
import { EmployeeManagementPage } from '@/pages/EmployeeManagementPage'
import { AgentDashboardPage } from '@/pages/AgentDashboardPage'
import { CustomerDashboardPage } from '@/pages/CustomerDashboardPage'
import { AuditPage } from '@/pages/AuditPage'
import { ReportsPage } from '@/pages/ReportsPage'
import { MasterSettingsPage } from '@/pages/MasterSettingsPage'
import { BankingPage } from '@/pages/BankingPage'
import { FraudCheckPage } from '@/pages/FraudCheckPage'
import { SystemLogsPage } from '@/pages/SystemLogsPage'
import { SupportPage } from '@/pages/SupportPage'
import { AppLayout } from '@/components/layout/AppLayout'
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
const router = createBrowserRouter([
  {
    path: "/",
    element: <AppLayout container><HomePage /></AppLayout>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/network",
    element: <AppLayout container><AgentNetworkPage /></AppLayout>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/ledger",
    element: <AppLayout container><TransactionLedgerPage /></AppLayout>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/banking",
    element: <AppLayout container><BankingPage /></AppLayout>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/audit",
    element: <AppLayout container><AuditPage /></AppLayout>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/reports",
    element: <AppLayout container><ReportsPage /></AppLayout>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/employees",
    element: <AppLayout container><EmployeeManagementPage /></AppLayout>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/fraud-check",
    element: <AppLayout container><FraudCheckPage /></AppLayout>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/system-logs",
    element: <AppLayout container><SystemLogsPage /></AppLayout>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/settings",
    element: <AppLayout container><MasterSettingsPage /></AppLayout>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/support",
    element: <AppLayout container><SupportPage /></AppLayout>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/register",
    element: <RegistrationPage />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/agent-dashboard",
    element: <AppLayout container><AgentDashboardPage /></AppLayout>,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/customer-dashboard",
    element: <div className="min-h-screen bg-background"><CustomerDashboardPage /></div>,
    errorElement: <RouteErrorBoundary />,
  }
]);
const container = document.getElementById('root')!;
let root: Root;
if ((window as any).__reactRoot) {
  root = (window as any).__reactRoot;
} else {
  root = createRoot(container);
  (window as any).__reactRoot = root;
}
root.render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <ErrorBoundary>
        <RouterProvider router={router} />
      </ErrorBoundary>
    </QueryClientProvider>
  </StrictMode>,
)