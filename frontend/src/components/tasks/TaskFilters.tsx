import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { TaskType, TaskPriority, TaskStatus } from '@/types';
import { Search, X } from 'lucide-react';

interface TaskFiltersProps {
  filters: {
    search: string;
    status: string;
    task_type: string;
    priority: string;
    assigned_to: string;
    equipment_id: string;
  };
  onFiltersChange: (filters: any) => void;
  onClearFilters: () => void;
}

export function TaskFilters({ filters, onFiltersChange, onClearFilters }: TaskFiltersProps) {
  const { data: equipmentList } = useQuery<{ items: any[] }>({
    queryKey: ['equipment-list-filters'],
    queryFn: () => api.getEquipment({ page: 1, page_size: 100 }),
  });

  const { data: usersList } = useQuery<{ items: any[] }>({
    queryKey: ['users-list-filters'],
    queryFn: () => api.getUsers({ page: 1, page_size: 100 }),
  });

  const updateFilter = (key: string, value: string) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  const hasActiveFilters = Object.values(filters).some(v => v !== '');

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Filters</CardTitle>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onClearFilters}>
              <X className="h-4 w-4 mr-1" />
              Clear
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search */}
        <div className="space-y-2">
          <Label htmlFor="search">Search</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="search"
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              placeholder="Search tasks..."
              className="pl-9"
            />
          </div>
        </div>

        {/* Status */}
        <div className="space-y-2">
          <Label htmlFor="status">Status</Label>
          <Select 
            value={filters.status || 'all'} 
            onValueChange={(value) => updateFilter('status', value === 'all' ? '' : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value={TaskStatus.PENDING}>Pending</SelectItem>
              <SelectItem value={TaskStatus.IN_PROGRESS}>In Progress</SelectItem>
              <SelectItem value={TaskStatus.COMPLETED}>Completed</SelectItem>
              <SelectItem value={TaskStatus.CANCELLED}>Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Priority */}
        <div className="space-y-2">
          <Label htmlFor="priority">Priority</Label>
          <Select 
            value={filters.priority || 'all'} 
            onValueChange={(value) => updateFilter('priority', value === 'all' ? '' : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Priorities" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities</SelectItem>
              <SelectItem value={TaskPriority.LOW}>Low</SelectItem>
              <SelectItem value={TaskPriority.MEDIUM}>Medium</SelectItem>
              <SelectItem value={TaskPriority.HIGH}>High</SelectItem>
              <SelectItem value={TaskPriority.URGENT}>Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Task Type */}
        <div className="space-y-2">
          <Label htmlFor="task_type">Task Type</Label>
          <Select 
            value={filters.task_type || 'all'} 
            onValueChange={(value) => updateFilter('task_type', value === 'all' ? '' : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value={TaskType.PREVENTIVE}>Preventive</SelectItem>
              <SelectItem value={TaskType.CORRECTIVE}>Corrective</SelectItem>
              <SelectItem value={TaskType.CALIBRATION}>Calibration</SelectItem>
              <SelectItem value={TaskType.REPAIR}>Repair</SelectItem>
              <SelectItem value={TaskType.INSPECTION}>Inspection</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Assigned To */}
        <div className="space-y-2">
          <Label htmlFor="assigned_to">Assigned To</Label>
          <Select 
            value={filters.assigned_to || 'all'} 
            onValueChange={(value) => updateFilter('assigned_to', value === 'all' ? '' : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Users" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Users</SelectItem>
              {usersList?.items.map((user) => (
                <SelectItem key={user.id} value={user.id}>
                  {user.first_name} {user.last_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Equipment */}
        <div className="space-y-2">
          <Label htmlFor="equipment_id">Equipment</Label>
          <Select 
            value={filters.equipment_id || 'all'} 
            onValueChange={(value) => updateFilter('equipment_id', value === 'all' ? '' : value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Equipment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Equipment</SelectItem>
              {equipmentList?.items.map((eq) => (
                <SelectItem key={eq.id} value={eq.id}>
                  {eq.name} {eq.internal_code ? `(${eq.internal_code})` : ''}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}

