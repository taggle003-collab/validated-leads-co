export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string; // ISO
  author: string;
  readingTime: string;
  // Markdown-ish HTML body (kept simple — paragraphs separated by blank lines)
  body: string;
};

export const blogPosts: BlogPost[] = [
  {
    slug: "why-charge-one-dollar-for-waitlists",
    title: "Why charging $1 for your waitlist filters real customers",
    description:
      "A small payment friction is the cheapest market research you can run. Here's why the $1 waitlist works.",
    date: "2026-04-15",
    author: "UserOath Team",
    readingTime: "4 min read",
    body: `Most waitlists are vanity metrics. Free signups feel good, but the day you launch you find out 95% of those emails will never convert.

A $1 payment is a tiny but powerful filter. It costs almost nothing for a real customer, but it instantly removes tire-kickers, bots, and idle browsers from your list.

You also walk away with something free signups never give you: a list of people who have already pulled out their credit card for your idea. That is the strongest possible signal that demand is real.

In short, $1 turns your waitlist into a research tool — not a vanity number.`,
  },
  {
    slug: "validate-your-startup-idea-in-60-seconds",
    title: "Validate your startup idea in 60 seconds",
    description:
      "You don't need a landing page builder, a Stripe account, and a weekend. Here's the fastest validation loop.",
    date: "2026-04-22",
    author: "UserOath Team",
    readingTime: "3 min read",
    body: `Every founder hears "talk to users" and "validate before you build." Few actually do it, because the tooling is slow.

UserOath collapses the whole loop into one minute: create a project, share the link, and watch real signups (and real $1 payments) roll in.

If 50 people pay $1 in a week, you have a business worth building. If nobody pays, you just saved yourself three months of code.`,
  },
  {
    slug: "tire-kickers-vs-real-customers",
    title: "Tire-kickers vs real customers: how to tell the difference",
    description:
      "Not every signup is a customer. Here's how to read the signals from your waitlist before you launch.",
    date: "2026-04-28",
    author: "UserOath Team",
    readingTime: "5 min read",
    body: `Tire-kickers cost you time, support, and worst of all, false confidence. They sign up, they "love the idea," and then they vanish on launch day.

Real customers do three things: they put their card down, they reply when you email them, and they give specific feedback about their pain.

A paid waitlist captures all three signals automatically. Free waitlists capture none of them.`,
  },
];

export const getPostBySlug = (slug: string): BlogPost | undefined =>
  blogPosts.find((p) => p.slug === slug);
