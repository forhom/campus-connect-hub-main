import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  Calendar,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  BarChart3,
  PieChart,
  Loader2,
} from 'lucide-react';
import { StatsCard } from '@/components/dashboard/StatsCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';

interface PendingEvent {
  id: string;
  title: string;
  organizer_name: string;
  date: string;
  status: string;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [pendingEvents, setPendingEvents] = useState<PendingEvent[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalEvents: 0,
    pendingCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch users count
        const { count: usersCount } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true });

        // Fetch all events
        const { data: eventsData, count: eventsCount } = await supabase
          .from('events')
          .select('*', { count: 'exact' });

        // Get upcoming events (which are pending for approval in this context)
        const upcomingEvents = eventsData?.filter(e => e.status === 'upcoming') || [];

        // Fetch organizer names for pending events
        const organizerIds = [...new Set(upcomingEvents.map(e => e.organizer_id))];
        let organizerMap: Record<string, string> = {};
        
        if (organizerIds.length > 0) {
          const { data: profiles } = await supabase
            .from('profiles')
            .select('user_id, name')
            .in('user_id', organizerIds);
          
          profiles?.forEach(p => {
            organizerMap[p.user_id] = p.name;
          });
        }

        setPendingEvents(
          upcomingEvents.map(e => ({
            id: e.id,
            title: e.title,
            organizer_name: organizerMap[e.organizer_id] || 'Unknown',
            date: e.date,
            status: e.status,
          }))
        );

        setStats({
          totalUsers: usersCount || 0,
          totalEvents: eventsCount || 0,
          pendingCount: upcomingEvents.length,
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();

    // Subscribe to real-time changes
    const channel = supabase
      .channel('admin-dashboard')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'events' },
        () => {
          fetchDashboardData();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'profiles' },
        () => {
          fetchDashboardData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleApprove = async (id: string) => {
    setProcessingId(id);
    try {
      const { error } = await supabase
        .from('events')
        .update({ status: 'ongoing' })
        .eq('id', id);

      if (error) throw error;

      setPendingEvents(prev => prev.filter(e => e.id !== id));
      setStats(prev => ({ ...prev, pendingCount: prev.pendingCount - 1 }));
      toast.success('Event approved successfully!');
    } catch (error) {
      console.error('Error approving event:', error);
      toast.error('Failed to approve event');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: string) => {
    setProcessingId(id);
    try {
      const { error } = await supabase
        .from('events')
        .update({ status: 'cancelled' })
        .eq('id', id);

      if (error) throw error;

      setPendingEvents(prev => prev.filter(e => e.id !== id));
      setStats(prev => ({ ...prev, pendingCount: prev.pendingCount - 1 }));
      toast.success('Event rejected.');
    } catch (error) {
      console.error('Error rejecting event:', error);
      toast.error('Failed to reject event');
    } finally {
      setProcessingId(null);
    }
  };

  const statsCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers.toString(),
      subtitle: 'Registered users',
      icon: Users,
      trend: { value: 12, isPositive: true },
      variant: 'primary' as const,
    },
    {
      title: 'Total Events',
      value: stats.totalEvents.toString(),
      subtitle: 'Platform wide',
      icon: Calendar,
    },
    {
      title: 'Engagement Rate',
      value: '78%',
      subtitle: 'Monthly average',
      icon: TrendingUp,
      variant: 'success' as const,
    },
    {
      title: 'Pending Events',
      value: stats.pendingCount.toString(),
      subtitle: 'Requires review',
      icon: AlertCircle,
      variant: 'secondary' as const,
    },
  ];

  if (isLoading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Monitor and manage campus activities
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat, index) => (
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

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pending Events */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl border border-border bg-card p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Pending Events</h2>
            <Badge variant="secondary">{pendingEvents.length} pending</Badge>
          </div>
          <div className="space-y-3">
            {pendingEvents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CheckCircle className="h-12 w-12 text-success/50" />
                <p className="mt-2 text-sm text-muted-foreground">
                  No pending events to review
                </p>
              </div>
            ) : (
              pendingEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between rounded-lg border border-border bg-background p-4"
                >
                  <div>
                    <h3 className="font-medium">{event.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      by {event.organizer_name} • {format(new Date(event.date), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleReject(event.id)}
                      disabled={processingId === event.id}
                    >
                      {processingId === event.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <XCircle className="mr-1 h-4 w-4" />
                          Reject
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleApprove(event.id)}
                      disabled={processingId === event.id}
                    >
                      {processingId === event.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <CheckCircle className="mr-1 h-4 w-4" />
                          Approve
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* All Events Summary */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl border border-border bg-card p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Quick Stats</h2>
            <Button variant="ghost" size="sm" onClick={() => navigate('/events')}>
              View all events
            </Button>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between rounded-lg border border-border bg-background p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/10">
                  <CheckCircle className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="font-medium">Active Events</p>
                  <p className="text-sm text-muted-foreground">Currently ongoing</p>
                </div>
              </div>
              <span className="text-2xl font-bold">{stats.totalEvents - stats.pendingCount}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border bg-background p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Total Users</p>
                  <p className="text-sm text-muted-foreground">Registered accounts</p>
                </div>
              </div>
              <span className="text-2xl font-bold">{stats.totalUsers}</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Button
          variant="outline"
          className="h-auto flex-col gap-2 p-6"
          onClick={() => navigate('/admin/users')}
        >
          <Users className="h-6 w-6" />
          <span>Manage Users</span>
        </Button>
        <Button
          variant="outline"
          className="h-auto flex-col gap-2 p-6"
          onClick={() => navigate('/events')}
        >
          <Calendar className="h-6 w-6" />
          <span>View Events</span>
        </Button>
        <Button
          variant="outline"
          className="h-auto flex-col gap-2 p-6"
          onClick={() => navigate('/admin/analytics')}
        >
          <BarChart3 className="h-6 w-6" />
          <span>Analytics</span>
        </Button>
        <Button
          variant="outline"
          className="h-auto flex-col gap-2 p-6"
          onClick={() => navigate('/admin/settings')}
        >
          <PieChart className="h-6 w-6" />
          <span>Settings</span>
        </Button>
      </motion.div>
    </div>
  );
};

export default AdminDashboard;
