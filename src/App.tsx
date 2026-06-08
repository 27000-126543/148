import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/store';
import { UserRole } from '../shared/types';

import Login from '@/pages/Login';
import MarketHall from '@/pages/MarketHall';
import MessageCenter from '@/pages/MessageCenter';

import EnterpriseDashboard from '@/pages/enterprise/Dashboard';
import EmissionForm from '@/pages/enterprise/EmissionForm';
import QuotaManage from '@/pages/enterprise/QuotaManage';
import AssetReport from '@/pages/enterprise/AssetReport';
import TradeOrder from '@/pages/enterprise/TradeOrder';

import VerificationDashboard from '@/pages/verification/Dashboard';
import VerificationUpload from '@/pages/verification/Upload';

import OperatorDashboard from '@/pages/operator/Dashboard';
import TradeSettings from '@/pages/operator/Settings';
import MatchingManage from '@/pages/operator/Matching';

import SupervisorDashboard from '@/pages/supervisor/Dashboard';
import HeatmapPage from '@/pages/supervisor/Heatmap';
import RankingPage from '@/pages/supervisor/Ranking';
import QuotaAdjust from '@/pages/supervisor/QuotaAdjust';

import FinanceDashboard from '@/pages/finance/Dashboard';
import SettlementList from '@/pages/finance/Settlement';
import MonthlyReportPage from '@/pages/finance/MonthlyReport';

interface RouteConfig {
  path: string;
  element: React.ReactElement;
  roles?: UserRole[];
}

const PrivateRoute: React.FC<{ children: React.ReactElement; allowedRoles?: UserRole[] }> = ({ children, allowedRoles }) => {
  const { user, isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const defaultRoutes: Record<UserRole, string> = {
      enterprise: '/enterprise/dashboard',
      verification: '/verification/dashboard',
      operator: '/operator/dashboard',
      supervisor: '/supervisor/dashboard',
      finance: '/finance/dashboard',
    };
    return <Navigate to={defaultRoutes[user.role]} replace />;
  }

  return children;
};

const enterpriseRoutes: RouteConfig[] = [
  { path: '/enterprise/dashboard', element: <EnterpriseDashboard />, roles: ['enterprise'] },
  { path: '/enterprise/emission', element: <EmissionForm />, roles: ['enterprise'] },
  { path: '/enterprise/quota', element: <QuotaManage />, roles: ['enterprise'] },
  { path: '/enterprise/report', element: <AssetReport />, roles: ['enterprise'] },
  { path: '/enterprise/trade', element: <TradeOrder />, roles: ['enterprise'] },
];

const verificationRoutes: RouteConfig[] = [
  { path: '/verification/dashboard', element: <VerificationDashboard />, roles: ['verification'] },
  { path: '/verification/upload', element: <VerificationUpload />, roles: ['verification'] },
];

const operatorRoutes: RouteConfig[] = [
  { path: '/operator/dashboard', element: <OperatorDashboard />, roles: ['operator'] },
  { path: '/operator/settings', element: <TradeSettings />, roles: ['operator'] },
  { path: '/operator/matching', element: <MatchingManage />, roles: ['operator'] },
];

const supervisorRoutes: RouteConfig[] = [
  { path: '/supervisor/dashboard', element: <SupervisorDashboard />, roles: ['supervisor'] },
  { path: '/supervisor/heatmap', element: <HeatmapPage />, roles: ['supervisor'] },
  { path: '/supervisor/ranking', element: <RankingPage />, roles: ['supervisor'] },
  { path: '/supervisor/quota-adjust', element: <QuotaAdjust />, roles: ['supervisor'] },
];

const financeRoutes: RouteConfig[] = [
  { path: '/finance/dashboard', element: <FinanceDashboard />, roles: ['finance'] },
  { path: '/finance/settlement', element: <SettlementList />, roles: ['finance'] },
  { path: '/finance/report', element: <MonthlyReportPage />, roles: ['finance'] },
];

const publicRoutes: RouteConfig[] = [
  { path: '/login', element: <Login /> },
  { path: '/market', element: <MarketHall />, roles: ['enterprise', 'operator'] },
  { path: '/messages', element: <MessageCenter />, roles: ['enterprise', 'verification', 'operator', 'supervisor', 'finance'] },
];

const allRoutes = [
  ...publicRoutes,
  ...enterpriseRoutes,
  ...verificationRoutes,
  ...operatorRoutes,
  ...supervisorRoutes,
  ...financeRoutes,
];

const App: React.FC = () => {
  const { isAuthenticated, user } = useAuth();

  const getDefaultRoute = (): string => {
    if (!isAuthenticated || !user) return '/login';
    const defaultRoutes: Record<UserRole, string> = {
      enterprise: '/enterprise/dashboard',
      verification: '/verification/dashboard',
      operator: '/operator/dashboard',
      supervisor: '/supervisor/dashboard',
      finance: '/finance/dashboard',
    };
    return defaultRoutes[user.role];
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to={getDefaultRoute()} replace />} />
        
        {allRoutes.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={
              route.roles ? (
                <PrivateRoute allowedRoles={route.roles}>
                  {route.element}
                </PrivateRoute>
              ) : (
                route.element
              )
            }
          />
        ))}

        <Route path="*" element={<Navigate to={getDefaultRoute()} replace />} />
      </Routes>
    </Router>
  );
};

export default App;
