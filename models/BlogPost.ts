import mongoose, { Document, Schema } from 'mongoose';

// Interface for Editor.js block data
export interface IBlockData {
  id?: string;
  type: string;
  data: any;
}

// Main BlogPost interface
export interface IBlogPost extends Document {
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string;
  content: {
    time: number;
    blocks: IBlockData[];
    version: string;
  };
  author: string;
  publishedAt: Date;
  isPublished: boolean;
}

// Lean version of BlogPost for queries using .lean()
export type LeanBlogPost = Omit<IBlogPost, keyof Document> & {
  _id: mongoose.Types.ObjectId;
  __v: number;
  createdAt: Date;
  updatedAt: Date;
};

const BlogPostSchema = new Schema<IBlogPost>(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    excerpt: { type: String, required: true, trim: true },
    coverImageUrl: { type: String, required: true },
    content: {
      time: { type: Number },
      blocks: { type: [Object], required: true },
      version: { type: String },
    },
    author: { type: String, required: true, default: 'Xpromo Team' },
    publishedAt: { type: Date, default: Date.now },
    isPublished: { type: Boolean, default: false },
  },
  {
    timestamps: true,
  }
);

const BlogPost = mongoose.models.BlogPost || mongoose.model<IBlogPost>('BlogPost', BlogPostSchema);

export default BlogPost;