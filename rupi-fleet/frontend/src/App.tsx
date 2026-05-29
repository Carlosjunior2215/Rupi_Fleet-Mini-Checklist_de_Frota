import { BrowserRouter, Routes, Route, Navigate, Link } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { VehicleListPage } from "./pages/VehicleListPage";
import { VehicleFormPage } from "./pages/VehicleFormPage";
import { ChecklistFormPage } from "./pages/ChecklistFormPage";
import { ChecklistDetailPage } from "./pages/ChecklistDetailPage";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
});

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="layout">
      <header className="navbar">
        <div className="navbar-left">
          <Link to="/vehicles" className="brand">
            <span className="brand-icon">🚛</span>
            Rupi Fleet
          </Link>
          <span className="navbar-badge">Fleet OS</span>
        </div>
        <span className="brand-dot" title="Sistema online" />
      </header>
      <main className="main">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ErrorBoundary>
          <Layout>
            <Routes>
              <Route path="/" element={<Navigate to="/vehicles" replace />} />
              <Route path="/vehicles" element={<VehicleListPage />} />
              <Route path="/vehicles/new" element={<VehicleFormPage />} />
              <Route
                path="/vehicles/:vehicleId/checklist/new"
                element={<ChecklistFormPage />}
              />
              <Route path="/checklists/:id" element={<ChecklistDetailPage />} />
            </Routes>
          </Layout>
        </ErrorBoundary>
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
