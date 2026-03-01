import DashboardEnhanced from './pages/DashboardEnhanced';
import FabricInventory from './pages/FabricInventory';
import Customers from './pages/Customers';
import AIRecommendations from './pages/AIRecommendations';
import AIFabricScanner from './pages/AIFabricScanner';
import ProductionTracking from './pages/ProductionTracking';
import WeeklyReports from './pages/WeeklyReports';
import AdminPanel from './pages/AdminPanel';
import Login from './pages/Login';
import VoiceDiagnostic from './components/tutorial/VoiceDiagnostic';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  visible?: boolean;
}

const routes: RouteConfig[] = [
  {
    name: 'Dashboard',
    path: '/',
    element: <DashboardEnhanced />
  },
  {
    name: 'Fabric Inventory',
    path: '/inventory',
    element: <FabricInventory />
  },
  {
    name: 'AI Fabric Scanner',
    path: '/ai-scanner',
    element: <AIFabricScanner />
  },
  {
    name: 'Customers',
    path: '/customers',
    element: <Customers />
  },
  {
    name: 'AI Recommendations',
    path: '/recommendations',
    element: <AIRecommendations />
  },
  {
    name: 'Production Tracking',
    path: '/production',
    element: <ProductionTracking />
  },
  {
    name: 'Weekly Reports',
    path: '/reports',
    element: <WeeklyReports />
  },
  {
    name: 'Admin Panel',
    path: '/admin',
    element: <AdminPanel />
  },
  {
    name: 'Voice Diagnostic',
    path: '/voice-diagnostic',
    element: <VoiceDiagnostic />,
    visible: false
  },
  {
    name: 'Login',
    path: '/login',
    element: <Login />,
    visible: false
  }
];

export default routes;
