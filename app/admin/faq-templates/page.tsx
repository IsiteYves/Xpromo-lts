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

interface FAQ {
    _id: string;
    question: string;
    answer: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export default function FAQTemplatesPage() {
    const [faqs, setFaqs] = useState<FAQ[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const [selectedFAQ, setSelectedFAQ] = useState<FAQ | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        question: '',
        answer: '',
        isActive: true,
    });

    useEffect(() => {
        fetchFAQs();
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

    const fetchFAQs = async () => {
        try {
            setIsLoading(true);
            const response = await fetch('/api/faq-templates');
            if (!response.ok) throw new Error('Failed to fetch FAQs');
            const data = await response.json();
            setFaqs(data);
        } catch (error: any) {
            console.error('Error fetching FAQs:', error);
            toast.error('Failed to load FAQs');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAdd = () => {
        setFormData({
            question: '',
            answer: '',
            isActive: true,
        });
        setIsAddDialogOpen(true);
    };

    const handleEdit = (faq: FAQ) => {
        setSelectedFAQ(faq);
        setFormData({
            question: faq.question,
            answer: faq.answer,
            isActive: faq.isActive,
        });
        setTimeout(() => {
            setIsEditDialogOpen(true);
        }, 100);
    };

    const handleDelete = (faq: FAQ) => {
        setSelectedFAQ(faq);
        setTimeout(() => {
            setIsDeleteDialogOpen(true);
        }, 100);
    };

    const createFAQ = async () => {
        if (!formData.question || !formData.answer) {
            toast.error('Please fill in all required fields');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await fetch('/api/faq-templates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    question: formData.question,
                    answer: formData.answer,
                    isActive: formData.isActive,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to create FAQ');
            }

            toast.success('FAQ created successfully');
            setFormData({ question: '', answer: '', isActive: true });
            setIsAddDialogOpen(false);
            fetchFAQs();
        } catch (error: any) {
            console.error('Error creating FAQ:', error);
            toast.error(error.message || 'Failed to create FAQ');
        } finally {
            setIsSubmitting(false);
        }
    };

    const updateFAQ = async () => {
        if (!selectedFAQ || !formData.question || !formData.answer) {
            toast.error('Please fill in all required fields');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await fetch(`/api/faq-templates/${selectedFAQ._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    question: formData.question,
                    answer: formData.answer,
                    isActive: formData.isActive,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to update FAQ');
            }

            toast.success('FAQ updated successfully');
            setSelectedFAQ(null);
            setFormData({ question: '', answer: '', isActive: true });
            setIsEditDialogOpen(false);
            fetchFAQs();
        } catch (error: any) {
            console.error('Error updating FAQ:', error);
            toast.error(error.message || 'Failed to update FAQ');
        } finally {
            setIsSubmitting(false);
        }
    };

    const deleteFAQ = async () => {
        if (!selectedFAQ) return;

        setIsSubmitting(true);
        try {
            const response = await fetch(`/api/faq-templates/${selectedFAQ._id}`, {
                method: 'DELETE',
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to delete FAQ');
            }

            toast.success('FAQ deleted successfully');
            setSelectedFAQ(null);
            setIsDeleteDialogOpen(false);
            fetchFAQs();
        } catch (error: any) {
            console.error('Error deleting FAQ:', error);
            toast.error(error.message || 'Failed to delete FAQ');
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
        <div className="space-y-6 px-4 sm:px-6 md:pl-4 pt-16 md:pt-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <h1 className="text-2xl sm:text-3xl font-bold">FAQ Templates</h1>
                <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
                    setIsAddDialogOpen(open);
                    if (!open) {
                        setFormData({ question: '', answer: '', isActive: true });
                    }
                }}>
                    <DialogTrigger asChild>
                        <Button onClick={handleAdd}>
                            <Plus className="mr-2 h-4 w-4" />
                            Add FAQ
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add FAQ Template</DialogTitle>
                            <DialogDescription>
                                Create a new reusable FAQ that can be used across products
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Question *</label>
                                <Input
                                    placeholder="Enter the question"
                                    value={formData.question}
                                    onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Answer *</label>
                                <Textarea
                                    placeholder="Enter the answer"
                                    value={formData.answer}
                                    onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                                    className="min-h-[100px]"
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
                            <Button onClick={createFAQ} disabled={isSubmitting}>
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
                            <TableHead>Question</TableHead>
                            <TableHead className="hidden md:table-cell">Answer</TableHead>
                            <TableHead className="text-center">Status</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {faqs.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center md:col-span-4">
                                    No FAQs found. Add your first one!
                                </TableCell>
                            </TableRow>
                        ) : (
                            faqs.map((faq) => (
                                <TableRow key={faq._id}>
                                    <TableCell className="font-medium max-w-md">{faq.question}</TableCell>
                                    <TableCell className="hidden md:table-cell max-w-lg truncate">{faq.answer}</TableCell>
                                    <TableCell className="text-center">
                                        <Badge variant={faq.isActive ? 'default' : 'secondary'}>
                                            {faq.isActive ? 'Active' : 'Inactive'}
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
                                                <DropdownMenuItem onClick={() => handleEdit(faq)}>
                                                    <Edit className="mr-2 h-4 w-4" />
                                                    Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() => handleDelete(faq)}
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
                    setSelectedFAQ(null);
                    setFormData({ question: '', answer: '', isActive: true });
                }
            }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit FAQ Template</DialogTitle>
                        <DialogDescription>
                            Update the FAQ details
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Question *</label>
                            <Input
                                value={formData.question}
                                onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Answer *</label>
                            <Textarea
                                value={formData.answer}
                                onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                                className="min-h-[100px]"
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
                            onClick={() => {
                                setIsEditDialogOpen(false);
                                setSelectedFAQ(null);
                                setFormData({ question: '', answer: '', isActive: true });
                            }}
                            disabled={isSubmitting}
                        >
                            Cancel
                        </Button>
                        <Button onClick={updateFAQ} disabled={isSubmitting}>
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
                    setSelectedFAQ(null);
                }
            }}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete FAQ Template</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to delete this FAQ? This action cannot be undone.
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
                        <Button variant="destructive" onClick={deleteFAQ} disabled={isSubmitting}>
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

