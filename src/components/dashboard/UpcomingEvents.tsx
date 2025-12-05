import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { ChevronRight, Calendar } from 'lucide-react';
import { mockEvents, categoryIcons, categoryColors } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export const UpcomingEvents = () => {
  const navigate = useNavigate();
  const upcomingEvents = mockEvents
    .filter((e) => e.status === 'upcoming')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Upcoming Events</h2>
        <Button variant="ghost" size="sm" onClick={() => navigate('/events')}>
          View all
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-3">
        {upcomingEvents.map((event, index) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ x: 4 }}
            onClick={() => navigate(`/events/${event.id}`)}
            className="group flex cursor-pointer items-center gap-4 rounded-xl border border-border bg-card p-4 transition-all duration-200 hover:border-primary/30 hover:shadow-md"
          >
            <div className="flex h-14 w-14 flex-shrink-0 flex-col items-center justify-center rounded-xl bg-primary-muted">
              <span className="text-xs font-semibold text-primary">
                {format(new Date(event.date), 'MMM')}
              </span>
              <span className="text-lg font-bold text-primary">
                {format(new Date(event.date), 'd')}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-lg">{categoryIcons[event.category]}</span>
                <h3 className="truncate font-medium text-card-foreground group-hover:text-primary transition-colors">
                  {event.title}
                </h3>
              </div>
              <div className="mt-1 flex items-center gap-3 text-sm text-muted-foreground">
                <span>{format(new Date(event.date), 'h:mm a')}</span>
                <span>•</span>
                <span className="truncate">{event.location}</span>
              </div>
            </div>

            <Badge className={cn('hidden sm:flex', categoryColors[event.category])}>
              {event.category}
            </Badge>

            <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
          </motion.div>
        ))}

        {upcomingEvents.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-12 text-center">
            <Calendar className="mb-3 h-12 w-12 text-muted-foreground/50" />
            <p className="font-medium text-muted-foreground">No upcoming events</p>
            <p className="text-sm text-muted-foreground">Check back later for new events</p>
          </div>
        )}
      </div>
    </div>
  );
};
