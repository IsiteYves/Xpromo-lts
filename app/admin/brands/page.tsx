"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Plus, Trash2, Edit, X } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";
import { uploadImage } from "@/lib/cloudinary-client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Brand {
  _id: string;
  name: string;
  logoUrl: string;
}

export default function BrandsAdminPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandLogo, setNewBrandLogo] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>("");
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [editBrandName, setEditBrandName] = useState("");
  const [editBrandLogo, setEditBrandLogo] = useState<File | null>(null);
  const [editLogoPreview, setEditLogoPreview] = useState<string>("");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  useEffect(() => {
    fetchBrands();
  }, []);

  const fetchBrands = async () => {
    setIsLoading(true);
    const response = await fetch('/api/brands');
    const data = await response.json();
    setBrands(data);
    setIsLoading(false);
  };

  const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewBrandLogo(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleAddBrand = async () => {
    if (!newBrandName || !newBrandLogo) {
      toast.error("Brand name and logo are required.");
      return;
    }
    setIsSubmitting(true);
    try {
      const uploadResult = await uploadImage(newBrandLogo);
      if (!uploadResult.url) {
        throw new Error("Logo upload failed.");
      }

      const response = await fetch('/api/brands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newBrandName, logoUrl: uploadResult.url }),
      });
      if (!response.ok) {
        throw new Error("Failed to create brand.");
      }
      toast.success("Brand added successfully!");
      setNewBrandName("");
      setNewBrandLogo(null);
      setLogoPreview("");
      fetchBrands();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditBrand = (brand: Brand) => {
    setEditingBrand(brand);
    setEditBrandName(brand.name);
    setEditLogoPreview(brand.logoUrl);
    setEditBrandLogo(null);
    setIsEditDialogOpen(true);
  };

  const handleEditLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setEditBrandLogo(file);
      setEditLogoPreview(URL.createObjectURL(file));
    }
  };

  const handleUpdateBrand = async () => {
    if (!editingBrand || !editBrandName.trim()) {
      toast.error("Brand name is required.");
      return;
    }
    setIsSubmitting(true);
    try {
      let logoUrl = editingBrand.logoUrl;
      if (editBrandLogo) {
        const uploadResult = await uploadImage(editBrandLogo);
        if (!uploadResult.url) {
          throw new Error("Logo upload failed.");
        }
        logoUrl = uploadResult.url;
      }

      const response = await fetch(`/api/brands/${editingBrand._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editBrandName, logoUrl }),
      });
      if (!response.ok) {
        throw new Error("Failed to update brand.");
      }
      toast.success("Brand updated successfully!");
      setIsEditDialogOpen(false);
      setEditingBrand(null);
      setEditBrandName("");
      setEditBrandLogo(null);
      setEditLogoPreview("");
      fetchBrands();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBrand = async (brandId: string) => {
    setIsDeleting(brandId);
    try {
      const response = await fetch(`/api/brands/${brandId}`, {
        method: 'DELETE',
      });
      if (!response.ok) {
        throw new Error("Failed to delete brand.");
      }
      toast.success("Brand deleted successfully!");
      fetchBrands();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsDeleting(null);
    }
  };

  return (
    <div className="space-y-6 px-4 sm:px-6 md:pl-4 pt-16 md:pt-6 overflow-x-hidden">
      <h1 className="text-2xl sm:text-3xl font-bold">Manage Brands</h1>
      <Card>
        <CardHeader>
          <CardTitle>Add New Brand</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="brandName">Brand Name</Label>
            <Input id="brandName" value={newBrandName} onChange={(e) => setNewBrandName(e.target.value)} placeholder="e.g., Nike" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="brandLogo">Brand Logo</Label>
            <Input id="brandLogo" type="file" accept="image/*" onChange={handleLogoSelect} />
          </div>
          {logoPreview && <Image src={logoPreview} alt="Logo preview" width={100} height={40} className="object-contain border rounded-md p-2" />}
          <Button onClick={handleAddBrand} disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
            Add Brand
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Existing Brands</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Loader2 className="animate-spin" />
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {brands.map((brand) => (
                <div key={brand._id} className="border rounded-lg p-4 flex flex-col items-center justify-center gap-2 relative group">
                  <Image src={brand.logoUrl} alt={brand.name} width={120} height={50} className="object-contain h-12" />
                  <p className="text-sm font-medium">{brand.name}</p>
                  <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => handleEditBrand(brand)}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-destructive hover:text-destructive"
                          disabled={isDeleting === brand._id}
                        >
                          {isDeleting === brand._id ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            <Trash2 className="h-3 w-3" />
                          )}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will permanently delete the brand "{brand.name}". This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteBrand(brand._id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Brand</DialogTitle>
            <DialogDescription>
              Update the brand name and logo.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="editBrandName">Brand Name</Label>
              <Input
                id="editBrandName"
                value={editBrandName}
                onChange={(e) => setEditBrandName(e.target.value)}
                placeholder="e.g., Nike"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="editBrandLogo">Brand Logo (Optional - leave empty to keep current)</Label>
              <Input
                id="editBrandLogo"
                type="file"
                accept="image/*"
                onChange={handleEditLogoSelect}
              />
            </div>
            {editLogoPreview && (
              <Image
                src={editLogoPreview}
                alt="Logo preview"
                width={100}
                height={40}
                className="object-contain border rounded-md p-2"
              />
            )}
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => {
                setIsEditDialogOpen(false);
                setEditingBrand(null);
                setEditBrandName("");
                setEditBrandLogo(null);
                setEditLogoPreview("");
              }}>
                Cancel
              </Button>
              <Button onClick={handleUpdateBrand} disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update Brand"
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}