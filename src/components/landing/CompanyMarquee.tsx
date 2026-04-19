const companies = [
  "Acme", "Lumen", "Northwind", "Globex", "Initech", "Hooli",
  "Stark", "Wayne", "Umbrella", "Soylent", "Vandelay", "Pied Piper",
];

const CompanyMarquee = () => {
  return (
    <section aria-label="Trusted by" className="relative py-12 sm:py-16 border-t border-border overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-10">
        <p className="text-center text-xs tracking-[0.15em] uppercase text-muted-foreground mb-6">
          Trusted by teams building with
        </p>
        <div className="marquee-mask overflow-hidden">
          <div className="flex w-max animate-marquee gap-12 sm:gap-16">
            {[...companies, ...companies].map((name, i) => (
              <span
                key={`${name}-${i}`}
                className="text-lg sm:text-xl font-serif italic text-muted-foreground/70 hover:text-foreground transition-colors whitespace-nowrap"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CompanyMarquee;
