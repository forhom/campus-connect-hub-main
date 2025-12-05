import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import {
  Calendar,
  MapPin,
  Users,
  Clock,
  ArrowLeft,
  Share2,
  Heart,
  Bookmark,
  GraduationCap,
  Trophy,
  Theater,
  Wrench,
  Mic,
  PartyPopper,
  Briefcase,
  Pin,
} from 'lucide-react';
import { mockEvents, categoryColors } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { EventCategory } from '@/types';

const categoryIcons: Record<EventCategory, React.ComponentType<{ className?: string }>> = {
  academic: GraduationCap,
  sports: Trophy,
  cultural: Theater,
  workshop: Wrench,
  seminar: Mic,
  social: PartyPopper,
  career: Briefcase,
  other: Pin,
};

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const event = mockEvents.find((e) => e.id === id);

  if (!event) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <h2 className="text-2xl font-bold">Event Not Found</h2>
        <p className="mt-2 text-muted-foreground">The event you're looking for doesn't exist.</p>
        <Button className="mt-4" onClick={() => navigate('/events')}>
          Back to Events
        </Button>
      </div>
    );
  }

  const CategoryIcon = categoryIcons[event.category];
  const spotsLeft = (event.maxAttendees || 100) - event.attendees.length;

  const handleRegister = () => {
    toast.success('Successfully registered for the event!');
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => navigate('/events')} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </Button>

      {/* Hero Image */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative h-64 overflow-hidden rounded-2xl bg-gradient-to-br from-primary/20 to-primary/5 sm:h-80"
      >
        {event.image ? (
          <img
            src={event.image}
            alt={event.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <CategoryIcon className="h-24 w-24 text-primary/30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4">
          <Badge className={categoryColors[event.category]}>
            {event.category}
          </Badge>
        </div>
      </motion.div>

      {/* Content */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-6 lg:col-span-2"
        >
          <div>
            <h1 className="text-3xl font-bold">{event.title}</h1>
            <p className="mt-2 text-lg text-muted-foreground">
              Organized by {event.organizer.name}
            </p>
          </div>

          <div className="prose prose-sm max-w-none text-muted-foreground">
            <p>{event.description}</p>
          </div>

          {/* Event Details */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-muted">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Date</p>
                <p className="font-medium">
                  {format(new Date(event.date), 'EEEE, MMMM d, yyyy')}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-muted">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Time</p>
                <p className="font-medium">{format(new Date(event.date), 'h:mm a')}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-muted">
                <MapPin className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Location</p>
                <p className="font-medium">{event.location}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-muted">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Attendees</p>
                <p className="font-medium">
                  {event.attendees.length}/{event.maxAttendees || 100} registered
                </p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="space-y-4"
        >
          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="mb-4">
              <p className="text-sm text-muted-foreground">Registration</p>
              <p className="text-2xl font-bold">
                {spotsLeft} spots left
              </p>
            </div>

            <div className="mb-4 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full bg-primary transition-all"
                style={{
                  width: `${(event.attendees.length / (event.maxAttendees || 100)) * 100}%`,
                }}
              />
            </div>

            <Button className="w-full" size="lg" onClick={handleRegister}>
              Register Now
            </Button>

            <div className="mt-4 flex gap-2">
              <Button variant="outline" className="flex-1" onClick={handleShare}>
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
              <Button variant="outline" size="icon">
                <Heart className="h-4 w-4" />
              </Button>
              <Button variant="outline" size="icon">
                <Bookmark className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Status Badge */}
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="mb-3 font-semibold">Event Status</h3>
            <Badge variant="secondary" className="capitalize">
              {event.status}
            </Badge>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default EventDetail;
