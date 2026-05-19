import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import DOMPurify from "dompurify";
import Navbar from "@/components/Navbar";
import Footer from "@/components/landing/Footer";
import { getPostBySlug, type BlogPost as BlogPostType } from "@/lib/blog";
import NotFound from "@/pages/NotFound";
import { Skeleton } from "@/components/ui/skeleton";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPostType | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) return;
    (async () => {
      try {
        const p = await getPostBySlug(slug);
        setPost(p && p.status === "published" ? p : null);
      } catch (e) {
        console.error(e);
        setPost(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [slug]);

  useEffect(() => {
    if (!post) return;
    document.title = `${post.title} – UserOath`;

    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", post.excerpt || post.title);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", `https://useroath.com/blog/${post.slug}`);

    const setMeta = (selector: string, attr: string, name: string, content: string) => {
      let el = document.querySelector(selector);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, name);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };
    const url = `https://useroath.com/blog/${post.slug}`;
    const image = post.coverImageUrl || "https://useroath.com/og-image.png";
    setMeta('meta[property="og:title"]', "property", "og:title", post.title);
    setMeta('meta[property="og:description"]', "property", "og:description", post.excerpt || post.title);
    setMeta('meta[property="og:type"]', "property", "og:type", "article");
    setMeta('meta[property="og:url"]', "property", "og:url", url);
    setMeta('meta[property="og:image"]', "property", "og:image", image);
    setMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", post.title);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", post.excerpt || post.title);
    setMeta('meta[name="twitter:image"]', "name", "twitter:image", image);
  }, [post]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 pb-16">
          <div className="max-w-2xl mx-auto px-6 md:px-10 space-y-4">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!post) return <NotFound />;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    author: { "@type": "Organization", name: post.authorName },
    mainEntityOfPage: `https://useroath.com/blog/${post.slug}`,
    image: post.coverImageUrl || "https://useroath.com/og-image.png",
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        <article className="max-w-2xl mx-auto px-6 md:px-10">
          <Link
            to="/blog"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Back to blog
          </Link>

          <header className="mt-6 mb-10">
            <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">
              {post.publishedAt
                ? new Date(post.publishedAt).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : ""}{" "}
              · {post.readingTime}
            </p>
            <h1 className="text-3xl md:text-5xl font-light tracking-tight text-foreground leading-tight">
              {post.title}
            </h1>
            {post.excerpt && (
              <p className="mt-4 text-muted-foreground text-lg">{post.excerpt}</p>
            )}
          </header>

          {post.coverImageUrl && (
            <img
              src={post.coverImageUrl}
              alt={post.title}
              className="w-full rounded-xl border border-border mb-10"
              loading="lazy"
            />
          )}

          <div
            className="prose prose-invert max-w-none prose-headings:font-serif prose-a:text-primary prose-strong:text-foreground prose-blockquote:border-l-primary"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.bodyHtml) }}
          />

          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
        </article>
      </main>
      <Footer />
    </div>
  );
};

export default BlogPost;
