import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { ThemeProvider } from '@/context/ThemeContext';
import DashboardLayout from '@/layouts/DashboardLayout';
import DashboardPage from '@/pages/DashboardPage';
import NotesPage from '@/pages/NotesPage';
import QuizPage from '@/pages/QuizPage';
import PlannerPage from '@/pages/PlannerPage';
import CareerPage from '@/pages/CareerPage';
import HistoryPage from '@/pages/HistoryPage';
import SettingsPage from '@/pages/SettingsPage';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/dashboard" element={<DashboardLayout><DashboardPage /></DashboardLayout>} />
      <Route path="/notes" element={<DashboardLayout><NotesPage /></DashboardLayout>} />
      <Route path="/quiz" element={<DashboardLayout><QuizPage /></DashboardLayout>} />
      <Route path="/planner" element={<DashboardLayout><PlannerPage /></DashboardLayout>} />
      <Route path="/career" element={<DashboardLayout><CareerPage /></DashboardLayout>} />
      <Route path="/history" element={<DashboardLayout><HistoryPage /></DashboardLayout>} />
      <Route path="/settings" element={<DashboardLayout><SettingsPage /></DashboardLayout>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <HashRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ThemeProvider>
    </HashRouter>
  );
}
