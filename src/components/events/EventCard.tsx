import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { Calendar, MapPin, Users, Clock } from 'lucide-react';
import { categoryColors, categoryIcons } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { EventCategory } from '@/types';

// Flexible event interface that works with both mock and database events
interface EventCardEvent {
  id: string;
  title: string;
  description: string;
  date: Date;
  location: string;
  category: EventCategory;
  maxAttendees?: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  imageUrl?: string;
}

interface EventCardProps {
  event: EventCardEvent;
  onClick?: () => void;
  variant?: 'default' | 'compact';
  currentAttendees?: number;
  onRegister?: () => void;
  isRegistered?: boolean;
}

export const EventCard = ({ 
  event, 
  onClick, 
  variant = 'default',
  currentAttendees = 0,
  onRegister,
  isRegistered = false,
}: EventCardProps) => {
  const isCompact = variant === 'compact';

  const handleRegister = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRegister?.();
  };

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={cn(
        'group cursor-pointer overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5',
        isCompact ? 'p-4' : 'p-0'
      )}
    >
      {!isCompact && (
        <div className="relative h-40 overflow-hidden bg-gradient-to-br from-primary/20 to-secondary/20">
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.span 
              className="text-6xl"
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              {categoryIcons[event.category]}
            </motion.span>
          </div>
          <div className="absolute left-3 top-3">
            <Badge className={cn('text-xs', categoryColors[event.category])}>
              {event.category}
            </Badge>
          </div>
          <div className="absolute right-3 top-3">
            <Badge
              variant="secondary"
              className={cn(
                'text-xs',
                event.status === 'upcoming' && 'bg-success/10 text-success',
                event.status === 'ongoing' && 'bg-warning/10 text-warning',
                event.status === 'completed' && 'bg-muted text-muted-foreground',
                event.status === 'cancelled' && 'bg-destructive/10 text-destructive'
              )}
            >
              {event.status}
            </Badge>
          </div>
        </div>
      )}

      <div className={cn('space-y-3', !isCompact && 'p-5')}>
        {isCompact && (
          <div className="flex items-center gap-2">
            <span className="text-xl">{categoryIcons[event.category]}</span>
            <Badge className={cn('text-xs', categoryColors[event.category])}>
              {event.category}
            </Badge>
          </div>
        )}

        <div>
          <h3 className="line-clamp-1 text-lg font-semibold text-card-foreground group-hover:text-primary transition-colors">
            {event.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{event.description}</p>
        </div>

        <div className="space-y-2 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            <span>{format(new Date(event.date), 'EEEE, MMMM d, yyyy')}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <span>{format(new Date(event.date), 'h:mm a')}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
          {event.maxAttendees && (
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              <motion.span
                key={currentAttendees}
                initial={{ opacity: 0.5, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="font-medium"
              >
                {currentAttendees} / {event.maxAttendees} attendees
              </motion.span>
            </div>
          )}
        </div>

        {!isCompact && (
          <div className="flex gap-2 pt-2">
            <Button 
              className={cn(
                "flex-1 transition-all hover:shadow-md",
                isRegistered && "bg-success hover:bg-success/90"
              )}
              size="sm"
              onClick={handleRegister}
              disabled={event.status === 'cancelled' || event.status === 'completed'}
            >
              {isRegistered ? 'Registered ✓' : 'Register Now'}
            </Button>
            <Button variant="outline" size="sm" className="transition-all hover:bg-accent">
              Learn More
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
};
