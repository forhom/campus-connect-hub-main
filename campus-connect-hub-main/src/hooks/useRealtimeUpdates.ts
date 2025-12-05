import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

// Event type from database
interface DatabaseEvent {
  id: string;
  title: string;
  description: string | null;
  category: 'academic' | 'sports' | 'cultural' | 'workshop' | 'seminar' | 'social' | 'career' | 'other';
  date: string;
  end_date: string | null;
  location: string;
  image_url: string | null;
  max_attendees: number | null;
  organizer_id: string;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  created_at: string;
  updated_at: string;
}

// Extended event type for UI
export interface RealtimeEvent {
  id: string;
  title: string;
  description: string;
  category: 'academic' | 'sports' | 'cultural' | 'workshop' | 'seminar' | 'social' | 'career' | 'other';
  date: Date;
  endDate?: Date;
  location: string;
  imageUrl?: string;
  maxAttendees?: number;
  organizerId: string;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  currentAttendees: number;
  isRegistered?: boolean;
}

// Transform database event to UI event
const transformEvent = (dbEvent: DatabaseEvent, attendeeCount: number, isRegistered: boolean): RealtimeEvent => ({
  id: dbEvent.id,
  title: dbEvent.title,
  description: dbEvent.description || '',
  category: dbEvent.category,
  date: new Date(dbEvent.date),
  endDate: dbEvent.end_date ? new Date(dbEvent.end_date) : undefined,
  location: dbEvent.location,
  imageUrl: dbEvent.image_url || undefined,
  maxAttendees: dbEvent.max_attendees || undefined,
  organizerId: dbEvent.organizer_id,
  status: dbEvent.status,
  currentAttendees: attendeeCount,
  isRegistered,
});

export function useRealtimeEvents() {
  const { user } = useAuth();
  const [events, setEvents] = useState<RealtimeEvent[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [isConnected, setIsConnected] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch events from database
  const fetchEvents = useCallback(async () => {
    try {
      // Fetch all events
      const { data: eventsData, error: eventsError } = await supabase
        .from('events')
        .select('*')
        .order('date', { ascending: true });

      if (eventsError) throw eventsError;

      if (!eventsData) {
        setEvents([]);
        return;
      }

      // Fetch attendee counts for all events
      const eventIds = eventsData.map(e => e.id);
      const { data: attendeesData, error: attendeesError } = await supabase
        .from('event_attendees')
        .select('event_id, user_id')
        .in('event_id', eventIds);

      if (attendeesError) throw attendeesError;

      // Count attendees per event and check registration
      const attendeeCounts: Record<string, number> = {};
      const userRegistrations: Record<string, boolean> = {};
      
      (attendeesData || []).forEach(a => {
        attendeeCounts[a.event_id] = (attendeeCounts[a.event_id] || 0) + 1;
        if (user?.id && a.user_id === user.id) {
          userRegistrations[a.event_id] = true;
        }
      });

      const transformedEvents = eventsData.map(e => 
        transformEvent(e, attendeeCounts[e.id] || 0, userRegistrations[e.id] || false)
      );

      setEvents(transformedEvents);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error fetching events:', error);
      toast.error('Failed to load events');
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  // Initial fetch and real-time subscription
  useEffect(() => {
    fetchEvents();

    // Subscribe to events changes
    const eventsChannel = supabase
      .channel('events-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'events' },
        () => {
          console.log('Events changed, refetching...');
          fetchEvents();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'event_attendees' },
        () => {
          console.log('Attendees changed, refetching...');
          fetchEvents();
        }
      )
      .subscribe((status) => {
        setIsConnected(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(eventsChannel);
    };
  }, [fetchEvents]);

  const registerForEvent = useCallback(async (eventId: string) => {
    if (!user?.id) {
      toast.error('Please login to register for events');
      return;
    }

    try {
      const { error } = await supabase
        .from('event_attendees')
        .insert({
          event_id: eventId,
          user_id: user.id,
        });

      if (error) {
        if (error.code === '23505') {
          toast.error('You are already registered for this event');
        } else {
          throw error;
        }
        return;
      }

      toast.success('Successfully registered for event!');
      fetchEvents();
    } catch (error) {
      console.error('Error registering for event:', error);
      toast.error('Failed to register for event');
    }
  }, [user?.id, fetchEvents]);

  const unregisterFromEvent = useCallback(async (eventId: string) => {
    if (!user?.id) return;

    try {
      const { error } = await supabase
        .from('event_attendees')
        .delete()
        .eq('event_id', eventId)
        .eq('user_id', user.id);

      if (error) throw error;

      toast.success('Successfully unregistered from event');
      fetchEvents();
    } catch (error) {
      console.error('Error unregistering from event:', error);
      toast.error('Failed to unregister from event');
    }
  }, [user?.id, fetchEvents]);

  return {
    events,
    lastUpdate,
    isConnected,
    isLoading,
    registerForEvent,
    unregisterFromEvent,
    refetch: fetchEvents,
  };
}

// Notification type from database
interface DatabaseNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  link: string | null;
  created_at: string;
}

export interface RealtimeNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  link?: string;
  createdAt: Date;
}

const transformNotification = (n: DatabaseNotification): RealtimeNotification => ({
  id: n.id,
  title: n.title,
  message: n.message,
  type: (n.type as 'info' | 'success' | 'warning' | 'error') || 'info',
  read: n.read,
  link: n.link || undefined,
  createdAt: new Date(n.created_at),
});

export function useRealtimeNotifications() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<RealtimeNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = useCallback(async () => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const transformed = (data || []).map(transformNotification);
      setNotifications(transformed);
      setUnreadCount(transformed.filter(n => !n.read).length);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;

    fetchNotifications();

    const channel = supabase
      .channel('notifications-changes')
      .on(
        'postgres_changes',
        { 
          event: '*', 
          schema: 'public', 
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        },
        () => {
          fetchNotifications();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, fetchNotifications]);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    if (!user?.id) return;

    try {
      const { error } = await supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', user.id);

      if (error) throw error;

      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    }
  }, [user?.id]);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
  };
}

export function useOptimisticUpdate<T>(
  initialValue: T,
  onUpdate: (value: T) => Promise<void>
) {
  const [value, setValue] = useState(initialValue);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const update = useCallback(
    async (newValue: T) => {
      const previousValue = value;
      setValue(newValue);
      setIsUpdating(true);
      setError(null);

      try {
        await onUpdate(newValue);
      } catch (err) {
        setValue(previousValue);
        setError(err instanceof Error ? err : new Error('Update failed'));
      } finally {
        setIsUpdating(false);
      }
    },
    [value, onUpdate]
  );

  return { value, update, isUpdating, error };
}
