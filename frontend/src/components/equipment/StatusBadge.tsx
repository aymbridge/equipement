import { Badge } from '@/components/ui/badge';
import { useStatus } from '@/lib/status-context';
import { EquipmentStatus } from '@/types';

interface StatusBadgeProps {
  status: EquipmentStatus | string;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const { getStatusConfig } = useStatus();
  const config = getStatusConfig(status);

  return (
    <Badge
      className={`${config.color} ${className || ''}`}
    >
      {config.label}
    </Badge>
  );
}

