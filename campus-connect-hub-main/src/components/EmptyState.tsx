import { motion } from 'framer-motion';
import { 
  Calendar, FileText, Search, Users, Bell, Inbox, 
  FolderOpen, BarChart3, Settings, LucideIcon 
} from 'lucide-react';
import { Button } from '@/components/ui/button';

type EmptyStateType = 
  | 'events' 
  | 'files' 
  | 'search' 
  | 'users' 
  | 'notifications' 
  | 'inbox' 
  | 'analytics' 
  | 'settings'
  | 'generic';

interface EmptyStateProps {
  type?: EmptyStateType;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: LucideIcon;
}

const typeConfig: Record<EmptyStateType, { icon: LucideIcon; title: string; description: string }> = {
  events: {
    icon: Calendar,
    title: 'No events found',
    description: 'There are no events matching your criteria. Try adjusting your filters or create a new event.',
  },
  files: {
    icon: FolderOpen,
    title: 'No files yet',
    description: 'Upload your first file to get started. Drag and drop or click to browse.',
  },
  search: {
    icon: Search,
    title: 'No results found',
    description: 'Try different keywords or adjust your filters to find what you\'re looking for.',
  },
  users: {
    icon: Users,
    title: 'No users found',
    description: 'There are no users matching your search criteria.',
  },
  notifications: {
    icon: Bell,
    title: 'All caught up!',
    description: 'You have no new notifications. We\'ll let you know when something happens.',
  },
  inbox: {
    icon: Inbox,
    title: 'Your inbox is empty',
    description: 'Messages and updates will appear here.',
  },
  analytics: {
    icon: BarChart3,
    title: 'No data available',
    description: 'Analytics data will appear once there\'s activity to track.',
  },
  settings: {
    icon: Settings,
    title: 'Nothing to configure',
    description: 'All settings are up to date.',
  },
  generic: {
    icon: Inbox,
    title: 'Nothing here yet',
    description: 'Content will appear here once available.',
  },
};

export function EmptyState({
  type = 'generic',
  title,
  description,
  actionLabel,
  onAction,
  icon: CustomIcon,
}: EmptyStateProps) {
  const config = typeConfig[type];
  const Icon = CustomIcon || config.icon;
  const displayTitle = title || config.title;
  const displayDescription = description || config.description;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      {/* Animated Icon Container */}
      <motion.div
        initial={{ scale: 0.8 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="relative mb-6"
      >
        {/* Background circles */}
        <div className="absolute inset-0 -m-4">
          <motion.div
            animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="h-24 w-24 rounded-full bg-primary/10"
          />
        </div>
        <div className="absolute inset-0 -m-2">
          <motion.div
            animate={{ scale: [1, 1.15, 1], opacity: [0.2, 0.4, 0.2] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
            className="h-20 w-20 rounded-full bg-primary/15"
          />
        </div>
        
        {/* Icon */}
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
          <Icon className="h-8 w-8 text-muted-foreground" />
        </div>
      </motion.div>

      {/* Text Content */}
      <motion.h3
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-2 text-lg font-semibold text-foreground"
      >
        {displayTitle}
      </motion.h3>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="mb-6 max-w-sm text-sm text-muted-foreground"
      >
        {displayDescription}
      </motion.p>

      {/* Action Button */}
      {actionLabel && onAction && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Button onClick={onAction} className="gap-2">
            {actionLabel}
          </Button>
        </motion.div>
      )}
    </motion.div>
  );
}
