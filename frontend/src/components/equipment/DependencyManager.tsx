import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Edit2, ArrowRight, ArrowLeft } from 'lucide-react';
import type { EquipmentDependency, EquipmentDependenciesResponse, Equipment } from '@/types';

interface DependencyManagerProps {
  equipmentId: string;
}

export function DependencyManager({ equipmentId }: DependencyManagerProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingDependency, setEditingDependency] = useState<EquipmentDependency | null>(null);
  const [selectedEquipmentId, setSelectedEquipmentId] = useState('');
  const [dependencyType, setDependencyType] = useState('');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const queryClient = useQueryClient();

  // Fetch dependencies
  const { data: dependencies, isLoading } = useQuery<EquipmentDependenciesResponse>({
    queryKey: ['dependencies', equipmentId],
    queryFn: () => api.getDependencies(equipmentId),
  });

  // Fetch all equipment for selection
  const { data: equipmentList } = useQuery<{ items: Equipment[] }>({
    queryKey: ['equipment-list-all'],
    queryFn: () => api.getEquipment({ page: 1, page_size: 100 }),
  });

  // Add dependency mutation
  const addMutation = useMutation({
    mutationFn: (data: { child_equipment_id: string; dependency_type?: string; quantity?: string; notes?: string }) =>
      api.addDependency(equipmentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dependencies', equipmentId] });
      resetForm();
      setIsAddDialogOpen(false);
    },
    onError: (error: any) => {
      setError(error.response?.data?.detail || 'Failed to add dependency');
    },
  });

  // Update dependency mutation
  const updateMutation = useMutation({
    mutationFn: ({ dependencyId, data }: { dependencyId: string; data: any }) =>
      api.updateDependency(equipmentId, dependencyId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dependencies', equipmentId] });
      resetForm();
      setEditingDependency(null);
    },
    onError: (error: any) => {
      setError(error.response?.data?.detail || 'Failed to update dependency');
    },
  });

  // Delete dependency mutation
  const deleteMutation = useMutation({
    mutationFn: (dependencyId: string) => api.deleteDependency(equipmentId, dependencyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dependencies', equipmentId] });
    },
  });

  const resetForm = () => {
    setSelectedEquipmentId('');
    setDependencyType('');
    setQuantity('');
    setNotes('');
    setError('');
  };

  const handleAdd = () => {
    if (!selectedEquipmentId) {
      setError('Please select equipment');
      return;
    }

    addMutation.mutate({
      child_equipment_id: selectedEquipmentId,
      dependency_type: dependencyType || undefined,
      quantity: quantity || undefined,
      notes: notes || undefined,
    });
  };

  const handleUpdate = () => {
    if (!editingDependency) return;

    updateMutation.mutate({
      dependencyId: editingDependency.id,
      data: {
        dependency_type: dependencyType || undefined,
        quantity: quantity || undefined,
        notes: notes || undefined,
      },
    });
  };

  const handleEdit = (dependency: EquipmentDependency) => {
    setEditingDependency(dependency);
    setDependencyType(dependency.dependency_type || '');
    setQuantity(dependency.quantity || '');
    setNotes(dependency.notes || '');
    setError('');
  };

  const handleDelete = (dependencyId: string) => {
    if (confirm('Are you sure you want to remove this dependency?')) {
      deleteMutation.mutate(dependencyId);
    }
  };

  const handleOpenAddDialog = () => {
    resetForm();
    setIsAddDialogOpen(true);
  };

  const handleCloseAddDialog = () => {
    resetForm();
    setIsAddDialogOpen(false);
  };

  const handleCloseEditDialog = () => {
    resetForm();
    setEditingDependency(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Loading dependencies...</p>
      </div>
    );
  }

  const availableEquipment = equipmentList?.items?.filter(eq => eq.id !== equipmentId) || [];

  return (
    <div className="space-y-6">
      {/* Add Dependency Button */}
      <div className="flex justify-end">
        <Button onClick={handleOpenAddDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Add Dependency
        </Button>
      </div>

      {/* Parents Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowLeft className="h-5 w-5" />
            Parent Equipment
          </CardTitle>
          <CardDescription>Equipment that this item depends on</CardDescription>
        </CardHeader>
        <CardContent>
          {dependencies?.parents && dependencies.parents.length > 0 ? (
            <div className="space-y-3">
              {dependencies.parents.map((dep) => (
                <div
                  key={dep.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{dep.parent?.name}</p>
                      {dep.parent?.internal_code && (
                        <span className="text-sm text-gray-500">({dep.parent.internal_code})</span>
                      )}
                    </div>
                    {dep.dependency_type && (
                      <p className="text-sm text-gray-600 mt-1">Type: {dep.dependency_type}</p>
                    )}
                    {dep.quantity && (
                      <p className="text-sm text-gray-600">Quantity: {dep.quantity}</p>
                    )}
                    {dep.notes && <p className="text-sm text-gray-500 mt-1">{dep.notes}</p>}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(dep)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(dep.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">No parent dependencies</p>
          )}
        </CardContent>
      </Card>

      {/* Children Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ArrowRight className="h-5 w-5" />
            Child Equipment
          </CardTitle>
          <CardDescription>Equipment that depends on this item</CardDescription>
        </CardHeader>
        <CardContent>
          {dependencies?.children && dependencies.children.length > 0 ? (
            <div className="space-y-3">
              {dependencies.children.map((dep) => (
                <div
                  key={dep.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium">{dep.child?.name}</p>
                      {dep.child?.internal_code && (
                        <span className="text-sm text-gray-500">({dep.child.internal_code})</span>
                      )}
                    </div>
                    {dep.dependency_type && (
                      <p className="text-sm text-gray-600 mt-1">Type: {dep.dependency_type}</p>
                    )}
                    {dep.quantity && (
                      <p className="text-sm text-gray-600">Quantity: {dep.quantity}</p>
                    )}
                    {dep.notes && <p className="text-sm text-gray-500 mt-1">{dep.notes}</p>}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(dep)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(dep.id)}
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">No child dependencies</p>
          )}
        </CardContent>
      </Card>

      {/* Add Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Dependency</DialogTitle>
            <DialogDescription>
              Add a new equipment dependency. This will create a parent-child relationship.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="equipment">Equipment *</Label>
              <Select value={selectedEquipmentId} onValueChange={setSelectedEquipmentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select equipment" />
                </SelectTrigger>
                <SelectContent>
                  {availableEquipment.map((eq) => (
                    <SelectItem key={eq.id} value={eq.id}>
                      {eq.name} {eq.internal_code ? `(${eq.internal_code})` : ''}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Dependency Type</Label>
              <Input
                id="type"
                value={dependencyType}
                onChange={(e) => setDependencyType(e.target.value)}
                placeholder="e.g., requires, part of, uses"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g., 1, 2x, 5 units"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Input
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional information"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseAddDialog}>
              Cancel
            </Button>
            <Button onClick={handleAdd} disabled={addMutation.isPending}>
              {addMutation.isPending ? 'Adding...' : 'Add Dependency'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingDependency} onOpenChange={(open) => !open && handleCloseEditDialog()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Dependency</DialogTitle>
            <DialogDescription>Update dependency information</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <Label>Equipment</Label>
              <p className="text-sm text-gray-600">
                {editingDependency?.parent_equipment_id === equipmentId
                  ? editingDependency?.child?.name
                  : editingDependency?.parent?.name}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-type">Dependency Type</Label>
              <Input
                id="edit-type"
                value={dependencyType}
                onChange={(e) => setDependencyType(e.target.value)}
                placeholder="e.g., requires, part of, uses"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-quantity">Quantity</Label>
              <Input
                id="edit-quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="e.g., 1, 2x, 5 units"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-notes">Notes</Label>
              <Input
                id="edit-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional information"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleCloseEditDialog}>
              Cancel
            </Button>
            <Button onClick={handleUpdate} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Updating...' : 'Update'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

