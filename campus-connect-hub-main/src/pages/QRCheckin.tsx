import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Camera, CheckCircle, Search, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import confetti from 'canvas-confetti';

const QRCheckin = () => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [manualSearch, setManualSearch] = useState('');
  const [checkedIn, setCheckedIn] = useState(false);
  const [achievements, setAchievements] = useState<string[]>([]);

  useEffect(() => {
    // Request camera permission
    const requestPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        stream.getTracks().forEach(track => track.stop());
        setHasPermission(true);
      } catch (err) {
        setHasPermission(false);
        toast.error('Camera access denied. Please use manual search.');
      }
    };
    requestPermission();
  }, []);

  const handleScan = () => {
    setIsScanning(true);
    
    // Simulate QR scan
    setTimeout(() => {
      handleSuccessfulCheckin();
    }, 2000);
  };

  const handleSuccessfulCheckin = () => {
    // Haptic feedback (if supported)
    if ('vibrate' in navigator) {
      navigator.vibrate(200);
    }

    // Confetti animation
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['hsl(var(--primary))', 'hsl(var(--success))', 'hsl(var(--warning))'],
    });

    setCheckedIn(true);
    setIsScanning(false);

    // Add achievement
    const newAchievement = 'Attended Tech Workshop 2024';
    setAchievements(prev => [...prev, newAchievement]);

    toast.success('Check-in successful!', {
      description: 'You earned a new achievement badge!',
    });
  };

  const handleManualSearch = () => {
    if (manualSearch.trim()) {
      handleSuccessfulCheckin();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">QR Check-in</h1>
        <p className="text-muted-foreground">
          Scan QR code or search manually to check in to events
        </p>
      </div>

      {/* Check-in Status */}
      {checkedIn && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-2xl border border-success bg-success/10 p-6 text-center"
        >
          <CheckCircle className="mx-auto h-16 w-16 text-success" />
          <h2 className="mt-4 text-xl font-bold">Successfully Checked In!</h2>
          <p className="mt-2 text-muted-foreground">
            You're all set for the event
          </p>
          
          {/* Achievement Badge */}
          {achievements.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6"
            >
              <Badge variant="default" className="py-2 px-4">
                <Sparkles className="mr-2 h-4 w-4" />
                {achievements[achievements.length - 1]}
              </Badge>
            </motion.div>
          )}

          {/* Share Button */}
          <div className="mt-6 flex gap-3 justify-center">
            <Button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: 'My Achievement',
                    text: `I just attended ${achievements[achievements.length - 1]}!`,
                  });
                } else {
                  toast.success('Achievement copied to clipboard!');
                }
              }}
            >
              Share Achievement
            </Button>
            <Button variant="outline" onClick={() => setCheckedIn(false)}>
              Check In Again
            </Button>
          </div>
        </motion.div>
      )}

      {/* QR Scanner */}
      {!checkedIn && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Camera Scanner */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl border border-border bg-card p-6"
          >
            <div className="mb-4 flex items-center gap-2">
              <Camera className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">Scan QR Code</h2>
            </div>

            {hasPermission === null && (
              <div className="flex h-64 items-center justify-center rounded-xl bg-muted">
                <p className="text-muted-foreground">Requesting camera access...</p>
              </div>
            )}

            {hasPermission === false && (
              <div className="flex h-64 flex-col items-center justify-center rounded-xl bg-muted">
                <Camera className="mb-2 h-12 w-12 text-muted-foreground" />
                <p className="text-muted-foreground">Camera access denied</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Please use manual search below
                </p>
              </div>
            )}

            {hasPermission === true && !isScanning && (
              <div className="space-y-4">
                <div className="flex h-64 items-center justify-center rounded-xl border-2 border-dashed border-border bg-muted">
                  <Camera className="h-16 w-16 text-muted-foreground" />
                </div>
                <Button onClick={handleScan} className="w-full">
                  Start Scanning
                </Button>
              </div>
            )}

            {isScanning && (
              <div className="space-y-4">
                <div className="relative flex h-64 items-center justify-center rounded-xl border-2 border-primary bg-primary/5">
                  <motion.div
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="h-32 w-32 rounded-xl border-4 border-primary"
                  />
                </div>
                <p className="text-center text-sm text-muted-foreground">
                  Scanning for QR code...
                </p>
              </div>
            )}
          </motion.div>

          {/* Manual Search */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="rounded-2xl border border-border bg-card p-6"
          >
            <div className="mb-4 flex items-center gap-2">
              <Search className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">Manual Search</h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Event Code or Name
                </label>
                <Input
                  placeholder="Enter event code..."
                  value={manualSearch}
                  onChange={(e) => setManualSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleManualSearch()}
                />
              </div>

              <Button onClick={handleManualSearch} className="w-full">
                Check In
              </Button>

              <div className="mt-6 space-y-2 rounded-xl bg-muted p-4">
                <p className="text-sm font-medium">Recent Events</p>
                <div className="space-y-2">
                  {['TECH-2024', 'SPORTS-001', 'CULTURE-FEST'].map((code) => (
                    <button
                      key={code}
                      onClick={() => {
                        setManualSearch(code);
                        handleManualSearch();
                      }}
                      className="w-full rounded-lg border border-border bg-card p-3 text-left text-sm transition-colors hover:bg-accent"
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Achievements Section */}
      {achievements.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border bg-card p-6"
        >
          <h2 className="mb-4 text-lg font-semibold">Your Achievements</h2>
          <div className="flex flex-wrap gap-2">
            {achievements.map((achievement, index) => (
              <Badge key={index} variant="secondary">
                <Sparkles className="mr-1 h-3 w-3" />
                {achievement}
              </Badge>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default QRCheckin;
