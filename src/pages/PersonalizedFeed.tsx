import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Info } from 'lucide-react';
import { mockEvents } from '@/data/mockData';
import { EventCard } from '@/components/events/EventCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Skeleton } from '@/components/ui/skeleton';

const PersonalizedFeed = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);

  const recommendationReasons = [
    'Based on your Robotics Club attendance',
    'Popular in Computer Science department',
    'Similar to events you attended',
    'Recommended by your connections',
    'Trending in your department',
  ];

  useEffect(() => {
    // Simulate API call
    const loadEvents = async () => {
      setIsLoading(true);
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      const newEvents = mockEvents
        .slice(0, page * 6)
        .map((event, index) => ({
          ...event,
          recommendation: recommendationReasons[index % recommendationReasons.length],
        }));
      
      setEvents(newEvents);
      setIsLoading(false);
    };

    loadEvents();
  }, [page]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    if (scrollHeight - scrollTop <= clientHeight * 1.5) {
      setPage((prev) => prev + 1);
    }
  };

  return (
    <div className="space-y-6" onScroll={handleScroll}>
      {/* Header */}
      <div className="flex items-center gap-3">
        <Sparkles className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-2xl font-bold">For You</h1>
          <p className="text-muted-foreground">
            Personalized event recommendations based on your interests
          </p>
        </div>
      </div>

      {/* Feed */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event, index) => (
          <motion.div
            key={`${event.id}-${index}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <div className="relative">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Badge
                      variant="secondary"
                      className="absolute -top-2 right-2 z-10 cursor-help"
                    >
                      <Sparkles className="mr-1 h-3 w-3" />
                      Recommended
                    </Badge>
                  </TooltipTrigger>
                  <TooltipContent>
                    <div className="flex items-start gap-2">
                      <Info className="h-4 w-4 text-primary" />
                      <p className="text-sm">{event.recommendation}</p>
                    </div>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <EventCard
                event={event}
                onClick={() => navigate(`/events/${event.id}`)}
              />
            </div>
          </motion.div>
        ))}

        {/* Loading Skeletons */}
        {isLoading &&
          Array.from({ length: 3 }).map((_, i) => (
            <div key={`skeleton-${i}`} className="space-y-3">
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
      </div>

      {/* Load More */}
      {!isLoading && events.length >= page * 6 && (
        <div className="flex justify-center py-4">
          <Button variant="outline" onClick={() => setPage((prev) => prev + 1)}>
            Load More
          </Button>
        </div>
      )}
    </div>
  );
};

export default PersonalizedFeed;
