import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AppShell from './layouts/AppShell';
import { roleNavigation, type UserRole } from './types/navigation';
import { normalizeRole } from './types/auth';

const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const AdminUsersPage = lazy(() => import('./pages/AdminUsersPage'));
const AdminAnnouncementsPage = lazy(() => import('./pages/AdminAnnouncementsPage'));
const AdminEventsPage = lazy(() => import('./pages/AdminEventsPage'));
const AdminFeesPage = lazy(() => import('./pages/AdminFeesPage'));
const StaffAttendancePage = lazy(() => import('./pages/StaffAttendancePage'));
const StaffMaterialsPage = lazy(() => import('./pages/StaffMaterialsPage'));
const StaffNotificationsPage = lazy(() => import('./pages/StaffNotificationsPage'));
const StudentMaterialsPage = lazy(() => import('./pages/StudentMaterialsPage'));
const StudentNotificationsPage = lazy(() => import('./pages/StudentNotificationsPage'));
const StaffProfilePage = lazy(() => import('./pages/StaffProfilePage'));
const CommunityChatPage = lazy(() => import('./pages/CommunityChatPage'));
const StudentAnnouncementsPage = lazy(() => import('./pages/StudentAnnouncementsPage'));
const StudentClassesPage = lazy(() => import('./pages/StudentClassesPage'));
const StudentAiQuizPage = lazy(() => import('./pages/StudentAiQuizPage'));
const AdminProfilePage = lazy(() => import('./pages/AdminProfilePage'));
const StudentProfilePage = lazy(() => import('./pages/StudentProfilePage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const ModulePage = lazy(() => import('./pages/ModulePage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));

function RouteLoading() {
  return (
    <div className="flex min-h-[200px] items-center justify-center text-sm text-slate-500" role="status">
      Loading…
    </div>
  );
}

function RoleWorkspace({ role }: { role: UserRole }) {
  const { page = 'overview' } = useParams();
  const pageInfo = roleNavigation[role].find((item) => item.path === `/${role}/${page}`);

  if (!pageInfo) {
    return <Navigate to={`/${role}/overview`} replace />;
  }

  return (
    <AppShell role={role} activePath={pageInfo.path}>
      {page === 'overview' ? (
        <DashboardPage role={role} />
      ) : role === 'admin' && page === 'users' ? (
        <AdminUsersPage />
      ) : role === 'admin' && page === 'announcements' ? (
        <AdminAnnouncementsPage />
      ) : role === 'admin' && page === 'events' ? (
        <AdminEventsPage />
      ) : role === 'admin' && page === 'fees' ? (
        <AdminFeesPage />
      ) : role === 'admin' && page === 'profile' ? (
        <AdminProfilePage />
      ) : role === 'staff' && page === 'attendance' ? (
        <StaffAttendancePage />
      ) : role === 'staff' && page === 'materials' ? (
        <StaffMaterialsPage />
      ) : role === 'staff' && page === 'notifications' ? (
        <StaffNotificationsPage />
      ) : role === 'staff' && page === 'messages' ? (
        <CommunityChatPage />
      ) : role === 'staff' && page === 'profile' ? (
        <StaffProfilePage />
      ) : role === 'student' && page === 'materials' ? (
        <StudentMaterialsPage />
      ) : role === 'student' && page === 'notifications' ? (
        <StudentNotificationsPage />
      ) : role === 'student' && page === 'announcements' ? (
        <StudentAnnouncementsPage />
      ) : role === 'student' && page === 'subjects' ? (
        <StudentClassesPage />
      ) : role === 'student' && page === 'quiz' ? (
        <StudentAiQuizPage />
      ) : role === 'student' && page === 'community' ? (
        <CommunityChatPage />
      ) : role === 'student' && page === 'profile' ? (
        <StudentProfilePage />
      ) : (
        <ModulePage role={role} page={pageInfo} />
      )}
    </AppShell>
  );
}

function HomeRedirect() {
  const { session } = useAuth();
  return <Navigate to={session ? `/${session.role}/overview` : '/login'} replace />;
}

function LoginRoute() {
  const { session } = useAuth();
  const location = useLocation();
  if (!session) {
    return <LoginPage />;
  }
  const from = (location.state as { from?: unknown } | null)?.from;
  const safeDestination =
    typeof from === 'string' &&
      from.startsWith(`/${session.role}/`) &&
      !from.includes('//') &&
      !from.includes('..')
      ? from
      : `/${session.role}/overview`;
  return <Navigate to={safeDestination} replace />;
}

function WorkspaceRoute() {
  const { role: routeRole } = useParams();
  const role = normalizeRole(routeRole);

  if (!role) {
    return <Navigate to="/" replace />;
  }

  return (
    <ProtectedRoute role={role}>
      <RoleWorkspace role={role} />
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<RouteLoading />}>
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<LoginRoute />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/:role/:page" element={<WorkspaceRoute />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
