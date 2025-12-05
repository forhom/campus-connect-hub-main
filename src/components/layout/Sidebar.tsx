import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard,
  Calendar,
  CalendarDays,
  Bell,
  FileText,
  Search,
  Settings,
  Users,
  BarChart3,
  LogOut,
  PlusCircle,
  GraduationCap,
  Sparkles,
  QrCode,
  Award,
  FormInput,
  Activity,
  AlertCircle,
} from 'lucide-react';

const navigation = {
  student: [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'For You', href: '/feed', icon: Sparkles },
    { name: 'Events', href: '/events', icon: Calendar },
    { name: 'QR Check-in', href: '/qr-checkin', icon: QrCode },
    { name: 'Transcript', href: '/transcript', icon: Award },
    { name: 'Calendar', href: '/calendar', icon: CalendarDays },
    { name: 'Notifications', href: '/notifications', icon: Bell },
    { name: 'Files', href: '/files', icon: FileText },
    { name: 'Search', href: '/search', icon: Search },
  ],
  organizer: [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'My Events', href: '/events', icon: Calendar },
    { name: 'Create Event', href: '/events/create', icon: PlusCircle },
    { name: 'Form Builder', href: '/form-builder', icon: FormInput },
    { name: 'Check-in Dashboard', href: '/checkin-dashboard', icon: Activity },
    { name: 'Calendar', href: '/calendar', icon: CalendarDays },
    { name: 'Attendees', href: '/attendees', icon: Users },
    { name: 'Files', href: '/files', icon: FileText },
    { name: 'Notifications', href: '/notifications', icon: Bell },
  ],
  admin: [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'All Events', href: '/events', icon: Calendar },
    { name: 'Users', href: '/admin/users', icon: Users },
    { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    { name: 'System Health', href: '/admin/system-health', icon: AlertCircle },
    { name: 'Calendar', href: '/calendar', icon: CalendarDays },
    { name: 'Files', href: '/files', icon: FileText },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
  ],
};

export const Sidebar = () => {
  const location = useLocation();
  const { user, profile, role, logout } = useAuth();
  const userRole = role || 'student';
  const navItems = navigation[userRole];

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-sidebar-border bg-sidebar">
      <div className="flex h-full flex-col">
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-semibold text-sidebar-foreground">Campus Hub</h1>
            <p className="text-xs text-muted-foreground capitalize">{userRole} Portal</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-4 scrollbar-thin">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link key={item.name} to={item.href}>
                <motion.div
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className={cn(
                    'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-foreground'
                  )}
                >
                  <item.icon
                    className={cn(
                      'h-5 w-5 transition-colors',
                      isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-sidebar-foreground'
                    )}
                  />
                  {item.name}
                  {isActive && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute left-0 h-8 w-1 rounded-r-full bg-primary"
                    />
                  )}
                </motion.div>
              </Link>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="border-t border-sidebar-border p-4">
          <div className="mb-3 flex items-center gap-3 rounded-lg bg-sidebar-accent/50 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground">
              {profile?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 truncate">
              <p className="truncate text-sm font-medium text-sidebar-foreground">
                {profile?.name || 'Guest User'}
              </p>
              <p className="truncate text-xs text-muted-foreground">{profile?.email || user?.email}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 text-muted-foreground hover:text-destructive"
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>
    </aside>
  );
};
