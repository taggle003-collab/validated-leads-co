import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "What is UserOath and how does it work?",
    answer:
      "UserOath is a waitlist platform that helps creators validate demand before launch. You create a branded waitlist page, share it with your audience, and collect high-intent leads. Users can join for free or pay $1 for priority early access — giving you real data on who is willing to invest in your product.",
  },
  {
    question: "How does the $1 early access work?",
    answer:
      "Creators can enable a paid priority tier on their waitlist. Users who pay $1 get bumped to the top of the list and secure early access when you launch. This small fee acts as a powerful signal of real intent. You keep 90% of every dollar; we take a 10% platform fee.",
  },
  {
    question: "Can I see the emails of my subscribers?",
    answer:
      "No — and that is by design. Subscriber emails are kept private to protect their privacy. When you need to reach your audience, you can send broadcasts directly from your dashboard. We deliver them server-side so your subscribers' contact info is never exposed.",
  },
  {
    question: "When and how do I get paid?",
    answer:
      "Revenue from paid waitlist signups accumulates in your dashboard. You can request a withdrawal once your balance reaches the minimum threshold. Payouts are processed securely via our integrated payment system.",
  },
  {
    question: "Is there a free plan?",
    answer:
      "Yes. You can create a waitlist, collect free signups, and use core features at no cost. The $1 priority tier and some advanced features are available when you are ready to unlock them.",
  },
  {
    question: "Can I use my own custom domain?",
    answer:
      "Yes. You can connect a custom domain or use a subdomain like yourproject.useroath.com so your waitlist feels fully on-brand.",
  },
];

const FaqSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-20 sm:py-28 border-t border-border">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 md:px-10">
        <h2
          className="text-2xl sm:text-3xl md:text-4xl font-light text-center text-foreground mb-12 sm:mb-16"
          style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}
        >
          Frequently asked{" "}
          <span className="italic text-primary glow-text">questions</span>
        </h2>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="border border-border rounded-xl overflow-hidden transition-colors hover:border-primary/30"
            >
              <button
                onClick={() => toggle(i)}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                aria-expanded={openIndex === i}
              >
                <span className="text-sm sm:text-base text-foreground font-medium">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`size-4 text-muted-foreground shrink-0 transition-transform duration-200 ${
                    openIndex === i ? "rotate-180" : ""
                  }`}
                />
              </button>
              <div
                className={`grid transition-all duration-200 ease-out ${
                  openIndex === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-4 text-sm text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
