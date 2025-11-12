import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { TaskStatusBadge } from './TaskStatusBadge';
import { PriorityBadge } from './PriorityBadge';
import { MaintenanceTask } from '@/types';
import { Calendar, User as UserIcon, Wrench, AlertCircle, Edit2, Trash2, CheckCircle } from 'lucide-react';
import { format, parseISO, isPast } from 'date-fns';

interface TaskDetailDialogProps {
  task: MaintenanceTask | null;
  onClose: () => void;
  onEdit?: () => void;
  onComplete?: () => void;
  onDelete?: () => void;
  equipment?: { name: string; internal_code?: string };
  assignedUser?: { first_name: string; last_name: string; email: string };
}

export function TaskDetailDialog({
  task,
  onClose,
  onEdit,
  onComplete,
  onDelete,
  equipment,
  assignedUser,
}: TaskDetailDialogProps) {
  if (!task) return null;

  const isOverdue = task.due_date && isPast(parseISO(task.due_date)) && 
                    task.status !== 'COMPLETED' && task.status !== 'CANCELLED';
  const canComplete = task.status !== 'COMPLETED' && task.status !== 'CANCELLED';

  return (
    <Dialog open={!!task} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <DialogTitle className="text-2xl">{task.title}</DialogTitle>
              <DialogDescription className="mt-2">
                Task ID: {task.id.substring(0, 8)}...
              </DialogDescription>
            </div>
            <div className="flex flex-col gap-2">
              <TaskStatusBadge status={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Description */}
          {task.description && (
            <div>
              <h4 className="font-medium text-sm text-gray-600 mb-1">Description</h4>
              <p className="text-gray-800">{task.description}</p>
            </div>
          )}

          {/* Task Type */}
          <div>
            <h4 className="font-medium text-sm text-gray-600 mb-1">Task Type</h4>
            <p className="text-gray-800">{task.task_type.replace('_', ' ')}</p>
          </div>

          {/* Equipment */}
          {equipment && (
            <div className="flex items-center gap-2">
              <Wrench className="h-4 w-4 text-gray-400" />
              <div>
                <h4 className="font-medium text-sm text-gray-600">Equipment</h4>
                <p className="text-gray-800">
                  {equipment.name}
                  {equipment.internal_code && ` (${equipment.internal_code})`}
                </p>
              </div>
            </div>
          )}

          {/* Assigned User */}
          <div className="flex items-center gap-2">
            <UserIcon className="h-4 w-4 text-gray-400" />
            <div>
              <h4 className="font-medium text-sm text-gray-600">Assigned To</h4>
              <p className="text-gray-800">
                {assignedUser ? `${assignedUser.first_name} ${assignedUser.last_name}` : 'Unassigned'}
              </p>
            </div>
          </div>

          {/* Due Date */}
          {task.due_date && (
            <div className={`flex items-center gap-2 ${isOverdue ? 'text-red-600' : ''}`}>
              {isOverdue ? <AlertCircle className="h-4 w-4" /> : <Calendar className="h-4 w-4 text-gray-400" />}
              <div>
                <h4 className="font-medium text-sm text-gray-600">Due Date</h4>
                <p className={isOverdue ? 'font-medium' : 'text-gray-800'}>
                  {format(parseISO(task.due_date), 'MMM d, yyyy HH:mm')}
                  {isOverdue && ' (Overdue)'}
                </p>
              </div>
            </div>
          )}

          {/* Completed At */}
          {task.completed_at && (
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <div>
                <h4 className="font-medium text-sm text-gray-600">Completed At</h4>
                <p className="text-gray-800">
                  {format(parseISO(task.completed_at), 'MMM d, yyyy HH:mm')}
                </p>
              </div>
            </div>
          )}

          {/* Recurring */}
          {task.is_recurring && (
            <div>
              <h4 className="font-medium text-sm text-gray-600 mb-1">Recurring</h4>
              <div className="flex items-center gap-2 text-purple-600">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>Yes{task.recurrence_pattern && ` (${task.recurrence_pattern})`}</span>
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="pt-4 border-t text-sm text-gray-500">
            <p>Created: {format(parseISO(task.created_at), 'MMM d, yyyy HH:mm')}</p>
            <p>Last Updated: {format(parseISO(task.updated_at), 'MMM d, yyyy HH:mm')}</p>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-2">
          <div className="flex gap-2 flex-1">
            {onDelete && (
              <Button
                type="button"
                variant="outline"
                className="text-red-600 hover:text-red-700"
                onClick={onDelete}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </Button>
            )}
          </div>
          <div className="flex gap-2">
            {onEdit && (
              <Button type="button" variant="outline" onClick={onEdit}>
                <Edit2 className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
            {canComplete && onComplete && (
              <Button type="button" onClick={onComplete}>
                <CheckCircle className="h-4 w-4 mr-2" />
                Mark Complete
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


