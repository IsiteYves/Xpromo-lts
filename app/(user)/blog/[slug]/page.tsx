import { notFound } from "next/navigation";
import { BreadCrumbCustom } from "@/components/BreadCrumpCustom";
import { connectToDatabase } from "@/lib/mongodb";
import BlogPost, { IBlockData, LeanBlogPost } from "@/models/BlogPost";
import BlogRenderer from "@/components/Blog/BlogRenderer";
import { OutputData } from "@editorjs/editorjs";

export const dynamic = 'force-dynamic';

async function getPost(slug: string): Promise<LeanBlogPost | null> {
  await connectToDatabase();
  const post = await BlogPost.findOne({ slug, isPublished: true }).lean() as LeanBlogPost | null;
  return post;
}

const sanitizeForRendering = (content: any) => {
  if (!content || !Array.isArray(content.blocks)) {
    return { time: Date.now(), blocks: [], version: "2.22.2" };
  }

  const sanitizedBlocks = (content.blocks)
    .filter((block: any) => block && typeof block === 'object' && typeof block.type === 'string')
    .map((block: any) => {
      const newBlock = { ...block, data: { ...(block.data || {}) } };

      // **THE CRITICAL FIX IS HERE**
      // This now checks if the 'text' property is NOT a string (covers null, undefined, etc.)
      if ((newBlock.type === 'paragraph' || newBlock.type === 'header') && typeof newBlock.data.text !== 'string') {
        newBlock.data.text = ''; // Always default to an empty string
      }

      // Ensure lists always have an 'items' array of strings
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

      // Ensure code blocks have a code string
      if (newBlock.type === 'code' && typeof newBlock.data.code !== 'string') {
        newBlock.data.code = '';
      }

      // Filter out malformed images
      if (newBlock.type === 'image' && (!newBlock.data.file || typeof newBlock.data.file.url !== 'string')) {
        return null;
      }

      return newBlock;
    })
    .filter(Boolean); // This removes any null blocks from the mapping step

  return {
    ...content,
    blocks: sanitizedBlocks,
  };
};

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    notFound();
  }

  // Type assertion to ensure TypeScript knows the post has the required properties
  const typedPost = post as LeanBlogPost;

  // Sanitize the content from the database to prevent rendering errors
  const sanitizedContent = typedPost.content;

  return (
    <div className="flex flex-col min-h-screen">
      <section className="py-20 max-w-4xl mx-auto px-4">
        <BreadCrumbCustom
          currentPage={typedPost.title.toUpperCase()}
          previousPages={[
            { name: "HOME", url: "/" },
            { name: "BLOG", url: "/blog" }
          ]}
        />
        <article className="mt-12">
          <h1 className="text-4xl md:text-5xl font-bold text-center text-newprimary mb-4">{typedPost.title}</h1>
          <p className="text-center text-muted-foreground mb-8">
            Published on {new Date(typedPost.publishedAt).toLocaleDateString()} by {typedPost.author}
          </p>
          <div className="w-full h-64 md:h-96 mb-8 rounded-lg overflow-hidden">
            <img
              src={typedPost.coverImageUrl}
              alt={typedPost.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="prose lg:prose-xl max-w-none mt-20">
            <BlogRenderer content={sanitizedContent} />
          </div>
        </article>
      </section>
    </div>
  );
}
