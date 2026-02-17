'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { itemsApi, type Item, type CreateItemData, type UpdateItemData } from '@/lib/api';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2 } from 'lucide-react';
import { TagInput } from '@/components/ui/tag-input';

const categories = [
  { value: 'ELECTRONICS', label: 'Electronics' },
  { value: 'BOOKS', label: 'Books' },
  { value: 'FURNITURE', label: 'Furniture' },
  { value: 'CLOTHING', label: 'Clothing' },
  { value: 'SPORTS', label: 'Sports' },
  { value: 'OTHER', label: 'Other' },
];

export default function MyStuffsPage() {
  const { user, loading: authLoading } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Item | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'ELECTRONICS',
    condition: '',
    tags: [] as string[],
  });

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      fetchItems();
    }
  }, [user]);

  const fetchItems = async () => {
    try {
      setLoading(true);
      const itemsData = await itemsApi.getMy();
      setItems(itemsData);
    } catch (error: any) {
      console.error('Failed to fetch items:', error.message);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (formData.title.trim().length < 5) {
      errors.title = 'Title must be at least 5 characters';
    }
    if (formData.title.trim().length > 100) {
      errors.title = 'Title must be at most 100 characters';
    }
    if (formData.description.length > 1000) {
      errors.description = 'Description must be at most 1000 characters';
    }
    if (!formData.condition.trim()) {
      errors.condition = 'Condition is required';
    }
    if (formData.condition.trim().length > 50) {
      errors.condition = 'Condition must be at most 50 characters';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!validateForm()) return;

    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim() || undefined,
        category: formData.category,
        condition: formData.condition.trim(),
        tags: formData.tags,
      };
      if (editingItem) {
        await itemsApi.update(editingItem.id, payload as UpdateItemData);
      } else {
        await itemsApi.create(payload as CreateItemData);
      }
      fetchItems();
      resetForm();
      setIsAddDialogOpen(false);
      setEditingItem(null);
    } catch (error: any) {
      setFormError(error.message || 'Failed to save item');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await itemsApi.delete(deleteTarget.id);
      fetchItems();
      setDeleteTarget(null);
    } catch (error: any) {
      console.error('Failed to delete item:', error.message);
      setFormError(error.message || 'Failed to delete item');
      setDeleteTarget(null);
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleEdit = (item: Item) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      description: item.description,
      category: item.category,
      condition: item.condition,
      tags: item.tags?.map((t) => t.name) || [],
    });
    setFieldErrors({});
    setFormError('');
    setIsAddDialogOpen(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: 'ELECTRONICS',
      condition: '',
      tags: [],
    });
    setEditingItem(null);
    setFieldErrors({});
    setFormError('');
  };

  const handleDialogClose = () => {
    setIsAddDialogOpen(false);
    resetForm();
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-purple-600">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50/30 via-pink-50/20 to-blue-50/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">My Stuff</h1>
            <p className="text-gray-600">Manage your listed items and start swapping</p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={(open) => { if (!open) handleDialogClose(); else setIsAddDialogOpen(true); }}>
            <DialogTrigger asChild>
              <Button onClick={() => resetForm()} className="shadow-lg shadow-purple-500/30">
                Add New Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{editingItem ? 'Edit Item' : 'Add New Item'}</DialogTitle>
                <DialogDescription>
                  {editingItem ? 'Update your item details' : 'List a new item for swap'}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData({ ...formData, title: e.target.value });
                      if (fieldErrors.title) setFieldErrors({ ...fieldErrors, title: '' });
                    }}
                    placeholder="e.g., Calculus Textbook 4th Edition"
                    className={fieldErrors.title ? 'border-red-400 focus:ring-red-400 focus:border-red-400' : ''}
                  />
                  {fieldErrors.title && (
                    <p className="text-xs text-red-600">{fieldErrors.title}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description <span className="text-gray-400 font-normal">(optional)</span></Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => {
                      setFormData({ ...formData, description: e.target.value });
                      if (fieldErrors.description) setFieldErrors({ ...fieldErrors, description: '' });
                    }}
                    placeholder="Add details about your item..."
                    className={fieldErrors.description ? 'border-red-400 focus:ring-red-400 focus:border-red-400' : ''}
                  />
                  {fieldErrors.description && (
                    <p className="text-xs text-red-600">{fieldErrors.description}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="condition">Condition</Label>
                  <Select
                    value={formData.condition}
                    onValueChange={(value) => {
                      setFormData({ ...formData, condition: value });
                      if (fieldErrors.condition) setFieldErrors({ ...fieldErrors, condition: '' });
                    }}
                  >
                    <SelectTrigger className={fieldErrors.condition ? 'border-red-400 focus:ring-red-400 focus:border-red-400' : ''}>
                      <SelectValue placeholder="Select condition" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="New">New</SelectItem>
                      <SelectItem value="Like New">Like New</SelectItem>
                      <SelectItem value="Good">Good</SelectItem>
                      <SelectItem value="Fair">Fair</SelectItem>
                      <SelectItem value="Poor">Poor</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldErrors.condition && (
                    <p className="text-xs text-red-600">{fieldErrors.condition}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tags">Tags <span className="text-gray-400 font-normal">(optional)</span></Label>
                  <TagInput
                    value={formData.tags}
                    onChange={(tags) => setFormData({ ...formData, tags })}
                  />
                </div>
                {formError && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{formError}</p>}
                <div className="flex gap-2 pt-4">
                  <Button type="submit" className="flex-1">
                    {editingItem ? 'Update' : 'Add'} Item
                  </Button>
                  <Button type="button" variant="outline" onClick={handleDialogClose}>
                    Cancel
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="text-center py-20">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-purple-600 border-r-transparent mb-4"></div>
            <p className="text-gray-600">Loading items...</p>
          </div>
        ) : items.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-7xl mb-6">📦</div>
            <p className="text-xl font-semibold text-gray-900 mb-2">Start your collection</p>
            <p className="text-gray-600 mb-6">List your first item and connect with other students</p>
            <Button onClick={() => setIsAddDialogOpen(true)} size="lg" className="shadow-lg shadow-purple-500/30">
              Add Your First Item
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <Card key={item.id} className="overflow-hidden border-purple-100 bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="aspect-video bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                  <div className="text-6xl">📦</div>
                </div>
                <CardHeader>
                  <div className="flex justify-between items-start gap-2">
                    <CardTitle className="text-lg text-gray-900">{item.title}</CardTitle>
                    <span className="text-xs bg-purple-100 text-purple-700 px-2.5 py-1 rounded-full font-medium whitespace-nowrap">
                      {item.category}
                    </span>
                  </div>
                  {item.description && (
                    <CardDescription className="line-clamp-2">
                      {item.description}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm mb-4">
                    <p className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900">Condition:</span>
                      <span className="text-gray-600">{item.condition}</span>
                    </p>
                    {item.tags && item.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {item.tags.map((tag) => (
                          <span
                            key={tag.id}
                            className="text-xs bg-pink-50 text-pink-600 px-2 py-0.5 rounded-full font-medium"
                          >
                            {tag.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 border-purple-200 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-300"
                      onClick={() => handleEdit(item)}
                    >
                      <Pencil className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="flex-1"
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}>
        <AlertDialogContent className="border-purple-100">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this item?</AlertDialogTitle>
            <AlertDialogDescription>
              You&apos;re about to remove <span className="font-semibold text-foreground">&ldquo;{deleteTarget?.title}&rdquo;</span> from your listings. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteLoading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteLoading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteLoading ? 'Deleting...' : 'Yes, delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
