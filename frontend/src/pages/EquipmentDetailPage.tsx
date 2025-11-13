import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { DocumentManager } from '@/components/equipment/DocumentManager';
import { DocumentViewer } from '@/components/equipment/DocumentViewer';
import { StatusBadge } from '@/components/equipment/StatusBadge';
import { DependencyManager } from '@/components/equipment/DependencyManager';
import { ArrowLeft, Edit, QrCode, MapPin, Calendar, FileText, Eye, File as FileIcon } from 'lucide-react';
import { format, parseISO, isPast } from 'date-fns';

// For local dev, use relative paths (vite proxy handles it). For production, use full API URL.
const API_BASE_URL = import.meta.env.VITE_API_URL ?? '';

export function EquipmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [viewingDocument, setViewingDocument] = useState<any>(null);

  const { data: equipment, isLoading, error } = useQuery({
    queryKey: ['equipment', id],
    queryFn: () => api.getEquipmentById(id!),
    enabled: !!id,
  });

  const { data: documentsData } = useQuery({
    queryKey: ['documents', id],
    queryFn: () => api.getDocuments(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-gray-500">Loading equipment...</p>
      </div>
    );
  }

  if (error || !equipment) {
    return (
      <div className="text-center py-12">
        <p className="text-red-500 mb-4">Equipment not found</p>
        <Button onClick={() => navigate('/equipment')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Equipment List
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/equipment')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{equipment.name}</h1>
            <p className="text-gray-600">{equipment.description || 'No description'}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate(`/equipment/${id}/edit`)}>
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </Button>
          {equipment.qr_code && (
            <Button variant="outline" onClick={() => window.open(`${API_BASE_URL}${equipment.qr_code}`, '_blank')}>
              <QrCode className="h-4 w-4 mr-2" />
              QR Code
            </Button>
          )}
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Status</CardTitle>
          </CardHeader>
          <CardContent>
            <StatusBadge status={equipment.status} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Equipment Code</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">
              {equipment.internal_code || equipment.external_code || 'N/A'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Category</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">
              {equipment.category?.name || 'Uncategorized'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="info" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="info">Information</TabsTrigger>
          <TabsTrigger value="dependencies">Dependencies</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
        </TabsList>

        {/* Info Tab */}
        <TabsContent value="info" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Equipment Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Name</p>
                  <p className="text-base">{equipment.name}</p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-600">Status</p>
                  <StatusBadge status={equipment.status} />
                </div>

                {equipment.internal_code && (
                  <div>
                    <p className="text-sm font-medium text-gray-600">Internal Code</p>
                    <p className="text-base">{equipment.internal_code}</p>
                  </div>
                )}

                {equipment.external_code && (
                  <div>
                    <p className="text-sm font-medium text-gray-600">External Code</p>
                    <p className="text-base">{equipment.external_code}</p>
                  </div>
                )}

                {equipment.category && (
                  <div>
                    <p className="text-sm font-medium text-gray-600">Category</p>
                    <p className="text-base">{equipment.category.name}</p>
                  </div>
                )}

                {equipment.family && (
                  <div>
                    <p className="text-sm font-medium text-gray-600">Family</p>
                    <p className="text-base">{equipment.family.name}</p>
                  </div>
                )}

                <div>
                  <p className="text-sm font-medium text-gray-600">Created</p>
                  <p className="text-base">
                    {format(parseISO(equipment.created_at), 'MMM d, yyyy')}
                  </p>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-600">Last Updated</p>
                  <p className="text-base">
                    {format(parseISO(equipment.updated_at), 'MMM d, yyyy')}
                  </p>
                </div>
              </div>

              {equipment.description && (
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-2">Description</p>
                  <p className="text-base">{equipment.description}</p>
                </div>
              )}

              {equipment.custom_fields && Object.keys(equipment.custom_fields).length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-2">Custom Fields</p>
                  <div className="grid grid-cols-2 gap-4">
                    {Object.entries(equipment.custom_fields).map(([key, value]) => (
                      <div key={key}>
                        <p className="text-sm text-gray-600">{key}</p>
                        <p className="text-base">{String(value)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Documents Section in Info Tab */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Documents
                  </CardTitle>
                  <CardDescription>
                    Recent uploads and technical documentation
                  </CardDescription>
                </div>
                <Button variant="outline" size="sm" onClick={() => {
                  const tabsElement = document.querySelector('[data-value="documents"]');
                  if (tabsElement) (tabsElement as HTMLElement).click();
                }}>
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {documentsData?.items && documentsData.items.length > 0 ? (
                <div className="space-y-2">
                  {documentsData.items.slice(0, 5).map((doc: any) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-all"
                      onClick={() => setViewingDocument(doc)}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <FileIcon className="h-4 w-4 text-gray-400 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate text-sm">{doc.file_name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={`text-xs ${(() => {
                              const colors: Record<string, string> = {
                                MANUAL: 'bg-blue-100 text-blue-800',
                                CERTIFICATION: 'bg-green-100 text-green-800',
                                WARRANTY: 'bg-purple-100 text-purple-800',
                                PHOTO: 'bg-yellow-100 text-yellow-800',
                                INSPECTION_REPORT: 'bg-orange-100 text-orange-800',
                                OTHER: 'bg-gray-100 text-gray-800',
                              };
                              return colors[doc.document_type] || colors.OTHER;
                            })()}`}>
                              {doc.document_type}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {format(parseISO(doc.uploaded_at), 'MMM d, yyyy')}
                            </span>
                            {doc.validity_date && isPast(parseISO(doc.validity_date)) && (
                              <Badge variant="destructive" className="text-xs">Expired</Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setViewingDocument(doc);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  {documentsData.items.length > 5 && (
                    <p className="text-sm text-gray-500 text-center pt-2">
                      And {documentsData.items.length - 5} more document(s)
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4 text-sm">
                  No documents uploaded yet
                </p>
              )}
            </CardContent>
          </Card>

          {/* Technical Sheet Section */}
          {equipment.technical_sheet && (
            <Card>
              <CardHeader>
                <CardTitle>Technical Specifications</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {equipment.technical_sheet.manufacturer && (
                    <div>
                      <p className="text-sm font-medium text-gray-600">Manufacturer</p>
                      <p className="text-base">{equipment.technical_sheet.manufacturer}</p>
                    </div>
                  )}

                  {equipment.technical_sheet.model && (
                    <div>
                      <p className="text-sm font-medium text-gray-600">Model</p>
                      <p className="text-base">{equipment.technical_sheet.model}</p>
                    </div>
                  )}

                  {equipment.technical_sheet.serial_number && (
                    <div>
                      <p className="text-sm font-medium text-gray-600">Serial Number</p>
                      <p className="text-base font-mono">{equipment.technical_sheet.serial_number}</p>
                    </div>
                  )}

                  {equipment.technical_sheet.purchase_date && (
                    <div>
                      <p className="text-sm font-medium text-gray-600">Purchase Date</p>
                      <p className="text-base">
                        {format(parseISO(equipment.technical_sheet.purchase_date), 'MMM d, yyyy')}
                      </p>
                    </div>
                  )}

                  {equipment.technical_sheet.warranty_expiry && (
                    <div>
                      <p className="text-sm font-medium text-gray-600">Warranty Expiry</p>
                      <p className="text-base">
                        {format(parseISO(equipment.technical_sheet.warranty_expiry), 'MMM d, yyyy')}
                      </p>
                    </div>
                  )}

                  {equipment.technical_sheet.purchase_price && (
                    <div>
                      <p className="text-sm font-medium text-gray-600">Purchase Price</p>
                      <p className="text-base">{equipment.technical_sheet.purchase_price}</p>
                    </div>
                  )}
                </div>

                {equipment.technical_sheet.specifications && (
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-2">Specifications</p>
                    <div className="grid grid-cols-2 gap-4">
                      {Object.entries(equipment.technical_sheet.specifications).map(([key, value]) => (
                        <div key={key}>
                          <p className="text-sm text-gray-600">{key}</p>
                          <p className="text-base">{String(value)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {equipment.technical_sheet.notes && (
                  <div>
                    <p className="text-sm font-medium text-gray-600 mb-2">Notes</p>
                    <p className="text-base">{equipment.technical_sheet.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Dependencies Tab */}
        <TabsContent value="dependencies">
          <DependencyManager equipmentId={id!} />
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents">
          <DocumentManager equipmentId={id!} />
        </TabsContent>
      </Tabs>

      {/* Document Viewer Modal */}
      <DocumentViewer
        document={viewingDocument}
        onClose={() => setViewingDocument(null)}
      />
    </div>
  );
}

