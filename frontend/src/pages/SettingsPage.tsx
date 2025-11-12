import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Edit, Trash2, Save, X, Palette, Folder, Tag } from 'lucide-react';
import type { Category, Family } from '@/types';

interface StatusDefinition {
  id: string;
  status_key: string;
  label: string;
  color: string;
  description?: string;
  is_active: boolean;
  is_system: boolean;
  order_index?: number;
}

const COLOR_PRESETS = [
  { name: 'Green', value: 'bg-green-500 text-white border-green-600 hover:bg-green-600' },
  { name: 'Blue', value: 'bg-blue-500 text-white border-blue-600 hover:bg-blue-600' },
  { name: 'Yellow', value: 'bg-yellow-500 text-white border-yellow-600 hover:bg-yellow-600' },
  { name: 'Orange', value: 'bg-orange-500 text-white border-orange-600 hover:bg-orange-600' },
  { name: 'Red', value: 'bg-red-500 text-white border-red-600 hover:bg-red-600' },
  { name: 'Purple', value: 'bg-purple-500 text-white border-purple-600 hover:bg-purple-600' },
  { name: 'Pink', value: 'bg-pink-500 text-white border-pink-600 hover:bg-pink-600' },
  { name: 'Indigo', value: 'bg-indigo-500 text-white border-indigo-600 hover:bg-indigo-600' },
  { name: 'Teal', value: 'bg-teal-500 text-white border-teal-600 hover:bg-teal-600' },
  { name: 'Cyan', value: 'bg-cyan-500 text-white border-cyan-600 hover:bg-cyan-600' },
];

export function SettingsPage() {
  const queryClient = useQueryClient();
  
  // Status state
  const [editingStatus, setEditingStatus] = useState<StatusDefinition | null>(null);
  const [isCreatingStatus, setIsCreatingStatus] = useState(false);
  const [statusForm, setStatusForm] = useState({
    status_key: '',
    label: '',
    color: COLOR_PRESETS[0].value,
    description: '',
  });

  // Category state
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [isCreatingCategory, setIsCreatingCategory] = useState(false);
  const [categoryForm, setCategoryForm] = useState({
    name: '',
    description: '',
  });

  // Family state
  const [editingFamily, setEditingFamily] = useState<Family | null>(null);
  const [isCreatingFamily, setIsCreatingFamily] = useState(false);
  const [familyForm, setFamilyForm] = useState({
    name: '',
    custom_code: '',
    description: '',
  });

  // Fetch data
  const { data: statuses, isLoading: statusesLoading } = useQuery({
    queryKey: ['status-definitions'],
    queryFn: () => api.getStatusDefinitions(),
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.getCategories(),
  });

  const { data: families, isLoading: familiesLoading } = useQuery({
    queryKey: ['families'],
    queryFn: () => api.getFamilies(),
  });

  // Status mutations
  const createStatusMutation = useMutation({
    mutationFn: (data: any) => api.createStatusDefinition(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['status-definitions'] });
      setIsCreatingStatus(false);
      resetStatusForm();
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      api.updateStatusDefinition(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['status-definitions'] });
      setEditingStatus(null);
      resetStatusForm();
    },
  });

  const deleteStatusMutation = useMutation({
    mutationFn: (id: string) => api.deleteStatusDefinition(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['status-definitions'] });
    },
  });

  // Category mutations
  const createCategoryMutation = useMutation({
    mutationFn: (data: any) => api.createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setIsCreatingCategory(false);
      resetCategoryForm();
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      api.updateCategory(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
      setEditingCategory(null);
      resetCategoryForm();
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: (id: string) => api.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });

  // Family mutations
  const createFamilyMutation = useMutation({
    mutationFn: (data: any) => api.createFamily(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['families'] });
      setIsCreatingFamily(false);
      resetFamilyForm();
    },
  });

  const updateFamilyMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      api.updateFamily(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['families'] });
      setEditingFamily(null);
      resetFamilyForm();
    },
  });

  const deleteFamilyMutation = useMutation({
    mutationFn: (id: string) => api.deleteFamily(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['families'] });
    },
  });

  // Helper functions
  const resetStatusForm = () => {
    setStatusForm({
      status_key: '',
      label: '',
      color: COLOR_PRESETS[0].value,
      description: '',
    });
  };

  const resetCategoryForm = () => {
    setCategoryForm({ name: '', description: '' });
  };

  const resetFamilyForm = () => {
    setFamilyForm({ name: '', custom_code: '', description: '' });
  };

  // Status handlers
  const handleEditStatus = (status: StatusDefinition) => {
    setEditingStatus(status);
    setStatusForm({
      status_key: status.status_key,
      label: status.label,
      color: status.color,
      description: status.description || '',
    });
  };

  const handleSaveStatus = () => {
    if (editingStatus) {
      updateStatusMutation.mutate({
        id: editingStatus.id,
        data: {
          label: statusForm.label,
          color: statusForm.color,
          description: statusForm.description,
        },
      });
    } else {
      createStatusMutation.mutate(statusForm);
    }
  };

  const handleDeleteStatus = (status: StatusDefinition) => {
    if (status.is_system) {
      alert('Cannot delete system status definitions');
      return;
    }
    if (confirm(`Are you sure you want to delete "${status.label}" status?`)) {
      deleteStatusMutation.mutate(status.id);
    }
  };

  // Category handlers
  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name,
      description: category.description || '',
    });
  };

  const handleSaveCategory = () => {
    if (editingCategory) {
      updateCategoryMutation.mutate({
        id: editingCategory.id,
        data: categoryForm,
      });
    } else {
      createCategoryMutation.mutate(categoryForm);
    }
  };

  const handleDeleteCategory = (category: Category) => {
    if (confirm(`Are you sure you want to delete "${category.name}" category?\n\nThis will fail if any equipment uses this category.`)) {
      deleteCategoryMutation.mutate(category.id);
    }
  };

  // Family handlers
  const handleEditFamily = (family: Family) => {
    setEditingFamily(family);
    setFamilyForm({
      name: family.name,
      custom_code: family.custom_code || '',
      description: family.description || '',
    });
  };

  const handleSaveFamily = () => {
    if (editingFamily) {
      updateFamilyMutation.mutate({
        id: editingFamily.id,
        data: familyForm,
      });
    } else {
      createFamilyMutation.mutate(familyForm);
    }
  };

  const handleDeleteFamily = (family: Family) => {
    if (confirm(`Are you sure you want to delete "${family.name}" family?\n\nThis will fail if any equipment uses this family.`)) {
      deleteFamilyMutation.mutate(family.id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-gray-600">Manage system configuration</p>
        </div>
      </div>

      <Tabs defaultValue="statuses" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="statuses">Equipment Statuses</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="families">Families</TabsTrigger>
        </TabsList>

        {/* Statuses Tab */}
        <TabsContent value="statuses" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Palette className="h-5 w-5" />
                    Equipment Status Management
                  </CardTitle>
                  <CardDescription>
                    Customize equipment status labels and colors
                  </CardDescription>
                </div>
                <Button onClick={() => { setIsCreatingStatus(true); resetStatusForm(); }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Status
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {statusesLoading && <p className="text-gray-500 text-center py-8">Loading...</p>}

              {!statusesLoading && statuses && (
                <div className="space-y-3">
                  {statuses.map((status: StatusDefinition) => (
                    <div key={status.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex items-center gap-4 flex-1">
                        <Badge className={status.color}>{status.label}</Badge>
                        <div className="flex-1">
                          <p className="font-medium">{status.status_key}</p>
                          {status.description && <p className="text-sm text-gray-600">{status.description}</p>}
                          {status.is_system && <span className="text-xs text-gray-500">System Status</span>}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditStatus(status)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        {!status.is_system && (
                          <Button variant="destructive" size="sm" onClick={() => handleDeleteStatus(status)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Categories Tab */}
        <TabsContent value="categories" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Folder className="h-5 w-5" />
                    Equipment Categories
                  </CardTitle>
                  <CardDescription>
                    Manage equipment categorization
                  </CardDescription>
                </div>
                <Button onClick={() => { setIsCreatingCategory(true); resetCategoryForm(); }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Category
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {categoriesLoading && <p className="text-gray-500 text-center py-8">Loading...</p>}

              {!categoriesLoading && categories && (
                <div className="space-y-3">
                  {categories.map((category: Category) => (
                    <div key={category.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex-1">
                        <p className="font-medium text-lg">{category.name}</p>
                        {category.description && <p className="text-sm text-gray-600">{category.description}</p>}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditCategory(category)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDeleteCategory(category)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {categories.length === 0 && (
                    <p className="text-gray-500 text-center py-8">No categories yet. Create your first one!</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Families Tab */}
        <TabsContent value="families" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Tag className="h-5 w-5" />
                    Equipment Families
                  </CardTitle>
                  <CardDescription>
                    Manage equipment families and groupings
                  </CardDescription>
                </div>
                <Button onClick={() => { setIsCreatingFamily(true); resetFamilyForm(); }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Family
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {familiesLoading && <p className="text-gray-500 text-center py-8">Loading...</p>}

              {!familiesLoading && families && (
                <div className="space-y-3">
                  {families.map((family: Family) => (
                    <div key={family.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-lg">{family.name}</p>
                          {family.custom_code && (
                            <Badge variant="outline" className="text-xs">
                              {family.custom_code}
                            </Badge>
                          )}
                        </div>
                        {family.description && <p className="text-sm text-gray-600 mt-1">{family.description}</p>}
                      </div>
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditFamily(family)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="destructive" size="sm" onClick={() => handleDeleteFamily(family)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  {families.length === 0 && (
                    <p className="text-gray-500 text-center py-8">No families yet. Create your first one!</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Status Edit/Create Dialog */}
      <Dialog open={!!editingStatus || isCreatingStatus} onOpenChange={() => { setEditingStatus(null); setIsCreatingStatus(false); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingStatus ? 'Edit Status' : 'Create New Status'}</DialogTitle>
            <DialogDescription>
              {editingStatus ? 'Update the display properties for this status' : 'Add a new equipment status'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {!editingStatus && (
              <div className="space-y-2">
                <Label htmlFor="status-key">Status Key *</Label>
                <Input
                  id="status-key"
                  placeholder="e.g., CUSTOM_STATUS"
                  value={statusForm.status_key}
                  onChange={(e) =>
                    setStatusForm({ ...statusForm, status_key: e.target.value.toUpperCase().replace(/[^A-Z_]/g, '') })
                  }
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="label">Display Label *</Label>
              <Input
                id="label"
                placeholder="e.g., Custom Status"
                value={statusForm.label}
                onChange={(e) => setStatusForm({ ...statusForm, label: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Color</Label>
              <div className="grid grid-cols-5 gap-2">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => setStatusForm({ ...statusForm, color: preset.value })}
                    className={`p-3 rounded border-2 ${
                      statusForm.color === preset.value ? 'border-primary' : 'border-transparent'
                    }`}
                  >
                    <Badge className={preset.value}>{preset.name}</Badge>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                placeholder="Brief description"
                value={statusForm.description}
                onChange={(e) => setStatusForm({ ...statusForm, description: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Preview</Label>
              <div className="p-4 border rounded-lg bg-gray-50">
                <Badge className={statusForm.color}>{statusForm.label || 'Status Label'}</Badge>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditingStatus(null); setIsCreatingStatus(false); }}>
              Cancel
            </Button>
            <Button onClick={handleSaveStatus} disabled={!statusForm.status_key || !statusForm.label}>
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Category Edit/Create Dialog */}
      <Dialog open={!!editingCategory || isCreatingCategory} onOpenChange={() => { setEditingCategory(null); setIsCreatingCategory(false); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingCategory ? 'Edit Category' : 'Create New Category'}</DialogTitle>
            <DialogDescription>
              {editingCategory ? 'Update category information' : 'Add a new equipment category'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cat-name">Category Name *</Label>
              <Input
                id="cat-name"
                placeholder="e.g., Power Tools"
                value={categoryForm.name}
                onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cat-desc">Description</Label>
              <Input
                id="cat-desc"
                placeholder="Brief description of this category"
                value={categoryForm.description}
                onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditingCategory(null); setIsCreatingCategory(false); }}>
              Cancel
            </Button>
            <Button onClick={handleSaveCategory} disabled={!categoryForm.name}>
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Family Edit/Create Dialog */}
      <Dialog open={!!editingFamily || isCreatingFamily} onOpenChange={() => { setEditingFamily(null); setIsCreatingFamily(false); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingFamily ? 'Edit Family' : 'Create New Family'}</DialogTitle>
            <DialogDescription>
              {editingFamily ? 'Update family information' : 'Add a new equipment family'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="fam-name">Family Name *</Label>
              <Input
                id="fam-name"
                placeholder="e.g., Drills"
                value={familyForm.name}
                onChange={(e) => setFamilyForm({ ...familyForm, name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fam-code">Custom Code</Label>
              <Input
                id="fam-code"
                placeholder="e.g., DRL"
                value={familyForm.custom_code}
                onChange={(e) => setFamilyForm({ ...familyForm, custom_code: e.target.value.toUpperCase() })}
                maxLength={10}
              />
              <p className="text-xs text-gray-500">Optional short code for identification</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fam-desc">Description</Label>
              <Input
                id="fam-desc"
                placeholder="Brief description of this family"
                value={familyForm.description}
                onChange={(e) => setFamilyForm({ ...familyForm, description: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditingFamily(null); setIsCreatingFamily(false); }}>
              Cancel
            </Button>
            <Button onClick={handleSaveFamily} disabled={!familyForm.name}>
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
