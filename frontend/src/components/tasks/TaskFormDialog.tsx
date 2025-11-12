import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { api } from '@/services/api';
import { TaskType, TaskPriority, MaintenanceTask } from '@/types';

interface TaskFormDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (taskData: any) => void;
  task?: MaintenanceTask | null;
  isSubmitting?: boolean;
}

export function TaskFormDialog({ open, onClose, onSubmit, task, isSubmitting = false }: TaskFormDialogProps) {
  const [formData, setFormData] = useState({
    equipment_id: '',
    title: '',
    description: '',
    task_type: TaskType.PREVENTIVE,
    priority: TaskPriority.MEDIUM,
    assigned_to: '',
    due_date: '',
    is_recurring: false,
    recurrence_pattern: '',
  });

  const { data: equipmentList } = useQuery<{ items: any[] }>({
    queryKey: ['equipment-list-tasks'],
    queryFn: () => api.getEquipment({ page: 1, page_size: 100 }),
  });

  const { data: usersList } = useQuery<{ items: any[] }>({
    queryKey: ['users-list-tasks'],
    queryFn: () => api.getUsers({ page: 1, page_size: 100 }),
  });

  // Reset form when task changes or dialog opens
  useEffect(() => {
    if (task) {
      setFormData({
        equipment_id: task.equipment_id,
        title: task.title,
        description: task.description || '',
        task_type: task.task_type,
        priority: task.priority,
        assigned_to: task.assigned_to || '',
        due_date: task.due_date ? task.due_date.split('T')[0] : '',
        is_recurring: task.is_recurring,
        recurrence_pattern: task.recurrence_pattern || '',
      });
    } else if (open) {
      // Reset to defaults for new task
      setFormData({
        equipment_id: '',
        title: '',
        description: '',
        task_type: TaskType.PREVENTIVE,
        priority: TaskPriority.MEDIUM,
        assigned_to: '',
        due_date: '',
        is_recurring: false,
        recurrence_pattern: '',
      });
    }
  }, [task, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData: any = {
      equipment_id: formData.equipment_id,
      title: formData.title,
      task_type: formData.task_type,
      priority: formData.priority,
      is_recurring: formData.is_recurring,
    };

    if (formData.description) submitData.description = formData.description;
    if (formData.assigned_to) submitData.assigned_to = formData.assigned_to;
    if (formData.due_date) submitData.due_date = new Date(formData.due_date).toISOString();
    if (formData.is_recurring && formData.recurrence_pattern) {
      submitData.recurrence_pattern = formData.recurrence_pattern;
    }

    onSubmit(submitData);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{task ? 'Edit Task' : 'Create Maintenance Task'}</DialogTitle>
          <DialogDescription>
            {task ? 'Update task information' : 'Create a new maintenance task for equipment'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Equipment */}
          <div className="space-y-2">
            <Label htmlFor="equipment">Equipment *</Label>
            <Select
              value={formData.equipment_id}
              onValueChange={(value) => setFormData({ ...formData, equipment_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select equipment" />
              </SelectTrigger>
              <SelectContent>
                {equipmentList?.items.map((eq) => (
                  <SelectItem key={eq.id} value={eq.id}>
                    {eq.name} {eq.internal_code ? `(${eq.internal_code})` : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter task title"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter task description"
              className="w-full min-h-[80px] px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Task Type and Priority - Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Task Type */}
            <div className="space-y-2">
              <Label htmlFor="task_type">Task Type *</Label>
              <Select
                value={formData.task_type}
                onValueChange={(value) => setFormData({ ...formData, task_type: value as TaskType })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={TaskType.PREVENTIVE}>Preventive</SelectItem>
                  <SelectItem value={TaskType.CORRECTIVE}>Corrective</SelectItem>
                  <SelectItem value={TaskType.CALIBRATION}>Calibration</SelectItem>
                  <SelectItem value={TaskType.REPAIR}>Repair</SelectItem>
                  <SelectItem value={TaskType.INSPECTION}>Inspection</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Priority */}
            <div className="space-y-2">
              <Label htmlFor="priority">Priority *</Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData({ ...formData, priority: value as TaskPriority })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={TaskPriority.LOW}>Low</SelectItem>
                  <SelectItem value={TaskPriority.MEDIUM}>Medium</SelectItem>
                  <SelectItem value={TaskPriority.HIGH}>High</SelectItem>
                  <SelectItem value={TaskPriority.URGENT}>Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Assigned To and Due Date - Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Assigned To */}
            <div className="space-y-2">
              <Label htmlFor="assigned_to">Assign To</Label>
              <Select
                value={formData.assigned_to || 'unassigned'}
                onValueChange={(value) => setFormData({ ...formData, assigned_to: value === 'unassigned' ? '' : value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Unassigned" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="unassigned">Unassigned</SelectItem>
                  {usersList?.items.map((user) => (
                    <SelectItem key={user.id} value={user.id}>
                      {user.first_name} {user.last_name} ({user.role})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Due Date */}
            <div className="space-y-2">
              <Label htmlFor="due_date">Due Date</Label>
              <Input
                id="due_date"
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              />
            </div>
          </div>

          {/* Recurring Task */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="is_recurring"
                checked={formData.is_recurring}
                onChange={(e) => setFormData({ ...formData, is_recurring: e.target.checked })}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor="is_recurring" className="cursor-pointer">Recurring Task</Label>
            </div>

            {formData.is_recurring && (
              <div className="space-y-2 pl-6">
                <Label htmlFor="recurrence_pattern">Recurrence Pattern (Cron Expression)</Label>
                <Input
                  id="recurrence_pattern"
                  value={formData.recurrence_pattern}
                  onChange={(e) => setFormData({ ...formData, recurrence_pattern: e.target.value })}
                  placeholder="e.g., 0 0 * * 1 (Weekly on Monday)"
                />
                <p className="text-xs text-gray-500">
                  Examples: Daily: 0 0 * * *, Weekly: 0 0 * * 1, Monthly: 0 0 1 * *
                </p>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !formData.equipment_id || !formData.title}>
              {isSubmitting ? 'Saving...' : task ? 'Update Task' : 'Create Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}


