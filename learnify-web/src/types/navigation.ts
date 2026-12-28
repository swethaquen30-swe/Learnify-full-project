import {
  Bell,
  BookOpen,
  BrainCircuit,
  CalendarDays,
  ClipboardCheck,
  CreditCard,
  LayoutDashboard,
  Megaphone,
  MessageCircle,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';

export type UserRole = 'admin' | 'staff' | 'student';

export interface NavigationPage {
  label: string;
  path: string;
  icon: LucideIcon;
  description: string;
}

export const roleDetails: Record<
  UserRole,
  { label: string; title: string; description: string; accent: string }
> = {
  admin: {
    label: 'Administrator',
    title: 'School operations, in one view.',
    description: 'Manage people, communication, schedules, and school services.',
    accent: 'from-indigo-500 to-blue-600',
  },
  staff: {
    label: 'Staff',
    title: 'Your school day, organized.',
    description: 'Take attendance, share learning materials, and stay connected.',
    accent: 'from-emerald-500 to-teal-600',
  },
  student: {
    label: 'Student',
    title: 'Everything for your learning.',
    description: 'Find class information, materials, updates, and practice.',
    accent: 'from-violet-500 to-fuchsia-600',
  },
};

export const roleNavigation: Record<UserRole, NavigationPage[]> = {
  admin: [
    { label: 'Overview', path: '/admin/overview', icon: LayoutDashboard, description: 'School-wide summary and recent activity.' },
    { label: 'Users', path: '/admin/users', icon: Users, description: 'Student and staff accounts.' },
    { label: 'Announcements', path: '/admin/announcements', icon: Megaphone, description: 'School messages and scheduled announcements.' },
    { label: 'Events & holidays', path: '/admin/events', icon: CalendarDays, description: 'Upcoming events and holidays.' },
    { label: 'Fee management', path: '/admin/fees', icon: CreditCard, description: 'Fee records and payment status.' },
    { label: 'Profile', path: '/admin/profile', icon: UserRound, description: 'Administrator account details.' },
  ],
  staff: [
    { label: 'Overview', path: '/staff/overview', icon: LayoutDashboard, description: 'Your school-day summary.' },
    { label: 'Attendance', path: '/staff/attendance', icon: ClipboardCheck, description: 'Class roster and daily attendance.' },
    { label: 'Study materials', path: '/staff/materials', icon: BookOpen, description: 'Share and manage class resources.' },
    { label: 'Notifications', path: '/staff/notifications', icon: Bell, description: 'Announcements for staff.' },
    { label: 'Messages', path: '/staff/messages', icon: MessageCircle, description: 'Community messages with students.' },
    { label: 'Profile', path: '/staff/profile', icon: UserRound, description: 'Staff account details.' },
  ],
  student: [
    { label: 'Overview', path: '/student/overview', icon: LayoutDashboard, description: 'Your learning summary.' },
    { label: 'My Classes', path: '/student/subjects', icon: BookOpen, description: 'Your assigned class and subject information.' },
    { label: 'Study materials', path: '/student/materials', icon: BookOpen, description: 'Resources shared for your class.' },
    { label: 'AI Quiz', path: '/student/quiz', icon: BrainCircuit, description: 'Practice by subject and difficulty.' },
    { label: 'Announcements', path: '/student/announcements', icon: Megaphone, description: 'Updates from your school.' },
    { label: 'Notifications', path: '/student/notifications', icon: Bell, description: 'Your latest notifications.' },
    { label: 'Community', path: '/student/community', icon: MessageCircle, description: 'Messages with staff.' },
    { label: 'Profile', path: '/student/profile', icon: UserRound, description: 'Student account details.' },
  ],
};

export const dashboardStats: Record<
  UserRole,
  { label: string; icon: LucideIcon; tone: string }[]
> = {
  admin: [
    { label: 'Total students', icon: Users, tone: 'blue' },
    { label: 'Staff members', icon: UserRound, tone: 'green' },
    { label: 'Upcoming events', icon: CalendarDays, tone: 'amber' },
    { label: 'Attendance', icon: ClipboardCheck, tone: 'violet' },
  ],
  staff: [
    { label: 'Students', icon: Users, tone: 'blue' },
    { label: 'Attendance today', icon: ClipboardCheck, tone: 'green' },
    { label: 'Study materials', icon: BookOpen, tone: 'amber' },
    { label: 'Notifications', icon: Bell, tone: 'violet' },
  ],
  student: [
    { label: 'Attendance', icon: ClipboardCheck, tone: 'blue' },
    { label: 'My subjects', icon: BookOpen, tone: 'green' },
    { label: 'Study materials', icon: BookOpen, tone: 'amber' },
    { label: 'Latest quiz', icon: BrainCircuit, tone: 'violet' },
  ],
};
