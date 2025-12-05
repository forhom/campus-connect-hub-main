import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, TrendingUp, Clock, Upload, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { StatsCard } from '@/components/dashboard/StatsCard';

interface Attendee {
  id: string;
  name: string;
  email: string;
  checkedInAt: Date;
  seat?: string;
}

const CheckinDashboard = () => {
  const [attendees, setAttendees] = useState<Attendee[]>([
    { id: '1', name: 'John Doe', email: 'john@example.com', checkedInAt: new Date(), seat: 'A1' },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com', checkedInAt: new Date(), seat: 'A2' },
  ]);
  const [maxCapacity] = useState(100);
  const [waitlist, setWaitlist] = useState(5);
  const [liveCount, setLiveCount] = useState(attendees.length);

  // Simulate live updates
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7 && liveCount < maxCapacity) {
        const newAttendee: Attendee = {
          id: Date.now().toString(),
          name: `Attendee ${liveCount + 1}`,
          email: `attendee${liveCount + 1}@example.com`,
          checkedInAt: new Date(),
          seat: `${String.fromCharCode(65 + Math.floor(liveCount / 10))}${(liveCount % 10) + 1}`,
        };
        setAttendees(prev => [newAttendee, ...prev]);
        setLiveCount(prev => prev + 1);
        toast.success(`${newAttendee.name} checked in!`);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [liveCount, maxCapacity]);

  const occupancyRate = Math.round((liveCount / maxCapacity) * 100);

  const handleBulkCheckin = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.csv';
    input.onchange = (e: any) => {
      const file = e.target.files[0];
      if (file) {
        toast.success('Processing CSV file...');
        // Simulate CSV processing
        setTimeout(() => {
          const newAttendees: Attendee[] = Array.from({ length: 5 }, (_, i) => ({
            id: `bulk-${Date.now()}-${i}`,
            name: `Bulk Attendee ${i + 1}`,
            email: `bulk${i + 1}@example.com`,
            checkedInAt: new Date(),
            seat: `B${i + 1}`,
          }));
          setAttendees(prev => [...newAttendees, ...prev]);
          setLiveCount(prev => prev + newAttendees.length);
          toast.success(`${newAttendees.length} attendees checked in from CSV`);
        }, 1500);
      }
    };
    input.click();
  };

  const exportAttendees = () => {
    const csv = [
      ['Name', 'Email', 'Check-in Time', 'Seat'],
      ...attendees.map(a => [
        a.name,
        a.email,
        a.checkedInAt.toLocaleString(),
        a.seat || 'N/A',
      ]),
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'attendees.csv';
    a.click();
    toast.success('Attendee list exported');
  };

  const promoteFromWaitlist = () => {
    if (waitlist > 0 && liveCount < maxCapacity) {
      setWaitlist(prev => prev - 1);
      setLiveCount(prev => prev + 1);
      toast.success('Promoted from waitlist and notified!');
    }
  };

  const stats = [
    {
      title: 'Checked In',
      value: liveCount,
      subtitle: `of ${maxCapacity} capacity`,
      icon: Users,
      trend: { value: 12, isPositive: true },
      variant: 'primary' as const,
    },
    {
      title: 'Occupancy Rate',
      value: `${occupancyRate}%`,
      subtitle: 'Current capacity',
      icon: TrendingUp,
      variant: occupancyRate > 80 ? ('success' as const) : undefined,
    },
    {
      title: 'Waitlist',
      value: waitlist,
      subtitle: 'Pending promotion',
      icon: Clock,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Real-time Check-in Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor live attendance and manage check-ins
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleBulkCheckin}>
            <Upload className="mr-2 h-4 w-4" />
            Bulk Check-in
          </Button>
          <Button onClick={exportAttendees}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat, index) => (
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

      {/* Capacity Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-border bg-card p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Capacity Overview</h2>
          <Badge variant={occupancyRate > 80 ? 'default' : 'secondary'}>
            {occupancyRate}% Full
          </Badge>
        </div>
        <Progress value={occupancyRate} className="h-4" />
        <div className="mt-2 flex justify-between text-sm text-muted-foreground">
          <span>{liveCount} checked in</span>
          <span>{maxCapacity - liveCount} seats available</span>
        </div>
      </motion.div>

      {/* Seat Map & Attendees */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Seat Map */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl border border-border bg-card p-6"
        >
          <h2 className="mb-4 text-lg font-semibold">Seat Map</h2>
          <div className="grid grid-cols-10 gap-2">
            {Array.from({ length: 50 }).map((_, i) => {
              const isOccupied = i < liveCount;
              return (
                <motion.div
                  key={i}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: i * 0.01 }}
                  className={`aspect-square rounded-lg border-2 transition-all ${
                    isOccupied
                      ? 'border-primary bg-primary/20'
                      : 'border-border bg-muted'
                  }`}
                  title={isOccupied ? 'Occupied' : 'Available'}
                />
              );
            })}
          </div>
          <div className="mt-4 flex gap-4 text-sm">
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded border-2 border-primary bg-primary/20" />
              <span className="text-muted-foreground">Occupied</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 rounded border-2 border-border bg-muted" />
              <span className="text-muted-foreground">Available</span>
            </div>
          </div>
        </motion.div>

        {/* Recent Check-ins */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-2xl border border-border bg-card p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent Check-ins</h2>
            <Badge>{attendees.length} total</Badge>
          </div>
          <div className="max-h-96 space-y-2 overflow-auto">
            {attendees.map((attendee, index) => (
              <motion.div
                key={attendee.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between rounded-lg border border-border bg-background p-3"
              >
                <div>
                  <p className="font-medium">{attendee.name}</p>
                  <p className="text-xs text-muted-foreground">{attendee.email}</p>
                </div>
                <div className="text-right">
                  <Badge variant="outline">{attendee.seat}</Badge>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {attendee.checkedInAt.toLocaleTimeString()}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Waitlist Management */}
      {waitlist > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-warning bg-warning/10 p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Waitlist Active</h3>
              <p className="text-sm text-muted-foreground">
                {waitlist} people waiting for available seats
              </p>
            </div>
            <Button onClick={promoteFromWaitlist} disabled={liveCount >= maxCapacity}>
              Promote from Waitlist
            </Button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default CheckinDashboard;
