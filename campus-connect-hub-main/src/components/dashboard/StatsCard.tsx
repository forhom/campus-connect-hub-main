import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'primary' | 'secondary' | 'success';
}

export const StatsCard = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  variant = 'default',
}: StatsCardProps) => {
  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: 'var(--shadow-md)' }}
      className={cn(
        'relative overflow-hidden rounded-2xl border border-border p-6 transition-all duration-300',
        variant === 'default' && 'bg-card',
        variant === 'primary' && 'bg-gradient-to-br from-primary to-primary-hover text-primary-foreground border-0',
        variant === 'secondary' && 'bg-gradient-to-br from-secondary to-secondary-hover text-secondary-foreground border-0',
        variant === 'success' && 'bg-gradient-to-br from-success to-success/80 text-success-foreground border-0'
      )}
    >
      {/* Background decoration */}
      <div
        className={cn(
          'absolute -right-4 -top-4 h-24 w-24 rounded-full opacity-10',
          variant === 'default' ? 'bg-primary' : 'bg-white'
        )}
      />

      <div className="relative flex items-start justify-between">
        <div className="space-y-2">
          <p
            className={cn(
              'text-sm font-medium',
              variant === 'default' ? 'text-muted-foreground' : 'text-white/80'
            )}
          >
            {title}
          </p>
          <div className="flex items-baseline gap-2">
            <h3 className="text-3xl font-bold">{value}</h3>
            {trend && (
              <span
                className={cn(
                  'text-sm font-medium',
                  trend.isPositive ? 'text-success' : 'text-destructive',
                  variant !== 'default' && 'text-white/80'
                )}
              >
                {trend.isPositive ? '+' : ''}{trend.value}%
              </span>
            )}
          </div>
          {subtitle && (
            <p
              className={cn(
                'text-xs',
                variant === 'default' ? 'text-muted-foreground' : 'text-white/70'
              )}
            >
              {subtitle}
            </p>
          )}
        </div>

        <div
          className={cn(
            'flex h-12 w-12 items-center justify-center rounded-xl',
            variant === 'default' ? 'bg-primary-muted' : 'bg-white/20'
          )}
        >
          <Icon
            className={cn(
              'h-6 w-6',
              variant === 'default' ? 'text-primary' : 'text-white'
            )}
          />
        </div>
      </div>
    </motion.div>
  );
};
