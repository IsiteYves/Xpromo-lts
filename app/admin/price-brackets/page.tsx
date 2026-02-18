'use client';

import { useState, useEffect } from 'react';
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
import { Plus, Edit, Trash2, MoreHorizontal, Loader2, Database } from 'lucide-react';
import { toast } from 'sonner';

interface PriceBracket {
    _id: string;
    name: string;
    quantity: number;
    price: number;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

const DEFAULT_BRACKETS = [
    { name: '25+', quantity: 25, price: 0 },
    { name: '50+', quantity: 50, price: 0 },
    { name: '100+', quantity: 100, price: 0 },
    { name: '250+', quantity: 250, price: 0 },
    { name: '500+', quantity: 500, price: 0 },
    { name: '1000+', quantity: 1000, price: 0 },
];

export default function PriceBracketsPage() {
    const [brackets, setBrackets] = useState<PriceBracket[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedBracket, setSelectedBracket] = useState<PriceBracket | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        quantity: '',
        price: '',
        isActive: true,
    });

    useEffect(() => {
        fetchBrackets();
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

    const fetchBrackets = async () => {
        try {
            setIsLoading(true);
            const response = await fetch('/api/price-brackets');
            if (!response.ok) throw new Error('Failed to fetch brackets');
            const data = await response.json();
            setBrackets(data);
        } catch (error: any) {
            console.error('Error fetching brackets:', error);
            toast.error('Failed to load price brackets');
        } finally {
            setIsLoading(false);
        }
    };

    const initializeDefaults = async () => {
        setIsSubmitting(true);
        try {
            const promises = DEFAULT_BRACKETS.map((bracket) =>
                fetch('/api/price-brackets', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(bracket),
                })
            );

            const results = await Promise.allSettled(promises);
            const failed = results.filter((r) => r.status === 'rejected').length;

            if (failed === 0) {
                toast.success('Default price brackets initialized successfully');
            } else {
                toast.warning(`Initialized ${DEFAULT_BRACKETS.length - failed} of ${DEFAULT_BRACKETS.length} brackets`);
            }

            fetchBrackets();
        } catch (error: any) {
            console.error('Error initializing defaults:', error);
            toast.error('Failed to initialize default brackets');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleAdd = () => {
        setFormData({
            name: '',
            quantity: '',
            price: '',
            isActive: true,
        });
        setIsAddDialogOpen(true);
    };

    const handleEdit = (bracket: PriceBracket) => {
        setSelectedBracket(bracket);
        setFormData({
            name: bracket.name,
            quantity: bracket.quantity.toString(),
            price: bracket.price.toString(),
            isActive: bracket.isActive,
        });
        setTimeout(() => {
            setIsEditDialogOpen(true);
        }, 100);
    };

    const handleDelete = (bracket: PriceBracket) => {
        setSelectedBracket(bracket);
        setTimeout(() => {
            setIsDeleteDialogOpen(true);
        }, 100);
    };

    const createBracket = async () => {
        if (!formData.name || !formData.quantity || !formData.price) {
            toast.error('Please fill in all required fields');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await fetch('/api/price-brackets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    quantity: parseInt(formData.quantity),
                    price: parseFloat(formData.price),
                    isActive: formData.isActive,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to create bracket');
            }

            toast.success('Price bracket created successfully');
            setFormData({ name: '', quantity: '', price: '', isActive: true });
            setIsAddDialogOpen(false);
            fetchBrackets();
        } catch (error: any) {
            console.error('Error creating bracket:', error);
            toast.error(error.message || 'Failed to create price bracket');
        } finally {
            setIsSubmitting(false);
        }
    };

    const updateBracket = async () => {
        if (!selectedBracket || !formData.name || !formData.quantity || !formData.price) {
            toast.error('Please fill in all required fields');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await fetch(`/api/price-brackets/${selectedBracket._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: formData.name,
                    quantity: parseInt(formData.quantity),
                    price: parseFloat(formData.price),
                    isActive: formData.isActive,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to update bracket');
            }

            toast.success('Price bracket updated successfully');
            setSelectedBracket(null);
            setFormData({ name: '', quantity: '', price: '', isActive: true });
            setIsEditDialogOpen(false);
            fetchBrackets();
        } catch (error: any) {
            console.error('Error updating bracket:', error);
            toast.error(error.message || 'Failed to update price bracket');
        } finally {
            setIsSubmitting(false);
        }
    };

    const deleteBracket = async () => {
        if (!selectedBracket) return;

        setIsSubmitting(true);
        try {
            const response = await fetch(`/api/price-brackets/${selectedBracket._id}`, {
                method: 'DELETE',
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to delete bracket');
            }

            toast.success('Price bracket deleted successfully');
            setSelectedBracket(null);
            setIsDeleteDialogOpen(false);
            fetchBrackets();
        } catch (error: any) {
            console.error('Error deleting bracket:', error);
            toast.error(error.message || 'Failed to delete price bracket');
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
                <h1 className="text-2xl sm:text-3xl font-bold">Price Brackets</h1>
                <div className="flex gap-2">
                    {brackets.length === 0 && (
                        <Button onClick={initializeDefaults} disabled={isSubmitting} variant="outline">
                            <Database className="mr-2 h-4 w-4" />
                            Initialize Defaults
                        </Button>
                    )}
                    <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
                        setIsAddDialogOpen(open);
                        if (!open) {
                            setFormData({ name: '', quantity: '', price: '', isActive: true });
                        }
                    }}>
                        <DialogTrigger asChild>
                            <Button onClick={handleAdd}>
                                <Plus className="mr-2 h-4 w-4" />
                                Add Price Bracket
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Add Price Bracket</DialogTitle>
                                <DialogDescription>
                                    Create a new reusable price bracket
                                </DialogDescription>
                            </DialogHeader>
                            <div className="grid gap-4 py-4">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Name *</label>
                                    <Input
                                        placeholder="e.g., 25+"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Quantity *</label>
                                    <Input
                                        type="number"
                                        placeholder="25"
                                        value={formData.quantity}
                                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-medium">Price *</label>
                                    <Input
                                        type="number"
                                        step="0.01"
                                        placeholder="0.00"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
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
                                <Button onClick={createBracket} disabled={isSubmitting}>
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
            </div>

            <div className="rounded-md border">
                <Table className='bg-white rounded-lg'>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Quantity</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead className="text-center">Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {brackets.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    No price brackets found. Click "Initialize Defaults" to create default brackets or add your first one!
                                </TableCell>
                            </TableRow>
                        ) : (
                            brackets.sort((a, b) => a.quantity - b.quantity).map((bracket) => (
                                <TableRow key={bracket._id}>
                                    <TableCell className="font-medium">{bracket.name}</TableCell>
                                    <TableCell>{bracket.quantity}+</TableCell>
                                    <TableCell>${bracket.price.toFixed(2)}</TableCell>
                                    <TableCell className="text-center">
                                        <Badge variant={bracket.isActive ? 'default' : 'secondary'}>
                                            {bracket.isActive ? 'Active' : 'Inactive'}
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
                                                <DropdownMenuItem onClick={() => handleEdit(bracket)}>
                                                    <Edit className="mr-2 h-4 w-4" />
                                                    Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() => handleDelete(bracket)}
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
                    setSelectedBracket(null);
                    setFormData({ name: '', quantity: '', price: '', isActive: true });
                }
            }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Price Bracket</DialogTitle>
                        <DialogDescription>
                            Update the price bracket details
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
                            <label className="text-sm font-medium">Quantity *</label>
                            <Input
                                type="number"
                                value={formData.quantity}
                                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Price *</label>
                            <Input
                                type="number"
                                step="0.01"
                                value={formData.price}
                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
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
                        <Button onClick={updateBracket} disabled={isSubmitting}>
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
                    setSelectedBracket(null);
                }
            }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete Price Bracket</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete "{selectedBracket?.name}"? This action cannot be undone.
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
                        <Button variant="destructive" onClick={deleteBracket} disabled={isSubmitting}>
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

