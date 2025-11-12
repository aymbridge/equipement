import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { api } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Save } from 'lucide-react';
import { Equipment, EquipmentStatus } from '@/types';
import { useEffect } from 'react';

interface EquipmentFormData {
  name: string;
  description?: string;
  status: EquipmentStatus;
  external_code?: string;
  internal_code?: string;
  category_id?: string;
  family_id?: string;
}

export function EquipmentFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isEdit = !!id && id !== 'new';

  // Load equipment if editing
  const { data: equipment, isLoading } = useQuery({
    queryKey: ['equipment', id],
    queryFn: () => api.getEquipmentById(id!),
    enabled: isEdit,
  });

  // Load categories and families for dropdowns
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.getCategories(),
  });

  const { data: families = [] } = useQuery({
    queryKey: ['families'],
    queryFn: () => api.getFamilies(),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<EquipmentFormData>({
    defaultValues: {
      status: EquipmentStatus.AVAILABLE,
    },
  });

  // Update form when equipment data loads
  useEffect(() => {
    if (equipment) {
      reset({
        name: equipment.name,
        description: equipment.description || '',
        status: equipment.status,
        external_code: equipment.external_code || '',
        internal_code: equipment.internal_code || '',
        category_id: equipment.category_id || '',
        family_id: equipment.family_id || '',
      });
    }
  }, [equipment, reset]);

  // Create mutation
  const createMutation = useMutation({
    mutationFn: (data: EquipmentFormData) => api.createEquipment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment'] });
      navigate('/equipment');
    },
  });

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: (data: EquipmentFormData) => api.updateEquipment(id!, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['equipment'] });
      queryClient.invalidateQueries({ queryKey: ['equipment', id] });
      navigate('/equipment');
    },
  });

  const onSubmit = (data: EquipmentFormData) => {
    // Clean up empty strings
    const cleanData = {
      ...data,
      description: data.description || undefined,
      external_code: data.external_code || undefined,
      internal_code: data.internal_code || undefined,
      category_id: data.category_id || undefined,
      family_id: data.family_id || undefined,
    };

    if (isEdit) {
      updateMutation.mutate(cleanData);
    } else {
      createMutation.mutate(cleanData);
    }
  };

  const mutation = isEdit ? updateMutation : createMutation;

  if (isEdit && isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500">Loading equipment...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate('/equipment')}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold">
            {isEdit ? 'Edit Equipment' : 'Add New Equipment'}
          </h1>
          <p className="text-gray-600">
            {isEdit
              ? 'Update equipment details'
              : 'Create a new equipment entry'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>Equipment Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Name */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Name <span className="text-red-500">*</span>
              </label>
              <Input
                {...register('name', { required: 'Name is required' })}
                placeholder="Equipment name"
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            {/* Description */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <textarea
                {...register('description')}
                className="w-full min-h-[100px] px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Equipment description"
              />
            </div>

            {/* Status */}
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Status <span className="text-red-500">*</span>
              </label>
              <select
                {...register('status', { required: 'Status is required' })}
                className="w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={EquipmentStatus.AVAILABLE}>Available</option>
                <option value={EquipmentStatus.IN_USE}>In Use</option>
                <option value={EquipmentStatus.RENTAL}>Rental</option>
                <option value={EquipmentStatus.IN_MAINTENANCE}>
                  In Maintenance
                </option>
                <option value={EquipmentStatus.AWAITING_INSPECTION}>
                  Awaiting Inspection
                </option>
                <option value={EquipmentStatus.OUT_OF_SERVICE}>
                  Out of Service
                </option>
              </select>
              {errors.status && (
                <p className="text-sm text-red-500">{errors.status.message}</p>
              )}
            </div>

            {/* External Code */}
            <div className="space-y-2">
              <label className="text-sm font-medium">External Code</label>
              <Input
                {...register('external_code')}
                placeholder="External reference code"
              />
            </div>

            {/* Internal Code */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Internal Code</label>
              <Input
                {...register('internal_code')}
                placeholder="Internal reference code"
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Category</label>
              <select
                {...register('category_id')}
                className="w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Family */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Family</label>
              <select
                {...register('family_id')}
                className="w-full px-3 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select a family</option>
                {families.map((family) => (
                  <option key={family.id} value={family.id}>
                    {family.name}
                  </option>
                ))}
              </select>
            </div>
          </CardContent>
        </Card>

        {/* Form Actions */}
        <div className="flex justify-end gap-4 mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/equipment')}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            <Save className="h-4 w-4 mr-2" />
            {mutation.isPending ? 'Saving...' : isEdit ? 'Update' : 'Create'}
          </Button>
        </div>

        {mutation.isError && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
            <p className="text-sm text-red-600">
              Failed to {isEdit ? 'update' : 'create'} equipment. Please try
              again.
            </p>
          </div>
        )}
      </form>
    </div>
  );
}


