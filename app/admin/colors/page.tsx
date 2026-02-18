'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Plus, Edit, Trash2, MoreHorizontal, Loader2, Upload, X, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import Image from 'next/image';

interface ColorImage {
  url: string;
  altText?: string;
  position?: number;
}

interface Color {
  _id: string;
  name: string;
  hexCode: string;
  images: ColorImage[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export default function ColorsPage() {
  const [colors, setColors] = useState<Color[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState<Color | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const editImageInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: '',
    hexCode: '',
    images: [] as ColorImage[],
    isActive: true,
  });

  useEffect(() => {
    fetchColors();
  }, []);

  useEffect(() => {
    if (!isEditDialogOpen && !isDeleteDialogOpen && !isAddDialogOpen) {
      const cleanup = () => {
        document.body.style.pointerEvents = '';
        document.body.style.overflow = '';
        const inertElements = document.querySelectorAll('[inert]');
        inertElements.forEach(el => el.removeAttribute('inert'));
      };
      const timeoutId = setTimeout(cleanup, 200);
      return () => clearTimeout(timeoutId);
    }
  }, [isEditDialogOpen, isDeleteDialogOpen, isAddDialogOpen]);

  const fetchColors = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/colors');
      if (!response.ok) throw new Error('Failed to fetch colors');
      const data = await response.json();
      setColors(data);
    } catch (error: any) {
      console.error('Error fetching colors:', error);
      toast.error('Failed to load colors');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const uploadFormData = new FormData();
      uploadFormData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: uploadFormData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload image');
      }

      const newImage: ColorImage = {
        url: data.url,
        altText: file.name,
        position: formData.images.length,
      };

      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, newImage],
      }));

      toast.success('Image uploaded successfully');
    } catch (error: any) {
      console.error('Error uploading image:', error);
      toast.error(error.message || 'Failed to upload image');
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleAdd = () => {
    setFormData({
      name: '',
      hexCode: '',
      images: [],
      isActive: true,
    });
    setIsAddDialogOpen(true);
  };

  const handleEdit = (color: Color) => {
    setSelectedColor(color);
    setFormData({
      name: color.name,
      hexCode: color.hexCode,
      images: color.images || [],
      isActive: color.isActive,
    });
    setTimeout(() => {
      setIsEditDialogOpen(true);
    }, 100);
  };

  const handleDelete = (color: Color) => {
    setSelectedColor(color);
    setTimeout(() => {
      setIsDeleteDialogOpen(true);
    }, 100);
  };

  const createColor = async () => {
    if (!formData.name || !formData.hexCode) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/colors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          hexCode: formData.hexCode,
          images: formData.images,
          isActive: formData.isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to create color');
      }

      toast.success('Color created successfully');
      setFormData({ name: '', hexCode: '', images: [], isActive: true });
      setIsAddDialogOpen(false);
      fetchColors();
    } catch (error: any) {
      console.error('Error creating color:', error);
      toast.error(error.message || 'Failed to create color');
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateColor = async () => {
    if (!selectedColor || !formData.name || !formData.hexCode) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/colors/${selectedColor._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          hexCode: formData.hexCode,
          images: formData.images,
          isActive: formData.isActive,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update color');
      }

      toast.success('Color updated successfully');
      setSelectedColor(null);
      setFormData({ name: '', hexCode: '', images: [], isActive: true });
      setIsEditDialogOpen(false);
      fetchColors();
    } catch (error: any) {
      console.error('Error updating color:', error);
      toast.error(error.message || 'Failed to update color');
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteColor = async () => {
    if (!selectedColor) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/colors/${selectedColor._id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to delete color');
      }

      toast.success('Color deleted successfully');
      setSelectedColor(null);
      setIsDeleteDialogOpen(false);
      fetchColors();
    } catch (error: any) {
      console.error('Error deleting color:', error);
      toast.error(error.message || 'Failed to delete color');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 px-4 sm:px-6 md:pl-4 pt-16 md:pt-6 overflow-x-hidden">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold">Colors</h1>
        <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
          setIsAddDialogOpen(open);
          if (!open) {
            setFormData({ name: '', hexCode: '', images: [], isActive: true });
          }
        }}>
          <DialogTrigger asChild>
            <Button onClick={handleAdd}>
              <Plus className="mr-2 h-4 w-4" />
              Add Color
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Color</DialogTitle>
              <DialogDescription>
                Create a new reusable color
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name *</label>
                <Input
                  placeholder="e.g., Red"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Hex Code *</label>
                <div className="flex gap-2">
                  <Input
                    placeholder="#FF0000"
                    value={formData.hexCode}
                    onChange={(e) => setFormData({ ...formData, hexCode: e.target.value })}
                    className="flex-1"
                  />
                  <div
                    className="w-12 h-10 rounded border"
                    style={{
                      backgroundColor: formData.hexCode || '#FFFFFF',
                      borderColor: (formData.hexCode?.toLowerCase() === '#ffffff' || formData.hexCode?.toLowerCase() === '#fff' || !formData.hexCode) ? '#ccc' : undefined
                    }}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Images</label>
                <div className="grid grid-cols-4 gap-2">
                  {formData.images.map((img, index) => (
                    <div key={index} className="relative w-full aspect-square border rounded">
                      <Image src={img.url} alt={img.altText || ''} fill className="object-cover rounded" />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-1 right-1 h-6 w-6"
                        onClick={() => removeImage(index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                  {formData.images.length < 4 && (
                    <button
                      type="button"
                      onClick={() => imageInputRef.current?.click()}
                      className="w-full aspect-square border-2 border-dashed rounded flex items-center justify-center hover:bg-gray-50"
                      disabled={isUploading}
                    >
                      {isUploading ? (
                        <Loader2 className="h-6 w-6 animate-spin" />
                      ) : (
                        <Upload className="h-6 w-6" />
                      )}
                    </button>
                  )}
                </div>
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4"
                />
                <label htmlFor="isActive" className="text-sm font-medium">
                  Active
                </label>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsAddDialogOpen(false)}
                disabled={isSubmitting || isUploading}
              >
                Cancel
              </Button>
              <Button onClick={createColor} disabled={isSubmitting || isUploading}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border">
        <Table className='bg-white rounded-lg'>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">Hex Code</TableHead>
              <TableHead>Preview</TableHead>
              <TableHead>Images</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {colors.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center md:col-span-6">
                  No colors found. Add your first one!
                </TableCell>
              </TableRow>
            ) : (
              colors.map((color) => (
                <TableRow key={color._id}>
                  <TableCell className="font-medium">{color.name}</TableCell>
                  <TableCell className="hidden md:table-cell">{color.hexCode}</TableCell>
                  <TableCell>
                    <div
                      className="w-8 h-8 rounded border"
                      style={{
                        backgroundColor: color.hexCode,
                        borderColor: color.hexCode?.toLowerCase() === '#ffffff' || color.hexCode?.toLowerCase() === '#fff' ? '#ccc' : undefined
                      }}
                    />
                  </TableCell>
                  <TableCell>{color.images?.length || 0}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant={color.isActive ? 'default' : 'secondary'}>
                      {color.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleEdit(color)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDelete(color)}
                          className="text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
        setIsEditDialogOpen(open);
        if (!open) {
          setSelectedColor(null);
          setFormData({ name: '', hexCode: '', images: [], isActive: true });
        }
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Color</DialogTitle>
            <DialogDescription>
              Update the color details
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name *</label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Hex Code *</label>
              <div className="flex gap-2">
                <Input
                  value={formData.hexCode}
                  onChange={(e) => setFormData({ ...formData, hexCode: e.target.value })}
                  className="flex-1"
                />
                <div
                  className="w-12 h-10 rounded border"
                  style={{ backgroundColor: formData.hexCode || '#FFFFFF' }}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Images</label>
              <div className="grid grid-cols-4 gap-2">
                {formData.images.map((img, index) => (
                  <div key={index} className="relative w-full aspect-square border rounded">
                    <Image src={img.url} alt={img.altText || ''} fill className="object-cover rounded" />
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-1 right-1 h-6 w-6"
                      onClick={() => removeImage(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
                {formData.images.length < 4 && (
                  <button
                    type="button"
                    onClick={() => editImageInputRef.current?.click()}
                    className="w-full aspect-square border-2 border-dashed rounded flex items-center justify-center hover:bg-gray-50"
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : (
                      <Upload className="h-6 w-6" />
                    )}
                  </button>
                )}
              </div>
              <input
                ref={editImageInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="editIsActive"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="w-4 h-4"
              />
              <label htmlFor="editIsActive" className="text-sm font-medium">
                Active
              </label>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              disabled={isSubmitting || isUploading}
            >
              Cancel
            </Button>
            <Button onClick={updateColor} disabled={isSubmitting || isUploading}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isDeleteDialogOpen} onOpenChange={(open) => {
        setIsDeleteDialogOpen(open);
        if (!open) {
          setSelectedColor(null);
        }
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Color</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedColor?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsDeleteDialogOpen(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={deleteColor} disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
