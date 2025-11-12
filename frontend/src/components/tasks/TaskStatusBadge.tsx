import { Badge } from '@/components/ui/badge';
import { TaskStatus } from '@/types';

interface TaskStatusBadgeProps {
  status: TaskStatus;
  className?: string;
}

export function TaskStatusBadge({ status, className = '' }: TaskStatusBadgeProps) {
  const getColorClasses = (status: TaskStatus): string => {
    const colors: Record<TaskStatus, string> = {
      [TaskStatus.PENDING]: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
      [TaskStatus.IN_PROGRESS]: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
      [TaskStatus.COMPLETED]: 'bg-green-100 text-green-800 hover:bg-green-100',
      [TaskStatus.CANCELLED]: 'bg-gray-100 text-gray-800 hover:bg-gray-100',
    };
    return colors[status] || colors[TaskStatus.PENDING];
  };

  const getLabel = (status: TaskStatus): string => {
    const labels: Record<TaskStatus, string> = {
      [TaskStatus.PENDING]: 'Pending',
      [TaskStatus.IN_PROGRESS]: 'In Progress',
      [TaskStatus.COMPLETED]: 'Completed',
      [TaskStatus.CANCELLED]: 'Cancelled',
    };
    return labels[status] || status;
  };

  return (
    <Badge className={`${getColorClasses(status)} ${className}`}>
      {getLabel(status)}
    </Badge>
  );
}


