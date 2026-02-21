import { motion } from 'framer-motion';
import { getRiskLevel } from '@/lib/mockData';

interface RiskMeterProps {
  score: number;
}

export default function RiskMeter({ score }: RiskMeterProps) {
  const level = getRiskLevel(score);
  const colorClass = level === 'Low' ? 'text-success' : level === 'Medium' ? 'text-warning' : 'text-destructive';
  const bgClass = level === 'Low' ? 'bg-success' : level === 'Medium' ? 'bg-warning' : 'bg-destructive';
  const glowClass = level === 'Low' ? 'glow-success' : level === 'Medium' ? 'glow-warning' : 'glow-destructive';

  return (
    <div className={`glass gradient-border rounded-2xl p-6 ${glowClass}`}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-medium text-muted-foreground">Risk Score</h3>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${bgClass}/20 ${colorClass}`}>
          {level}
        </span>
      </div>

      <div className="mb-2 flex items-end gap-1">
        <span className={`text-4xl font-extrabold ${colorClass}`}>{score}</span>
        <span className="mb-1 text-sm text-muted-foreground">/100</span>
      </div>

      {/* Progress bar */}
      <div className="h-2 overflow-hidden rounded-full bg-secondary">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
          className={`h-full rounded-full ${bgClass}`}
        />
      </div>
    </div>
  );
}
