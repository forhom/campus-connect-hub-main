import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Calendar, Search, FileText, Users, PlusCircle, BarChart3 } from 'lucide-react';

const studentActions = [
  { icon: Calendar, label: 'Browse Events', href: '/events', color: 'bg-primary' },
  { icon: Search, label: 'Search', href: '/search', color: 'bg-info' },
  { icon: FileText, label: 'My Files', href: '/files', color: 'bg-success' },
];

const organizerActions = [
  { icon: PlusCircle, label: 'Create Event', href: '/events/create', color: 'bg-primary' },
  { icon: Calendar, label: 'My Events', href: '/events', color: 'bg-secondary' },
  { icon: Users, label: 'Attendees', href: '/attendees', color: 'bg-success' },
];

const adminActions = [
  { icon: BarChart3, label: 'Analytics', href: '/admin/analytics', color: 'bg-primary' },
  { icon: Users, label: 'Manage Users', href: '/admin/users', color: 'bg-secondary' },
  { icon: Calendar, label: 'All Events', href: '/events', color: 'bg-success' },
];

export const QuickActions = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const actions = user?.role === 'admin' 
    ? adminActions 
    : user?.role === 'organizer' 
      ? organizerActions 
      : studentActions;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Quick Actions</h2>
      <div className="grid grid-cols-3 gap-4">
        {actions.map((action, index) => (
          <motion.button
            key={action.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -4, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate(action.href)}
            className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:shadow-lg"
          >
            <div className={`flex h-14 w-14 items-center justify-center rounded-xl ${action.color} text-white`}>
              <action.icon className="h-7 w-7" />
            </div>
            <span className="text-sm font-medium text-card-foreground">{action.label}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};
