import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Button } from '@/components/ui/button';
import { TaskCard } from '@/components/tasks/TaskCard';
import { TaskFilters } from '@/components/tasks/TaskFilters';
import { TaskFormDialog } from '@/components/tasks/TaskFormDialog';
import { TaskDetailDialog } from '@/components/tasks/TaskDetailDialog';
import { Plus } from 'lucide-react';
import type { MaintenanceTask, PaginatedResponse } from '@/types';

export function TasksPage() {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    task_type: '',
    priority: '',
    assigned_to: '',
    equipment_id: '',
  });
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<MaintenanceTask | null>(null);
  const [editingTask, setEditingTask] = useState<MaintenanceTask | null>(null);

  const queryClient = useQueryClient();

  // Fetch tasks with filters
  const { data: tasksData, isLoading } = useQuery<PaginatedResponse<MaintenanceTask>>({
    queryKey: ['tasks', page, filters],
    queryFn: () => api.getTasks({
      page,
      page_size: 20,
      ...Object.fromEntries(
        Object.entries(filters).filter(([_, value]) => value !== '')
      ),
    }),
  });

  // Fetch equipment map for displaying equipment names
  const { data: equipmentMap } = useQuery({
    queryKey: ['equipment-map'],
    queryFn: async () => {
      const result = await api.getEquipment({ page: 1, page_size: 100 });
      const map: Record<string, any> = {};
      result.items.forEach((eq: any) => {
        map[eq.id] = eq;
      });
      return map;
    },
  });

  // Fetch users map for displaying assigned user names
  const { data: usersMap } = useQuery({
    queryKey: ['users-map'],
    queryFn: async () => {
      const result = await api.getUsers({ page: 1, page_size: 100 });
      const map: Record<string, any> = {};
      result.items.forEach((user: any) => {
        map[user.id] = user;
      });
      return map;
    },
  });

  // Create task mutation
  const createMutation = useMutation({
    mutationFn: (taskData: any) => api.createTask(taskData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setIsCreateDialogOpen(false);
    },
  });

  // Update task mutation
  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setEditingTask(null);
      setSelectedTask(null);
    },
  });

  // Complete task mutation
  const completeMutation = useMutation({
    mutationFn: (id: string) => api.completeTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setSelectedTask(null);
    },
  });

  // Delete task mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.deleteTask(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setSelectedTask(null);
    },
  });

  const handleCreateTask = (taskData: any) => {
    createMutation.mutate(taskData);
  };

  const handleUpdateTask = (taskData: any) => {
    if (editingTask) {
      updateMutation.mutate({ id: editingTask.id, data: taskData });
    }
  };

  const handleCompleteTask = () => {
    if (selectedTask && confirm('Mark this task as completed?')) {
      completeMutation.mutate(selectedTask.id);
    }
  };

  const handleDeleteTask = () => {
    if (selectedTask && confirm('Are you sure you want to delete this task?')) {
      deleteMutation.mutate(selectedTask.id);
    }
  };

  const handleEditFromDetail = () => {
    setEditingTask(selectedTask);
    setSelectedTask(null);
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      status: '',
      task_type: '',
      priority: '',
      assigned_to: '',
      equipment_id: '',
    });
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Maintenance Tasks</h1>
          <p className="text-gray-600 mt-1">Manage preventive and corrective maintenance</p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create Task
        </Button>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1">
          <TaskFilters
            filters={filters}
            onFiltersChange={setFilters}
            onClearFilters={handleClearFilters}
          />
        </div>

        {/* Tasks List */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-gray-500">Loading tasks...</p>
            </div>
          ) : tasksData && tasksData.items.length > 0 ? (
            <div className="space-y-4">
              {/* Task Cards */}
              <div className="grid gap-4">
                {tasksData.items.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onClick={() => setSelectedTask(task)}
                    equipment={equipmentMap?.[task.equipment_id]}
                    assignedUser={task.assigned_to ? usersMap?.[task.assigned_to] : undefined}
                  />
                ))}
              </div>

              {/* Pagination */}
              {tasksData.pages > 1 && (
                <div className="flex items-center justify-center gap-4 mt-6">
                  <Button
                    variant="outline"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                  >
                    Previous
                  </Button>
                  <span className="text-sm text-gray-600">
                    Page {page} of {tasksData.pages}
                  </span>
                  <Button
                    variant="outline"
                    onClick={() => setPage(page + 1)}
                    disabled={page === tasksData.pages}
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 mb-4">
                {Object.values(filters).some(v => v !== '')
                  ? 'No tasks match your filters'
                  : 'No maintenance tasks yet'}
              </p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Task
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Dialog */}
      <TaskFormDialog
        open={isCreateDialogOpen || !!editingTask}
        onClose={() => {
          setIsCreateDialogOpen(false);
          setEditingTask(null);
        }}
        onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
        task={editingTask}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      {/* Detail Dialog */}
      <TaskDetailDialog
        task={selectedTask}
        onClose={() => setSelectedTask(null)}
        onEdit={handleEditFromDetail}
        onComplete={handleCompleteTask}
        onDelete={handleDeleteTask}
        equipment={selectedTask ? equipmentMap?.[selectedTask.equipment_id] : undefined}
        assignedUser={selectedTask?.assigned_to ? usersMap?.[selectedTask.assigned_to] : undefined}
      />
    </div>
  );
}

