import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DocumentViewer } from '@/components/equipment/DocumentViewer';
import { Upload, File as FileIcon, Trash2, Download, Calendar, AlertTriangle, Eye } from 'lucide-react';
import { format, isPast, parseISO } from 'date-fns';
import type { Document, DocumentType } from '@/types';

// For local dev, use relative paths (vite proxy handles it). For production, use full API URL.
const API_BASE_URL = import.meta.env.VITE_API_URL ?? '';

interface DocumentManagerProps {
  equipmentId: string;
  compact?: boolean;
}

export function DocumentManager({ equipmentId, compact = false }: DocumentManagerProps) {
  const queryClient = useQueryClient();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [documentType, setDocumentType] = useState<string>('OTHER');
  const [description, setDescription] = useState('');
  const [validityDate, setValidityDate] = useState('');
  const [isSensitive, setIsSensitive] = useState(false);
  const [tags, setTags] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [viewingDocument, setViewingDocument] = useState<any>(null);

  // Fetch documents
  const { data: documentsData, isLoading } = useQuery({
    queryKey: ['documents', equipmentId],
    queryFn: () => api.getDocuments(equipmentId),
  });

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: (data: { file: File; metadata: any }) =>
      api.uploadDocument(equipmentId, data.file, data.metadata),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', equipmentId] });
      setSelectedFile(null);
      setDescription('');
      setValidityDate('');
      setTags('');
      setDocumentType('OTHER');
      setIsSensitive(false);
    },
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (documentId: string) => api.deleteDocument(equipmentId, documentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', equipmentId] });
    },
  });

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    try {
      await uploadMutation.mutateAsync({
        file: selectedFile,
        metadata: {
          document_type: documentType,
          description: description || undefined,
          is_sensitive: isSensitive,
          validity_date: validityDate || undefined,
          tags: tags || undefined,
        },
      });
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const getDocumentTypeColor = (type: string): string => {
    const colors: Record<string, string> = {
      MANUAL: 'bg-blue-100 text-blue-800',
      CERTIFICATION: 'bg-green-100 text-green-800',
      WARRANTY: 'bg-purple-100 text-purple-800',
      PHOTO: 'bg-yellow-100 text-yellow-800',
      INSPECTION_REPORT: 'bg-orange-100 text-orange-800',
      OTHER: 'bg-gray-100 text-gray-800',
    };
    return colors[type] || colors.OTHER;
  };

  const isExpired = (validityDate?: string): boolean => {
    if (!validityDate) return false;
    try {
      return isPast(parseISO(validityDate));
    } catch {
      return false;
    }
  };

  const documents = documentsData?.items || [];

  return (
    <>
      <div className="space-y-6">
        {/* Upload Section */}
        {!compact && <Card>
        <CardHeader>
          <CardTitle>Upload Document</CardTitle>
          <CardDescription>
            Add manuals, certifications, warranties, or other documents
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label htmlFor="file">File</Label>
              <Input
                id="file"
                type="file"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.xls,.xlsx"
              />
              {selectedFile && (
                <p className="text-sm text-gray-600">
                  Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="document-type">Document Type</Label>
                <Select value={documentType} onValueChange={setDocumentType}>
                  <SelectTrigger id="document-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MANUAL">Manual</SelectItem>
                    <SelectItem value="CERTIFICATION">Certification</SelectItem>
                    <SelectItem value="WARRANTY">Warranty</SelectItem>
                    <SelectItem value="PHOTO">Photo</SelectItem>
                    <SelectItem value="INSPECTION_REPORT">Inspection Report</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="validity-date">Validity Date (Optional)</Label>
                <Input
                  id="validity-date"
                  type="date"
                  value={validityDate}
                  onChange={(e) => setValidityDate(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Input
                id="description"
                type="text"
                placeholder="Brief description of the document"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags (Optional)</Label>
              <Input
                id="tags"
                type="text"
                placeholder="tag1, tag2, tag3"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                id="sensitive"
                type="checkbox"
                checked={isSensitive}
                onChange={(e) => setIsSensitive(e.target.checked)}
                className="rounded border-gray-300"
              />
              <Label htmlFor="sensitive" className="cursor-pointer">
                Mark as sensitive (restricted access)
              </Label>
            </div>

            <Button
              onClick={handleUpload}
              disabled={!selectedFile || isUploading}
              className="w-full"
            >
              <Upload className="h-4 w-4 mr-2" />
              {isUploading ? 'Uploading...' : 'Upload Document'}
            </Button>
          </div>
        </CardContent>
      </Card>}

        {/* Documents List */}
        <Card>
        <CardHeader>
          <CardTitle>Documents ({documents.length})</CardTitle>
          <CardDescription>Uploaded files and documentation</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <p className="text-gray-500 text-center py-8">Loading documents...</p>
          )}

          {!isLoading && documents.length === 0 && (
            <p className="text-gray-500 text-center py-8">No documents uploaded yet</p>
          )}

          {!isLoading && documents.length > 0 && (
            <div className="space-y-3">
              {documents.map((doc: any) => (
                <div
                  key={doc.id}
                  className="flex items-start justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer transition-all"
                  onClick={() => setViewingDocument(doc)}
                >
                  <div className="flex items-start gap-3 flex-1">
                    <FileIcon className="h-5 w-5 text-gray-400 mt-1" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium truncate">{doc.file_name}</p>
                        <Badge className={getDocumentTypeColor(doc.document_type)}>
                          {doc.document_type}
                        </Badge>
                        {doc.is_sensitive && (
                          <Badge variant="destructive">Sensitive</Badge>
                        )}
                      </div>
                      
                      {doc.description && (
                        <p className="text-sm text-gray-600 mb-1">{doc.description}</p>
                      )}
                      
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>{formatFileSize(doc.file_size)}</span>
                        <span>Uploaded {format(parseISO(doc.uploaded_at), 'MMM d, yyyy')}</span>
                        {doc.validity_date && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Valid until {format(parseISO(doc.validity_date), 'MMM d, yyyy')}
                            {isExpired(doc.validity_date) && (
                              <AlertTriangle className="h-3 w-3 text-red-500 ml-1" />
                            )}
                          </span>
                        )}
                      </div>
                      
                      {doc.tags && (
                        <div className="flex gap-1 mt-2">
                          {doc.tags.split(',').map((tag: string, idx: number) => (
                            <span key={idx} className="text-xs bg-gray-100 px-2 py-1 rounded">
                              {tag.trim()}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setViewingDocument(doc);
                      }}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(`${API_BASE_URL}${doc.file_url}`, '_blank');
                      }}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm('Are you sure you want to delete this document?')) {
                          deleteMutation.mutate(doc.id);
                        }
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
      </div>

      {/* Document Viewer Modal */}
      <DocumentViewer
        document={viewingDocument}
        onClose={() => setViewingDocument(null)}
      />
    </>
  );
}

