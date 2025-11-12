import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, X } from 'lucide-react';

interface DocumentViewerProps {
  document: {
    id: string;
    file_name: string;
    file_url: string;
    file_type: string;
    document_type: string;
  } | null;
  onClose: () => void;
}

export function DocumentViewer({ document, onClose }: DocumentViewerProps) {
  if (!document) return null;

  const fileUrl = document.file_url;
  const isImage = document.file_type.startsWith('image/');
  const isPDF = document.file_type === 'application/pdf';

  const handleDownload = () => {
    window.open(fileUrl, '_blank');
  };

  return (
    <Dialog open={!!document} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>{document.file_name}</DialogTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="mt-4">
          {isImage && (
            <div className="flex justify-center bg-gray-50 rounded-lg p-4">
              <img
                src={fileUrl}
                alt={document.file_name}
                className="max-w-full h-auto max-h-[70vh] object-contain"
              />
            </div>
          )}

          {isPDF && (
            <div className="w-full h-[70vh] border rounded-lg overflow-hidden">
              <iframe
                src={fileUrl}
                className="w-full h-full"
                title={document.file_name}
              />
            </div>
          )}

          {!isImage && !isPDF && (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <p className="text-gray-600 mb-4">
                Preview not available for this file type
              </p>
              <p className="text-sm text-gray-500 mb-4">
                File type: {document.file_type}
              </p>
              <Button onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Download to View
              </Button>
            </div>
          )}
        </div>

        <div className="mt-4 text-sm text-gray-500">
          <p>Type: {document.document_type}</p>
          <p>Format: {document.file_type}</p>
        </div>
      </DialogContent>
    </Dialog>
  );
}


