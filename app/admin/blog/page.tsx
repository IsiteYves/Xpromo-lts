"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Plus, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Post {
  _id: string;
  title: string;
  slug: string;
  isPublished: boolean;
  publishedAt: string;
}

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setIsLoading(true);
    const response = await fetch('/api/blog');
    const data = await response.json();
    setPosts(data);
    setIsLoading(false);
  };

  const handleDelete = async (slug: string) => {
    if (confirm("Are you sure you want to delete this post?")) {
      await fetch(`/api/blog/${slug}`, { method: 'DELETE' });
      toast.success("Post deleted.");
      fetchPosts();
    }
  };

  return (
    <div className="space-y-6 px-4 sm:px-6 md:pl-4 pt-16 md:pt-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold">Manage Blog</h1>
        <Button asChild>
          <Link href="/admin/blog/new">
            <Plus className="mr-2 h-4 w-4" /> New Post
          </Link>
        </Button>
      </div>
      <Card>
        <CardHeader><CardTitle>All Blog Posts</CardTitle></CardHeader>
        <CardContent>
          {isLoading ? <Loader2 className="animate-spin" /> : (
            <div className="space-y-4">
              {posts.map(post => (
                <div key={post._id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 border rounded-lg">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold break-words">{post.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      {post.isPublished ? 'Published' : 'Draft'} on {new Date(post.publishedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <Button variant="outline" size="sm" asChild className="flex-1 sm:flex-initial">
                      <Link href={`/admin/blog/edit/${post.slug}`}><Edit className="h-4 w-4 mr-2" /> Edit</Link>
                    </Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete(post.slug)} className="flex-1 sm:flex-initial">
                      <Trash2 className="h-4 w-4 mr-2" /> Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}