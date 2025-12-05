import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import {
  FileText,
  Download,
  Trash2,
  Upload,
  FolderOpen,
  Search,
  Grid,
  List,
  File,
  FileSpreadsheet,
  FileArchive,
  Image,
} from 'lucide-react';
import { mockFiles, mockOrganizer } from '@/data/mockData';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { FileItem } from '@/types';

const getFileIcon = (type: string) => {
  if (type.includes('pdf')) return FileText;
  if (type.includes('spreadsheet') || type.includes('excel')) return FileSpreadsheet;
  if (type.includes('zip') || type.includes('archive')) return FileArchive;
  if (type.includes('image')) return Image;
  return File;
};

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

const Files = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  const [files, setFiles] = useState<FileItem[]>(mockFiles);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredFiles = files.filter((file) =>
    file.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    toast.success('File deleted successfully!');
  };

  const handleDownload = (file: FileItem) => {
    // Simulate download
    toast.success(`Downloading ${file.name}...`);
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (uploadedFiles && uploadedFiles.length > 0) {
      const newFiles: FileItem[] = Array.from(uploadedFiles).map((file, index) => ({
        id: `new-${Date.now()}-${index}`,
        name: file.name,
        type: file.type,
        size: file.size,
        url: '#',
        uploadedBy: mockOrganizer,
        createdAt: new Date(),
      }));
      setFiles((prev) => [...newFiles, ...prev]);
      toast.success(`${uploadedFiles.length} file(s) uploaded successfully!`);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Files</h1>
          <p className="text-muted-foreground">
            Manage and download event materials
          </p>
        </div>
        <div>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="hidden"
            onChange={handleUpload}
          />
          <Button onClick={() => fileInputRef.current?.click()}>
            <Upload className="mr-2 h-4 w-4" />
            Upload File
          </Button>
        </div>
      </div>

      {/* Search & View Toggle */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search files..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center rounded-lg border border-border bg-card p-1">
          <Button
            variant={viewMode === 'list' ? 'default' : 'ghost'}
            size="icon-sm"
            onClick={() => setViewMode('list')}
          >
            <List className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'grid' ? 'default' : 'ghost'}
            size="icon-sm"
            onClick={() => setViewMode('grid')}
          >
            <Grid className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Files List/Grid */}
      {filteredFiles.length > 0 ? (
        viewMode === 'list' ? (
          <div className="rounded-xl border border-border bg-card">
            <div className="grid grid-cols-12 gap-4 border-b border-border px-4 py-3 text-sm font-medium text-muted-foreground">
              <div className="col-span-6">Name</div>
              <div className="col-span-2 hidden sm:block">Size</div>
              <div className="col-span-2 hidden md:block">Uploaded</div>
              <div className="col-span-4 sm:col-span-2 text-right">Actions</div>
            </div>
            <div className="divide-y divide-border">
              {filteredFiles.map((file, index) => {
                const Icon = getFileIcon(file.type);
                return (
                  <motion.div
                    key={file.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: index * 0.05 }}
                    className="grid grid-cols-12 items-center gap-4 px-4 py-3 transition-colors hover:bg-accent/50"
                  >
                    <div className="col-span-6 flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-muted">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{file.name}</p>
                        <p className="text-xs text-muted-foreground sm:hidden">
                          {formatFileSize(file.size)}
                        </p>
                      </div>
                    </div>
                    <div className="col-span-2 hidden text-sm text-muted-foreground sm:block">
                      {formatFileSize(file.size)}
                    </div>
                    <div className="col-span-2 hidden text-sm text-muted-foreground md:block">
                      {format(new Date(file.createdAt), 'MMM d, yyyy')}
                    </div>
                    <div className="col-span-4 sm:col-span-2 flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" onClick={() => handleDownload(file)}>
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDelete(file.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredFiles.map((file, index) => {
              const Icon = getFileIcon(file.type);
              return (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ y: -4 }}
                  className="group rounded-xl border border-border bg-card p-4 transition-all hover:shadow-lg"
                >
                  <div className="mb-4 flex h-20 items-center justify-center rounded-lg bg-primary-muted">
                    <Icon className="h-10 w-10 text-primary" />
                  </div>
                  <h3 className="truncate font-medium">{file.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatFileSize(file.size)}
                  </p>
                  <div className="mt-4 flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => handleDownload(file)}>
                      <Download className="mr-2 h-4 w-4" />
                      Download
                    </Button>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDelete(file.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
          <FolderOpen className="mb-4 h-12 w-12 text-muted-foreground/50" />
          <h3 className="text-lg font-semibold">No files found</h3>
          <p className="mt-1 text-muted-foreground">
            {searchQuery
              ? 'Try a different search term'
              : 'Upload files to get started'}
          </p>
        </div>
      )}
    </div>
  );
};

export default Files;
