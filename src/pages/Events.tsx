import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Grid, List, PlusCircle, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { categoryColors } from '@/data/mockData';
import { EventCard } from '@/components/events/EventCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { EventCategory } from '@/types';
import { cn } from '@/lib/utils';
import { useRealtimeEvents } from '@/hooks/useRealtimeUpdates';
import { EventCardSkeleton } from '@/components/SkeletonLoaders';
import { EmptyState } from '@/components/EmptyState';
import { format } from 'date-fns';

const categories: EventCategory[] = [
  'academic',
  'sports',
  'cultural',
  'workshop',
  'seminar',
  'social',
  'career',
  'other',
];

const Events = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<EventCategory | 'all'>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  const { events, lastUpdate, isConnected, isLoading, registerForEvent } = useRealtimeEvents();

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || event.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Events</h1>
          <p className="text-muted-foreground">
            Discover and join exciting campus activities
          </p>
        </div>
        <div className="flex items-center gap-3">
          {/* Real-time Status Indicator */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className={cn(
              'flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium',
              isConnected
                ? 'bg-success/10 text-success'
                : 'bg-destructive/10 text-destructive'
            )}
          >
            {isConnected ? (
              <>
                <Wifi className="h-3 w-3" />
                <span>Live</span>
                <span className="h-2 w-2 animate-pulse rounded-full bg-success" />
              </>
            ) : (
              <>
                <WifiOff className="h-3 w-3" />
                <span>Offline</span>
              </>
            )}
          </motion.div>

          {(user?.role === 'organizer' || user?.role === 'admin') && (
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button onClick={() => navigate('/events/create')}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Create Event
              </Button>
            </motion.div>
          )}
        </div>
      </div>

      {/* Last Updated */}
      <motion.div
        key={lastUpdate.toISOString()}
        initial={{ opacity: 0.5 }}
        animate={{ opacity: 1 }}
        className="flex items-center gap-2 text-xs text-muted-foreground"
      >
        <RefreshCw className="h-3 w-3" />
        Last updated: {format(lastUpdate, 'h:mm:ss a')}
      </motion.div>

      {/* Search & Filters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search events..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 transition-shadow focus:shadow-lg focus:shadow-primary/5"
          />
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-border bg-card p-1">
            <motion.div whileTap={{ scale: 0.95 }}>
              <Button
                variant={viewMode === 'grid' ? 'default' : 'ghost'}
                size="icon-sm"
                onClick={() => setViewMode('grid')}
              >
                <Grid className="h-4 w-4" />
              </Button>
            </motion.div>
            <motion.div whileTap={{ scale: 0.95 }}>
              <Button
                variant={viewMode === 'list' ? 'default' : 'ghost'}
                size="icon-sm"
                onClick={() => setViewMode('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
          <Badge
            variant={selectedCategory === 'all' ? 'default' : 'outline'}
            className="cursor-pointer transition-all"
            onClick={() => setSelectedCategory('all')}
          >
            All Events
          </Badge>
        </motion.div>
        {categories.map((category) => (
          <motion.div key={category} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Badge
              variant={selectedCategory === category ? 'default' : 'outline'}
              className={cn(
                'cursor-pointer capitalize transition-all',
                selectedCategory === category && categoryColors[category]
              )}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Badge>
          </motion.div>
        ))}
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div
          className={cn(
            'grid gap-6',
            viewMode === 'grid'
              ? 'sm:grid-cols-2 lg:grid-cols-3'
              : 'grid-cols-1'
          )}
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <EventCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredEvents.length > 0 ? (
        <motion.div
          layout
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={cn(
            'grid gap-6',
            viewMode === 'grid'
              ? 'sm:grid-cols-2 lg:grid-cols-3'
              : 'grid-cols-1'
          )}
        >
          <AnimatePresence mode="popLayout">
            {filteredEvents.map((event, index) => (
              <motion.div
                key={event.id}
                layout
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.95 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
              >
                <EventCard
                  event={event}
                  variant={viewMode === 'list' ? 'compact' : 'default'}
                  onClick={() => navigate(`/events/${event.id}`)}
                  currentAttendees={event.currentAttendees}
                  onRegister={() => registerForEvent(event.id)}
                  isRegistered={event.isRegistered}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <EmptyState
          type="events"
          title="No events found"
          description="Try adjusting your search or filter criteria"
          actionLabel="Clear filters"
          onAction={() => {
            setSearchQuery('');
            setSelectedCategory('all');
          }}
        />
      )}
    </div>
  );
};

export default Events;
