import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/landing/Footer";
import { getPostBySlug } from "@/lib/blog";
import NotFound from "@/pages/NotFound";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getPostBySlug(slug) : undefined;

  useEffect(() => {
    if (!post) return;
    document.title = `${post.title} – UserOath`;

    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", post.description);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", `https://useroath.com/blog/${post.slug}`);
  }, [post]);

  if (!post) return <NotFound />;

  const paragraphs = post.body.split(/\n\s*\n/);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    author: { "@type": "Organization", name: post.author },
    mainEntityOfPage: `https://useroath.com/blog/${post.slug}`,
    image: "https://useroath.com/og-image.png",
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
              {new Date(post.date).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}{" "}
              · {post.readingTime}
            </p>
            <h1 className="text-3xl md:text-5xl font-light tracking-tight text-foreground leading-tight">
              {post.title}
            </h1>
            <p className="mt-4 text-muted-foreground text-lg">{post.description}</p>
          </header>

          <div className="space-y-6 text-foreground/90 leading-relaxed text-base md:text-lg">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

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
