import { Card, CardContent } from '@/components/ui/card';
import { TaskStatusBadge } from './TaskStatusBadge';
import { PriorityBadge } from './PriorityBadge';
import { MaintenanceTask } from '@/types';
import { Calendar, User as UserIcon, Wrench, AlertCircle } from 'lucide-react';
import { format, parseISO, isPast } from 'date-fns';

interface TaskCardProps {
  task: MaintenanceTask;
  onClick?: () => void;
  equipment?: { name: string };
  assignedUser?: { first_name: string; last_name: string };
}

export function TaskCard({ task, onClick, equipment, assignedUser }: TaskCardProps) {
  const isOverdue = task.due_date && isPast(parseISO(task.due_date)) && 
                    task.status !== 'COMPLETED' && task.status !== 'CANCELLED';

  return (
    <Card 
      className={`cursor-pointer hover:shadow-md transition-all ${isOverdue ? 'border-red-300' : ''}`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Header with title and badges */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg truncate">{task.title}</h3>
              {task.description && (
                <p className="text-sm text-gray-600 line-clamp-2 mt-1">
                  {task.description}
                </p>
              )}
            </div>
            <div className="flex flex-col gap-2 items-end flex-shrink-0">
              <TaskStatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>
          </div>

          {/* Task metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            {/* Equipment */}
            {equipment && (
              <div className="flex items-center gap-2 text-gray-700">
                <Wrench className="h-4 w-4 text-gray-400" />
                <span className="truncate">{equipment.name}</span>
              </div>
            )}

            {/* Assigned user */}
            {assignedUser && (
              <div className="flex items-center gap-2 text-gray-700">
                <UserIcon className="h-4 w-4 text-gray-400" />
                <span className="truncate">
                  {assignedUser.first_name} {assignedUser.last_name}
                </span>
              </div>
            )}

            {/* Due date */}
            {task.due_date && (
              <div className={`flex items-center gap-2 ${isOverdue ? 'text-red-600 font-medium' : 'text-gray-700'}`}>
                {isOverdue && <AlertCircle className="h-4 w-4" />}
                {!isOverdue && <Calendar className="h-4 w-4 text-gray-400" />}
                <span>
                  {isOverdue && 'Overdue: '}
                  {format(parseISO(task.due_date), 'MMM d, yyyy')}
                </span>
              </div>
            )}

            {/* Task type */}
            <div className="flex items-center gap-2 text-gray-600">
              <span className="text-xs uppercase tracking-wide">
                {task.task_type.replace('_', ' ')}
              </span>
            </div>
          </div>

          {/* Recurring indicator */}
          {task.is_recurring && (
            <div className="flex items-center gap-1 text-xs text-purple-600">
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Recurring task</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}


