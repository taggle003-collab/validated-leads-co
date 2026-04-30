import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/landing/Footer";
import { listPublishedPosts, type BlogPost } from "@/lib/blog";
import { Skeleton } from "@/components/ui/skeleton";

const BlogIndex = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "Blog – UserOath";
    const desc =
      "Essays on validating startup ideas, paid waitlists, and turning early demand into real customers.";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", desc);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", "https://useroath.com/blog");
  }, []);

  useEffect(() => {
    (async () => {
      try {
        setPosts(await listPublishedPosts());
      } catch (e) {
        console.error("Failed to load posts", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        <div className="max-w-3xl mx-auto px-6 md:px-10">
          <header className="mb-12">
            <h1 className="text-4xl md:text-5xl font-light tracking-tight text-foreground">
              The <span className="italic text-primary">UserOath</span> blog
            </h1>
            <p className="mt-4 text-muted-foreground text-base md:text-lg">
              Notes on validating ideas, paid waitlists, and finding real demand before you build.
            </p>
          </header>

          {loading ? (
            <div className="space-y-6">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-32 w-full rounded-xl" />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <p className="text-muted-foreground">No posts yet. Check back soon.</p>
          ) : (
            <ul className="space-y-8">
              {posts.map((post) => (
                <li key={post.id} className="border-b border-border pb-8 last:border-0">
                  <Link to={`/blog/${post.slug}`} className="group block">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })
                        : "Draft"}{" "}
                      · {post.readingTime}
                    </p>
                    <h2 className="text-2xl md:text-3xl font-light text-foreground group-hover:text-primary transition-colors">
                      {post.title}
                    </h2>
                    {post.excerpt && (
                      <p className="mt-3 text-muted-foreground leading-relaxed">{post.excerpt}</p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default BlogIndex;
