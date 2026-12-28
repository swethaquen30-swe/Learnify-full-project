import AdminHomePage from './AdminHomePage';
import StaffOverviewPage from './StaffOverviewPage';
import StudentOverviewPage from './StudentOverviewPage';
import type { UserRole } from '../types/navigation';

export default function DashboardPage({ role }: { role: UserRole }) {
  if (role === 'admin') {
    return <AdminHomePage />;
  }
  return role === 'staff' ? <StaffOverviewPage /> : <StudentOverviewPage />;
}
