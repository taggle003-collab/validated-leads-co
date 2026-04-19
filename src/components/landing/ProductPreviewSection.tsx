import { useInView } from "@/hooks/useInView";
import waitlistPreview from "@/assets/waitlist-preview.webp";
import dashboardPreview from "@/assets/dashboard-preview.webp";

const ProductPreviewSection = () => {
  const { ref: a, isVisible: aIn } = useInView(0.2);
  const { ref: b, isVisible: bIn } = useInView(0.2);

  return (
    <section className="relative py-20 sm:py-24 overflow-hidden">
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 md:px-10 space-y-20 sm:space-y-28">
        {/* Waitlist visual */}
        <div ref={a} className={`grid lg:grid-cols-5 gap-8 lg:gap-12 items-center transition-all duration-700 ${aIn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="lg:col-span-2 order-2 lg:order-1">
            <p className="text-xs tracking-[0.15em] uppercase text-primary mb-3">What your users see</p>
            <h3 className="text-2xl sm:text-3xl font-light leading-tight mb-3">
              A premium <span className="italic text-primary">signup page</span>
            </h3>
            <p className="text-muted-foreground text-sm sm:text-base">
              Two clear tiers. Live social proof. Built to convert serious buyers.
            </p>
          </div>
          <div className="lg:col-span-3 order-1 lg:order-2 relative">
            {/* subtle emerald shadow behind the image, not on it */}
            <div
              aria-hidden="true"
              className="absolute -inset-4 sm:-inset-6 rounded-3xl bg-primary/10 blur-2xl opacity-60 -z-10"
            />
            <div className="relative rounded-2xl overflow-hidden border border-border bg-card/40 shadow-[0_20px_60px_-30px_hsl(160_84%_39%/0.35)]">
              <img
                src={waitlistPreview}
                alt="Waitlist signup page with $1 Early Access tier and free tier"
                loading="lazy"
                decoding="async"
                sizes="(min-width: 1024px) 600px, 100vw"
                width={1280}
                height={720}
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>

        {/* Dashboard visual */}
        <div ref={b} className={`grid lg:grid-cols-5 gap-8 lg:gap-12 items-center transition-all duration-700 ${bIn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="lg:col-span-3 relative">
            <div
              aria-hidden="true"
              className="absolute -inset-4 sm:-inset-6 rounded-3xl bg-primary/10 blur-2xl opacity-60 -z-10"
            />
            <div className="relative rounded-2xl overflow-hidden border border-border bg-card/40 shadow-[0_20px_60px_-30px_hsl(160_84%_39%/0.35)]">
              <img
                src={dashboardPreview}
                alt="Creator dashboard with live signups, paid count, revenue and conversion chart"
                loading="lazy"
                decoding="async"
                sizes="(min-width: 1024px) 600px, 100vw"
                width={1280}
                height={720}
                className="w-full h-auto"
              />
            </div>
          </div>
          <div className="lg:col-span-2">
            <p className="text-xs tracking-[0.15em] uppercase text-primary mb-3">What you get</p>
            <h3 className="text-2xl sm:text-3xl font-light leading-tight mb-3">
              Real signals at <span className="italic text-primary">a glance</span>
            </h3>
            <p className="text-muted-foreground text-sm sm:text-base">
              Track who actually pays. Skip vanity metrics.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductPreviewSection;
