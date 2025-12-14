import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { ToastProvider } from './contexts/ToastContext';
import ChatBot from './components/ChatBot';
import ErrorBoundary from './components/ErrorBoundary';
import tokenManager from './utils/tokenManager';
import LandingPage from './pages/LandingPage';
import LoginOTP from './pages/LoginOTP';
import Login from './pages/Login';
import UnifiedLogin from './pages/UnifiedLogin';
import Signup from './pages/Signup';
import AuthLogs from './pages/AuthLogs';
import BackendStatus from './components/BackendStatus';
import Dashboard from './pages/Dashboard';
import AWSAccounts from './pages/AWSAccounts';
import DeployDashboard from './pages/DeployDashboard';
import DeployEC2 from './pages/DeployEC2';
import DeployS3 from './pages/DeployS3';
import DeployIAM from './pages/DeployIAM';
import Deployments from './pages/Deployments';
import Profile from './pages/Profile';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import Templates from './pages/Templates';
import NotificationSettings from './pages/NotificationSettings';
import Applications from './pages/Applications';
import ApplicationDetail from './pages/ApplicationDetail';
import DeployApplication from './pages/DeployApplication';

function App() {
  useEffect(() => {
    // Initialize token manager and setup auto-refresh
    tokenManager.setupAxiosInterceptor();
    tokenManager.startAutoRefresh();
    
    return () => {
      tokenManager.stopAutoRefresh();
    };
  }, []);

  return (
    <ToastProvider>
      <BrowserRouter>
        <BackendStatus />
        <ChatBot />
        <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<UnifiedLogin />} />
        <Route path="/login-otp" element={<LoginOTP />} />
        <Route path="/login-password" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/aws-accounts" element={<AWSAccounts />} />
        <Route path="/deploy" element={<DeployDashboard />} />
        <Route path="/deploy/ec2" element={<DeployEC2 />} />
        <Route path="/deploy/s3" element={<DeployS3 />} />
        <Route path="/deploy/iam" element={<DeployIAM />} />
        <Route path="/deployments" element={<Deployments />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/auth-logs" element={<AuthLogs />} />
        <Route path="/analytics" element={<AnalyticsDashboard />} />
        <Route path="/templates" element={<Templates />} />
        <Route path="/notifications" element={<NotificationSettings />} />
        <Route path="/applications" element={<Applications />} />
        <Route path="/applications/:id" element={<ApplicationDetail />} />
        <Route path="/deploy-application" element={<DeployApplication />} />
      </Routes>
    </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
