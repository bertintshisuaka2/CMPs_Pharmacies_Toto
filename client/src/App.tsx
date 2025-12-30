import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Locations from "./pages/Locations";
import Suppliers from "./pages/Suppliers";
import Products from "./pages/Products";
import Inventory from "./pages/Inventory";
import PurchaseOrders from "./pages/PurchaseOrders";
import Sales from './pages/Sales';
import StockReception from './pages/StockReception';
import PhysicalInventory from './pages/PhysicalInventory';
import LabelGeneration from './pages/LabelGeneration';
import ScannerSettings from './pages/ScannerSettings';
import StockTransfers from "./pages/StockTransfers";
import AuditLogs from "./pages/AuditLogs";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Login from "./pages/Login";
import Documentation from "./pages/Documentation";
import DashboardLayout from "./components/DashboardLayout";

function ProtectedRouter() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <Switch>
        <Route path="/documentation" component={Documentation} />
        <Route component={Login} />
      </Switch>
    );
  }

  return (
    <DashboardLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/employees" component={Employees} />
        <Route path="/locations" component={Locations} />
        <Route path="/suppliers" component={Suppliers} />
        <Route path="/products" component={Products} />
        <Route path="/inventory" component={Inventory} />
        <Route path="/purchase-orders" component={PurchaseOrders} />
          <Route path="/sales" component={Sales} />
          <Route path="/stock-reception" component={StockReception} />
          <Route path="/physical-inventory" component={PhysicalInventory} />
          <Route path="/label-generation" component={LabelGeneration} />
          <Route path="/scanner-settings" component={ScannerSettings} />
        <Route path="/stock-transfers" component={StockTransfers} />
        <Route path="/audit-logs" component={AuditLogs} />
        <Route path="/reports" component={Reports} />
        <Route path="/settings" component={Settings} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </DashboardLayout>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <ProtectedRouter />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
