import { Badge } from '@/components/ui/badge';
import { TaskPriority } from '@/types';

interface PriorityBadgeProps {
  priority: TaskPriority;
  className?: string;
}

export function PriorityBadge({ priority, className = '' }: PriorityBadgeProps) {
  const getColorClasses = (priority: TaskPriority): string => {
    const colors: Record<TaskPriority, string> = {
      [TaskPriority.LOW]: 'bg-gray-100 text-gray-800 hover:bg-gray-100',
      [TaskPriority.MEDIUM]: 'bg-blue-100 text-blue-800 hover:bg-blue-100',
      [TaskPriority.HIGH]: 'bg-orange-100 text-orange-800 hover:bg-orange-100',
      [TaskPriority.URGENT]: 'bg-red-100 text-red-800 hover:bg-red-100',
    };
    return colors[priority] || colors[TaskPriority.MEDIUM];
  };

  const getLabel = (priority: TaskPriority): string => {
    const labels: Record<TaskPriority, string> = {
      [TaskPriority.LOW]: 'Low',
      [TaskPriority.MEDIUM]: 'Medium',
      [TaskPriority.HIGH]: 'High',
      [TaskPriority.URGENT]: 'Urgent',
    };
    return labels[priority] || priority;
  };

  return (
    <Badge className={`${getColorClasses(priority)} ${className}`}>
      {getLabel(priority)}
    </Badge>
  );
}


