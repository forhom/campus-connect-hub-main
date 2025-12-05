import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/AuthContext';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { QuickActions } from '@/components/dashboard/QuickActions';
import { UpcomingEvents } from '@/components/dashboard/UpcomingEvents';
import { mockEvents, mockNotifications, mockFiles } from '@/data/mockData';
import { Calendar, Bell, FileText, Users, TrendingUp, Clock } from 'lucide-react';

const Dashboard = () => {
  const { profile, role } = useAuth();

  const stats = {
    student: [
      {
        title: 'Registered Events',
        value: 3,
        subtitle: 'This semester',
        icon: Calendar,
        trend: { value: 12, isPositive: true },
        variant: 'primary' as const,
      },
      {
        title: 'Unread Notifications',
        value: mockNotifications.filter((n) => !n.read).length,
        subtitle: 'New updates',
        icon: Bell,
      },
      {
        title: 'Downloaded Files',
        value: 12,
        subtitle: 'This month',
        icon: FileText,
      },
      {
        title: 'Hours This Week',
        value: 8,
        subtitle: 'Activity hours',
        icon: Clock,
        trend: { value: 20, isPositive: true },
      },
    ],
    organizer: [
      {
        title: 'My Events',
        value: mockEvents.length,
        subtitle: 'Total created',
        icon: Calendar,
        variant: 'primary' as const,
      },
      {
        title: 'Total Attendees',
        value: 847,
        subtitle: 'Across all events',
        icon: Users,
        trend: { value: 23, isPositive: true },
      },
      {
        title: 'This Month',
        value: 4,
        subtitle: 'Upcoming events',
        icon: TrendingUp,
        variant: 'secondary' as const,
      },
      {
        title: 'Files Uploaded',
        value: mockFiles.length,
        subtitle: 'Event materials',
        icon: FileText,
      },
    ],
    admin: [
      {
        title: 'Total Events',
        value: mockEvents.length,
        subtitle: 'Platform wide',
        icon: Calendar,
        variant: 'primary' as const,
      },
      {
        title: 'Active Users',
        value: '2,847',
        subtitle: 'This semester',
        icon: Users,
        trend: { value: 15, isPositive: true },
      },
      {
        title: 'Engagement Rate',
        value: '78%',
        subtitle: 'Monthly average',
        icon: TrendingUp,
        variant: 'success' as const,
      },
      {
        title: 'Pending Approvals',
        value: 5,
        subtitle: 'Requires action',
        icon: Bell,
      },
    ],
  };

  const currentStats = stats[role || 'student'];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary to-secondary p-8 text-primary-foreground"
      >
        {/* Background decoration */}
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10" />
        <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-white/5" />

        <div className="relative">
          <p className="text-sm font-medium text-white/80">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
          <h1 className="mt-2 text-3xl font-bold">
            Welcome back, {profile?.name?.split(' ')[0] || 'User'}! 👋
          </h1>
          <p className="mt-2 max-w-xl text-white/80">
            {role === 'student' &&
              "Discover exciting campus events, connect with your community, and make the most of your university experience."}
            {role === 'organizer' &&
              "Manage your events, track attendance, and engage with your audience. Let's create memorable experiences."}
            {role === 'admin' &&
              "Monitor platform activity, manage users, and ensure smooth operations across all campus events."}
          </p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {currentStats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <StatsCard {...stat} />
          </motion.div>
        ))}
      </div>

      {/* Quick Actions & Upcoming Events */}
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <QuickActions />
        </div>
        <div className="lg:col-span-2">
          <UpcomingEvents />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
