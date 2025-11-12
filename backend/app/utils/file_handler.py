"""
File upload and storage utilities
"""
import os
import uuid
from typing import Optional, Tuple
from fastapi import UploadFile, HTTPException, status
import magic
from pathlib import Path

from app.core.config import settings


class FileHandler:
    """Handle file uploads and storage"""
    
    def __init__(self):
        self.storage_path = Path(settings.LOCAL_STORAGE_PATH)
        self.max_file_size = settings.MAX_FILE_SIZE_MB * 1024 * 1024  # Convert to bytes
        self.allowed_types = settings.ALLOWED_FILE_TYPES
        
        # Create storage directory if it doesn't exist
        self.storage_path.mkdir(parents=True, exist_ok=True)
    
    def validate_file(self, file: UploadFile) -> Tuple[bool, Optional[str]]:
        """
        Validate file type and size
        Returns: (is_valid, error_message)
        """
        # Check file size (if possible to get)
        if hasattr(file, 'size') and file.size:
            if file.size > self.max_file_size:
                return False, f"File size exceeds maximum allowed size of {settings.MAX_FILE_SIZE_MB}MB"
        
        # Check content type
        if file.content_type and file.content_type not in self.allowed_types:
            return False, f"File type {file.content_type} is not allowed"
        
        return True, None
    
    async def save_file(
        self,
        file: UploadFile,
        subfolder: str = "documents"
    ) -> Tuple[str, str, int]:
        """
        Save uploaded file to storage
        Returns: (file_path, file_url, file_size)
        """
        # Validate file
        is_valid, error = self.validate_file(file)
        if not is_valid:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=error
            )
        
        # Create subfolder
        subfolder_path = self.storage_path / subfolder
        subfolder_path.mkdir(parents=True, exist_ok=True)
        
        # Generate unique filename
        file_extension = Path(file.filename or "file").suffix
        unique_filename = f"{uuid.uuid4()}{file_extension}"
        file_path = subfolder_path / unique_filename
        
        # Save file
        contents = await file.read()
        file_size = len(contents)
        
        # Check size again
        if file_size > self.max_file_size:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File size exceeds maximum allowed size of {settings.MAX_FILE_SIZE_MB}MB"
            )
        
        with open(file_path, "wb") as f:
            f.write(contents)
        
        # Generate URL (relative to uploads mount point)
        file_url = f"/uploads/{subfolder}/{unique_filename}"
        
        return str(file_path), file_url, file_size
    
    def delete_file(self, file_path: str) -> bool:
        """
        Delete file from storage
        Returns: True if successful, False otherwise
        """
        try:
            if os.path.exists(file_path):
                os.remove(file_path)
                return True
            return False
        except Exception as e:
            print(f"Error deleting file {file_path}: {e}")
            return False
    
    def get_file_mime_type(self, file_path: str) -> str:
        """
        Get MIME type of file using python-magic
        """
        try:
            mime = magic.Magic(mime=True)
            return mime.from_file(file_path)
        except Exception:
            # Fallback to extension-based detection
            extension = Path(file_path).suffix.lower()
            mime_types = {
                '.pdf': 'application/pdf',
                '.png': 'image/png',
                '.jpg': 'image/jpeg',
                '.jpeg': 'image/jpeg',
                '.gif': 'image/gif',
                '.doc': 'application/msword',
                '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                '.xls': 'application/vnd.ms-excel',
                '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            }
            return mime_types.get(extension, 'application/octet-stream')


file_handler = FileHandler()


