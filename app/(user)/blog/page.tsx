import { BreadCrumbCustom } from "@/components/BreadCrumpCustom";
import Link from "next/link";
import { connectToDatabase } from "@/lib/mongodb";
import BlogPost from "@/models/BlogPost";

export const dynamic = 'force-dynamic';

async function getPublishedPosts() {
  await connectToDatabase();
  const posts = await BlogPost.find({ isPublished: true }).sort({ publishedAt: -1 });
  return posts;
}

export default async function BlogPage() {
  const posts = await getPublishedPosts();

  return (
    <div className="flex flex-col min-h-screen">
      <section className="py-20 max-w-7xl mx-auto px-4">
        <BreadCrumbCustom currentPage={"BLOG"} previousPages={[{ name: "HOME", url: "/" }]} />
        <h1 className="text-4xl md:text-5xl font-bold text-center text-newprimary mt-5 mb-12">BLOG</h1>

        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map(post => (
              <Link key={post.slug} href={`/blog/${post.slug}`} className="group block">
                <div className="overflow-hidden rounded-lg">
                  <img
                    src={post.coverImageUrl}
                    alt={post.title}
                    className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="mt-4">
                  <p className="text-sm text-gray-500">{new Date(post.publishedAt).toLocaleDateString()}</p>
                  <h2 className="text-xl font-semibold text-newprimary mt-1 group-hover:text-orange-500 transition-colors">{post.title}</h2>
                  <p className="text-gray-600 mt-2 text-sm line-clamp-3">{post.excerpt}</p>
                  <span className="mt-4 inline-block font-bold text-newprimary group-hover:text-orange-500">Read More →</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-16">No blog posts have been published yet. Check back soon!</p>
        )}
      </section>
    </div>
  );
}
