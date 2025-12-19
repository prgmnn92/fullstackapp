import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import BoardView from './pages/BoardView';
import CSVAnalyzer from './pages/CSVAnalyzer';
import TestListPage from './pages/TestListPage';
import TestTakingPage from './pages/TestTakingPage';
import TestResultsPage from './pages/TestResultsPage';
import TestCreatePage from './pages/TestCreatePage';
import TestEditPage from './pages/TestEditPage';
import TestAssignPage from './pages/TestAssignPage';

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

function App() {
  const { checkAuth, isAuthenticated } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />
        } />
        <Route path="/signup" element={
          isAuthenticated ? <Navigate to="/dashboard" replace /> : <Signup />
        } />
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/boards/:id" element={
          <ProtectedRoute>
            <BoardView />
          </ProtectedRoute>
        } />
        <Route path="/csv" element={
          <ProtectedRoute>
            <CSVAnalyzer />
          </ProtectedRoute>
        } />
        <Route path="/tests" element={
          <ProtectedRoute>
            <TestListPage />
          </ProtectedRoute>
        } />
        <Route path="/tests/create" element={
          <ProtectedRoute>
            <TestCreatePage />
          </ProtectedRoute>
        } />
        <Route path="/tests/:testId/edit" element={
          <ProtectedRoute>
            <TestEditPage />
          </ProtectedRoute>
        } />
        <Route path="/tests/:testId/assign" element={
          <ProtectedRoute>
            <TestAssignPage />
          </ProtectedRoute>
        } />
        <Route path="/tests/:testId/take" element={
          <ProtectedRoute>
            <TestTakingPage />
          </ProtectedRoute>
        } />
        <Route path="/tests/:testId/results/:attemptId" element={
          <ProtectedRoute>
            <TestResultsPage />
          </ProtectedRoute>
        } />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
