import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Database,
  Server,
  Zap,
  TrendingUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

interface SystemMetric {
  name: string;
  status: 'healthy' | 'warning' | 'critical';
  value: number;
  unit: string;
  icon: any;
  threshold: number;
}

interface Anomaly {
  id: string;
  timestamp: Date;
  type: string;
  severity: 'low' | 'medium' | 'high';
  message: string;
}

const SystemHealth = () => {
  const [metrics, setMetrics] = useState<SystemMetric[]>([
    {
      name: 'API Latency',
      status: 'healthy',
      value: 45,
      unit: 'ms',
      icon: Zap,
      threshold: 100,
    },
    {
      name: 'Cache Hit Rate',
      status: 'healthy',
      value: 94,
      unit: '%',
      icon: Database,
      threshold: 80,
    },
    {
      name: 'Server Load',
      status: 'warning',
      value: 72,
      unit: '%',
      icon: Server,
      threshold: 70,
    },
    {
      name: 'Active Sessions',
      status: 'healthy',
      value: 847,
      unit: 'users',
      icon: Activity,
      threshold: 1000,
    },
  ]);

  const [anomalies, setAnomalies] = useState<Anomaly[]>([
    {
      id: '1',
      timestamp: new Date(Date.now() - 300000),
      type: 'High Latency',
      severity: 'medium',
      message: 'API response time exceeded 200ms for 5 minutes',
    },
  ]);

  const [performanceData, setPerformanceData] = useState([
    { time: '00:00', latency: 45, load: 65 },
    { time: '04:00', latency: 52, load: 68 },
    { time: '08:00', latency: 78, load: 75 },
    { time: '12:00', latency: 65, load: 72 },
    { time: '16:00', latency: 48, load: 70 },
    { time: '20:00', latency: 42, load: 68 },
  ]);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics((prev) =>
        prev.map((metric) => {
          const fluctuation = Math.random() * 10 - 5;
          let newValue = metric.value + fluctuation;
          
          if (metric.unit === '%') {
            newValue = Math.max(0, Math.min(100, newValue));
          } else if (metric.name === 'API Latency') {
            newValue = Math.max(30, Math.min(150, newValue));
          } else if (metric.name === 'Active Sessions') {
            newValue = Math.max(500, Math.min(1200, newValue));
          }

          let status: 'healthy' | 'warning' | 'critical' = 'healthy';
          if (metric.unit === '%') {
            if (newValue > metric.threshold * 0.9) status = 'warning';
            if (newValue > metric.threshold) status = 'critical';
          } else {
            if (newValue > metric.threshold * 0.8) status = 'warning';
            if (newValue > metric.threshold) status = 'critical';
          }

          return { ...metric, value: Math.round(newValue), status };
        })
      );

      // Simulate anomaly detection
      if (Math.random() > 0.95) {
        const types = ['High Latency', 'Memory Spike', 'Unusual Traffic'];
        const severities: ('low' | 'medium' | 'high')[] = ['low', 'medium', 'high'];
        const newAnomaly: Anomaly = {
          id: Date.now().toString(),
          timestamp: new Date(),
          type: types[Math.floor(Math.random() * types.length)],
          severity: severities[Math.floor(Math.random() * severities.length)],
          message: 'Anomalous behavior detected in system metrics',
        };
        setAnomalies((prev) => [newAnomaly, ...prev].slice(0, 5));
      }
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-success';
      case 'warning':
        return 'text-warning';
      case 'critical':
        return 'text-destructive';
      default:
        return 'text-muted-foreground';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'healthy':
        return <Badge className="bg-success">Healthy</Badge>;
      case 'warning':
        return <Badge className="bg-warning">Warning</Badge>;
      case 'critical':
        return <Badge className="bg-destructive">Critical</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'low':
        return <Badge variant="outline">Low</Badge>;
      case 'medium':
        return <Badge className="bg-warning">Medium</Badge>;
      case 'high':
        return <Badge className="bg-destructive">High</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  const overallHealth = metrics.filter((m) => m.status === 'healthy').length / metrics.length * 100;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">System Health Monitor</h1>
        <p className="text-muted-foreground">
          Real-time monitoring and anomaly detection
        </p>
      </div>

      {/* Overall Health */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-border bg-gradient-to-br from-primary/10 to-primary/5 p-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">Overall System Health</p>
            <p className="mt-2 text-4xl font-bold">{Math.round(overallHealth)}%</p>
          </div>
          <CheckCircle className="h-16 w-16 text-success" />
        </div>
        <Progress value={overallHealth} className="mt-4 h-2" />
      </motion.div>

      {/* Metrics Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <motion.div
              key={metric.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="rounded-2xl border border-border bg-card p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <Icon className={`h-5 w-5 ${getStatusColor(metric.status)}`} />
                {getStatusBadge(metric.status)}
              </div>
              <p className="text-sm font-medium text-muted-foreground">{metric.name}</p>
              <p className="mt-2 text-2xl font-bold">
                {metric.value}
                <span className="ml-1 text-sm font-normal text-muted-foreground">
                  {metric.unit}
                </span>
              </p>
              <div className="mt-3">
                <Progress
                  value={metric.unit === '%' ? metric.value : (metric.value / metric.threshold) * 100}
                  className="h-1"
                />
                <p className="mt-1 text-xs text-muted-foreground">
                  Threshold: {metric.threshold}{metric.unit}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Performance Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-border bg-card p-6"
      >
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Performance Trends</h2>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
              />
              <Line
                type="monotone"
                dataKey="latency"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--primary))' }}
              />
              <Line
                type="monotone"
                dataKey="load"
                stroke="hsl(var(--success))"
                strokeWidth={2}
                dot={{ fill: 'hsl(var(--success))' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 flex justify-center gap-6">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-primary" />
            <span className="text-sm text-muted-foreground">API Latency (ms)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-success" />
            <span className="text-sm text-muted-foreground">Server Load (%)</span>
          </div>
        </div>
      </motion.div>

      {/* Anomaly Detection */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-border bg-card p-6"
      >
        <div className="mb-4 flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-warning" />
          <h2 className="text-lg font-semibold">Anomaly Detection</h2>
        </div>
        {anomalies.length > 0 ? (
          <div className="space-y-3">
            {anomalies.map((anomaly, index) => (
              <motion.div
                key={anomaly.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start gap-4 rounded-lg border border-border bg-background p-4"
              >
                <Clock className="mt-1 h-5 w-5 text-muted-foreground" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{anomaly.type}</p>
                    {getSeverityBadge(anomaly.severity)}
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{anomaly.message}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {anomaly.timestamp.toLocaleString()}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center text-muted-foreground">
            <p>No anomalies detected</p>
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default SystemHealth;
