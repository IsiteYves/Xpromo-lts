import { NextRequest, NextResponse } from 'next/server';
import BlogPost from '@/models/BlogPost';
import { connectToDatabase } from '@/lib/mongodb';
import slugify from 'slugify';

// GET a single blog post by slug
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  await connectToDatabase();
  const { slug } = await params;
  const post = await BlogPost.findOne({ slug });
  if (!post) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }
  return NextResponse.json(post);
}

// PATCH/PUT to update a blog post
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  await connectToDatabase();
  const body = await req.json();
  const { title, ...updateData } = body;
  const { slug } = await params;

  if (title) {
    updateData.slug = slugify(title, { lower: true, strict: true, remove: /[*+~.()'"!:@]/g });
    updateData.title = title;
  }

  const updatedPost = await BlogPost.findOneAndUpdate({ slug }, updateData, { new: true });
  if (!updatedPost) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }
  return NextResponse.json(updatedPost);
}

// PUT to update a blog post (alternative method)
export async function PUT(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  await connectToDatabase();
  const body = await req.json();
  const { title, ...updateData } = body;
  const { slug } = await params;

  if (title) {
    updateData.slug = slugify(title, { lower: true, strict: true, remove: /[*+~.()'"!:@]/g });
    updateData.title = title;
  }

  const updatedPost = await BlogPost.findOneAndUpdate({ slug }, updateData, { new: true });
  if (!updatedPost) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }
  return NextResponse.json(updatedPost);
}

// DELETE a blog post
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  await connectToDatabase();
  const { slug } = await params;
  const deletedPost = await BlogPost.findOneAndDelete({ slug });
  if (!deletedPost) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }
  return NextResponse.json({ message: 'Post deleted successfully' });
}