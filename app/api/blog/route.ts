import { NextRequest, NextResponse } from 'next/server';
import BlogPost from '@/models/BlogPost';
import { connectToDatabase } from '@/lib/mongodb';
import slugify from 'slugify';

// GET all blog posts
export async function GET(req: NextRequest) {
  await connectToDatabase();
  const posts = await BlogPost.find({}).sort({ publishedAt: -1 });
  return NextResponse.json(posts);
}

// POST a new blog post
export async function POST(req: NextRequest) {
  await connectToDatabase();
  const body = await req.json();
  const { title, content, excerpt, coverImageUrl, author, isPublished } = body;

  if (!title || !content || !excerpt || !coverImageUrl) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const slug = slugify(title, { lower: true, strict: true, remove: /[*+~.()'"!:@]/g });

  const newPost = new BlogPost({
    title,
    slug,
    excerpt,
    coverImageUrl,
    content,
    author,
    isPublished,
    publishedAt: new Date(),
  });

  await newPost.save();
  return NextResponse.json(newPost, { status: 201 });
}