"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import dynamic from "next/dynamic";
import { OutputData } from "@editorjs/editorjs";

// Dynamically import the editor to avoid SSR issues
const Editor = dynamic(() => import('@/components/admin/BlogPostEditor'), { ssr: false });

const sanitizeEditorData = (content: OutputData): OutputData => {
  const sanitizedBlocks = (content.blocks || [])
    // 1. Filter out any blocks that are not valid objects or are empty
    .filter(block => block && typeof block === 'object' && Object.keys(block).length > 0 && block.type)
    // 2. Map over valid blocks to fix their data structure
    .map(block => {
      const newBlock = { ...block, data: { ...(block.data || {}) } };

      // Ensure paragraphs and headers always have a 'text' property
      if ((newBlock.type === 'paragraph' || newBlock.type === 'header') && typeof newBlock.data.text === 'undefined') {
        newBlock.data.text = '';
      }

      // Ensure lists always have an 'items' array
      if (newBlock.type === 'list') {
        if (!Array.isArray(newBlock.data.items)) {
          newBlock.data.items = [];
        }
        // Ensure every item in the list is a string
        newBlock.data.items = newBlock.data.items.map((item: any) => {
          if (typeof item === 'string') {
            return item;
          }
          if (item && typeof item === 'object' && item.text) {
            return String(item.text);
          }
          return String(item || '');
        });
      }

      // Ensure images have a valid file.url
      if (newBlock.type === 'image' && (!newBlock.data.file || typeof newBlock.data.file.url !== 'string')) {
        // This block is malformed, we can either remove it or provide a placeholder.
        // For saving, it's better to just filter it out. Let's add another filter step.
        return null;
      }

      return newBlock;
    })
    .filter(Boolean); // This removes any null blocks from the array

  return {
    ...content,
    blocks: sanitizedBlocks as any, // Cast because filter(Boolean) correctly types it
  };
};

export default function NewBlogPostPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [coverImagePreview, setCoverImagePreview] = useState("");
  const [isUploadingCover, setIsUploadingCover] = useState(false);
  const [content, setContent] = useState<OutputData>({ blocks: [] });
  const [isPublished, setIsPublished] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const coverPreviewRef = useRef<string | null>(null);

  const handleCoverImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverImageFile(file);
      if (coverPreviewRef.current && coverPreviewRef.current.startsWith('blob:')) {
        URL.revokeObjectURL(coverPreviewRef.current);
      }
      const previewUrl = URL.createObjectURL(file);
      coverPreviewRef.current = previewUrl;
      setCoverImagePreview(previewUrl);
      const formData = new FormData();
      formData.append('file', file);
      setIsUploadingCover(true);
      try {
        const response = await fetch('/api/upload', { method: 'POST', body: formData });
        const result = await response.json();
        if (!response.ok || !result.url) {
          throw new Error(result.error || 'Failed to upload image');
        }
        if (coverPreviewRef.current && coverPreviewRef.current.startsWith('blob:')) {
          URL.revokeObjectURL(coverPreviewRef.current);
        }
        coverPreviewRef.current = null;
        setCoverImagePreview(result.url);
        setCoverImageUrl(result.url);
        toast.success("Cover image uploaded");
      } catch (error: any) {
        if (coverPreviewRef.current && coverPreviewRef.current.startsWith('blob:')) {
          URL.revokeObjectURL(coverPreviewRef.current);
        }
        coverPreviewRef.current = null;
        setCoverImagePreview("");
        setCoverImageUrl("");
        toast.error(error.message || "Failed to upload image");
      } finally {
        setIsUploadingCover(false);
      }
    }
  };

  const handleRemoveCoverImage = () => {
    if (coverPreviewRef.current && coverPreviewRef.current.startsWith('blob:')) {
      URL.revokeObjectURL(coverPreviewRef.current);
    }
    coverPreviewRef.current = null;
    setCoverImagePreview("");
    setCoverImageUrl("");
    setCoverImageFile(null);
  };

  const handleSubmit = async () => {
    if (!title || !excerpt || !coverImageUrl) {
      toast.error("Title, Excerpt, and Cover Image are required.");
      return;
    }
    setIsSubmitting(true);

    try {
      // Sanitize the content before saving it
      const sanitizedContent = sanitizeEditorData(content);

      const response = await fetch('/api/blog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, excerpt, coverImageUrl, content: sanitizedContent, isPublished }),
      });

      if (response.ok) {
        toast.success("Blog post created!");
        router.push('/admin/blog');
      } else {
        const errorData = await response.json();
        toast.error(errorData.error || "Failed to create post.");
      }
    } catch (error) {
      toast.error("An error occurred while creating the post.");
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    return () => {
      if (coverPreviewRef.current && coverPreviewRef.current.startsWith('blob:')) {
        URL.revokeObjectURL(coverPreviewRef.current);
      }
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">New Blog Post</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.push('/admin/blog')}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? 'Saving...' : 'Save Post'}
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Input placeholder="Post Title" value={title} onChange={e => setTitle(e.target.value)} className="text-2xl h-12" />
          <Editor onChange={setContent} />
        </div>
        <div className="space-y-4">
          <div className="p-4 border rounded-lg">
            <Label>Publish</Label>
            <div className="flex items-center space-x-2 mt-2">
              <Switch checked={isPublished} onCheckedChange={setIsPublished} />
              <span>{isPublished ? 'Published' : 'Draft'}</span>
            </div>
          </div>
          <div className="p-4 border rounded-lg space-y-2">
            <Label htmlFor="excerpt">Excerpt</Label>
            <Textarea id="excerpt" placeholder="A short summary of the post" value={excerpt} onChange={e => setExcerpt(e.target.value)} />
          </div>
          <div className="p-4 border rounded-lg space-y-2">
            <Label htmlFor="coverImage">Cover Image</Label>
            <Input id="coverImage" type="file" onChange={handleCoverImageChange} disabled={isUploadingCover} />
            {isUploadingCover && <p className="text-xs text-muted-foreground">Uploading image...</p>}
            {(coverImagePreview || coverImageUrl) && (
              <div className="mt-2 space-y-2">
                <img
                  src={coverImagePreview || coverImageUrl}
                  alt="Blog cover preview"
                  className="rounded-md object-cover w-[200px] h-[100px]"
                />
                <Button type="button" variant="outline" size="sm" onClick={handleRemoveCoverImage}>
                  Remove Image
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}