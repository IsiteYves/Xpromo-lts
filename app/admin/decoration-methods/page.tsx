'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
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
import { Plus, Edit, Trash2, MoreHorizontal, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface DecorationMethod {
    _id: string;
    name: string;
    details?: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export default function DecorationMethodsPage() {
    const [methods, setMethods] = useState<DecorationMethod[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedMethod, setSelectedMethod] = useState<DecorationMethod | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        details: '',
        isActive: true,
    });

    useEffect(() => {
        fetchMethods();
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

    const fetchMethods = async () => {
        try {
            setIsLoading(true);
            const response = await fetch('/api/decoration-methods');
            if (!response.ok) throw new Error('Failed to fetch methods');
            const data = await response.json();
            setMethods(data);
        } catch (error: any) {
            console.error('Error fetching methods:', error);
            toast.error('Failed to load decoration methods');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAdd = () => {
        setFormData({
            name: '',
            details: '',
            isActive: true,
        });
        setIsAddDialogOpen(true);
    };

    const handleEdit = (method: DecorationMethod) => {
        setSelectedMethod(method);
        setFormData({
            name: method.name,
            details: method.details || '',
            isActive: method.isActive,
        });
        setTimeout(() => {
            setIsEditDialogOpen(true);
        }, 100);
    };

    const handleDelete = (method: DecorationMethod) => {
        setSelectedMethod(method);
        setTimeout(() => {
            setIsDeleteDialogOpen(true);
        }, 100);
    };

    const createMethod = async () => {
        if (!formData.name.trim()) {
            toast.error('Please enter a name for the decoration method');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await fetch('/api/decoration-methods', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name.trim(),
                    details: formData.details.trim() || undefined,
                    isActive: formData.isActive,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to create method');
            }

            toast.success('Decoration method created successfully');
            setFormData({ name: '', details: '', isActive: true });
            setIsAddDialogOpen(false);
            fetchMethods();
        } catch (error: any) {
            console.error('Error creating method:', error);
            toast.error(error.message || 'Failed to create decoration method');
        } finally {
            setIsSubmitting(false);
        }
    };

    const updateMethod = async () => {
        if (!selectedMethod || !formData.name.trim()) {
            toast.error('Please enter a name for the decoration method');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await fetch(`/api/decoration-methods/${selectedMethod._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name.trim(),
                    details: formData.details.trim() || undefined,
                    isActive: formData.isActive,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to update method');
            }

            toast.success('Decoration method updated successfully');
            setSelectedMethod(null);
            setFormData({ name: '', details: '', isActive: true });
            setIsEditDialogOpen(false);
            fetchMethods();
        } catch (error: any) {
            console.error('Error updating method:', error);
            toast.error(error.message || 'Failed to update decoration method');
        } finally {
            setIsSubmitting(false);
        }
    };

    const deleteMethod = async () => {
        if (!selectedMethod) return;

        setIsSubmitting(true);
        try {
            const response = await fetch(`/api/decoration-methods/${selectedMethod._id}`, {
                method: 'DELETE',
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to delete method');
            }

            toast.success('Decoration method deleted successfully');
            setSelectedMethod(null);
            setIsDeleteDialogOpen(false);
            fetchMethods();
        } catch (error: any) {
            console.error('Error deleting method:', error);
            toast.error(error.message || 'Failed to delete decoration method');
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
                <h1 className="text-2xl sm:text-3xl font-bold">Decoration Methods</h1>
                <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
                    setIsAddDialogOpen(open);
                    if (!open) {
                        setFormData({ name: '', details: '', isActive: true });
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button onClick={handleAdd}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add Decoration Method
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add Decoration Method</DialogTitle>
                            <DialogDescription>
                                Create a new reusable decoration method
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Name *</label>
                                <Input
                                    placeholder="e.g., Screen Print Per Colour"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Details</label>
                                <Textarea
                                    placeholder="Decoration details..."
                                    value={formData.details}
                                    onChange={(e) => setFormData({ ...formData, details: e.target.value })}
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
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button onClick={createMethod} disabled={isSubmitting}>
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
                <Table className='rounded-lg bg-white'>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Details</TableHead>
                            <TableHead className="text-center">Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {methods.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    No decoration methods found. Add your first one!
                                </TableCell>
                            </TableRow>
                        ) : (
                            methods.map((method) => (
                                <TableRow key={method._id}>
                                    <TableCell className="font-medium">{method.name}</TableCell>
                                    <TableCell className="max-w-xs truncate">{method.details || '-'}</TableCell>
                                    <TableCell className="text-center">
                                        <Badge variant={method.isActive ? 'default' : 'secondary'}>
                                            {method.isActive ? 'Active' : 'Inactive'}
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
                                                <DropdownMenuItem onClick={() => handleEdit(method)}>
                                                    <Edit className="mr-2 h-4 w-4" />
                                                    Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() => handleDelete(method)}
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
                    setSelectedMethod(null);
                    setFormData({ name: '', details: '', isActive: true });
                }
            }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Decoration Method</DialogTitle>
                        <DialogDescription>
                            Update the decoration method details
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
                            <label className="text-sm font-medium">Details</label>
                            <Textarea
                                value={formData.details}
                                onChange={(e) => setFormData({ ...formData, details: e.target.value })}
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
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button onClick={updateMethod} disabled={isSubmitting}>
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
                    setSelectedMethod(null);
                }
            }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Decoration Method</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete "{selectedMethod?.name}"? This action cannot be undone.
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
                        <Button variant="destructive" onClick={deleteMethod} disabled={isSubmitting}>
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

