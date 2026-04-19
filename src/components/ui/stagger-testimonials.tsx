"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export type StaggerTestimonial = {
  tempId: number;
  testimonial: string;
  by: string;
  imgSrc: string;
};

const defaultTestimonials: StaggerTestimonial[] = [
  {
    tempId: 0,
    testimonial: "We collected 1,200 paid signups in 9 days. It told us exactly which feature to build first.",
    by: "Sara Lin, Founder at Northwind AI",
    imgSrc: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=300&auto=format&fit=crop",
  },
  {
    tempId: 1,
    testimonial: "Validated replaced three tools for us. The $1 filter is genius. Only serious people convert.",
    by: "Marcus Pereira, Co-founder at Lumen Labs",
    imgSrc: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=300&auto=format&fit=crop",
  },
  {
    tempId: 2,
    testimonial: "We launched on Product Hunt with a real audience that paid to be there. Day one revenue.",
    by: "Aiko Tanaka, CEO at Hooli Tools",
    imgSrc: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=300&auto=format&fit=crop",
  },
  {
    tempId: 3,
    testimonial: "Cut our pre-launch research time in half. The signal is real and the dashboard is beautiful.",
    by: "Emily White, Project Lead at Stark",
    imgSrc: "https://images.unsplash.com/photo-1586297135537-94bc9ba060aa?q=80&w=300&auto=format&fit=crop",
  },
  {
    tempId: 4,
    testimonial: "Best $1 our subscribers ever spent. Conversion data shaped our entire roadmap.",
    by: "David Lee, Data Lead at Globex",
    imgSrc: "https://images.unsplash.com/photo-1507003211169-0a6dd7228f2d?q=80&w=300&auto=format&fit=crop",
  },
  {
    tempId: 5,
    testimonial: "I appreciate the continuous shipping. Privacy-first, fast, and built for founders.",
    by: "Sarah Chen, Ops at Initech",
    imgSrc: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=300&auto=format&fit=crop",
  },
  {
    tempId: 6,
    testimonial: "Support is outstanding. Got my custom domain verified in minutes.",
    by: "Michael Brown, Lead at Wayne Co",
    imgSrc: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=300&auto=format&fit=crop",
  },
  {
    tempId: 7,
    testimonial: "Exactly what I needed. Ran three landing pages, killed two, doubled down on the winner.",
    by: "Chris Taylor, Founder at Vandelay",
    imgSrc: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=300&auto=format&fit=crop",
  },
  {
    tempId: 8,
    testimonial: "The $1 paywall changed everything. We finally know who actually wants this product.",
    by: "Olivia Park, CEO at ClientCare",
    imgSrc: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=300&auto=format&fit=crop",
  },
];

interface TestimonialCardProps {
  position: number;
  testimonial: StaggerTestimonial;
  handleMove: (steps: number) => void;
  cardSize: number;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({
  position,
  testimonial,
  handleMove,
  cardSize,
}) => {
  const isCenter = position === 0;

  return (
    <div
      onClick={() => handleMove(position)}
      className={cn(
        "absolute left-1/2 top-1/2 cursor-pointer border-2 p-6 sm:p-8 transition-all duration-500 ease-in-out",
        isCenter
          ? "z-10 bg-primary text-primary-foreground border-primary"
          : "z-0 bg-card text-card-foreground border-border hover:border-primary/50"
      )}
      style={{
        width: cardSize,
        height: cardSize,
        clipPath:
          "polygon(50px 0%, calc(100% - 50px) 0%, 100% 50px, 100% 100%, calc(100% - 50px) 100%, 50px 100%, 0 100%, 0 0)",
        transform: `
          translate(-50%, -50%)
          translateX(${(cardSize / 1.5) * position}px)
          translateY(${isCenter ? -65 : position % 2 ? 15 : -15}px)
          rotate(${isCenter ? 0 : position % 2 ? 2.5 : -2.5}deg)
        `,
        boxShadow: isCenter ? "0px 8px 0px 4px hsl(var(--border))" : "0px 0px 0px 0px transparent",
      }}
    >
      <img
        src={testimonial.imgSrc}
        alt={`Avatar of ${testimonial.by}`}
        className="mb-4 h-14 w-14 rounded-full border-2 border-border object-cover"
        style={{ boxShadow: "3px 3px 0px hsl(var(--border))" }}
        loading="lazy"
      />
      <h3
        className={cn(
          "text-base sm:text-lg font-medium leading-snug",
          isCenter ? "text-primary-foreground" : "text-foreground"
        )}
        style={{ fontFamily: "'Georgia', serif" }}
      >
        "{testimonial.testimonial}"
      </h3>
      <p
        className={cn(
          "absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-8 sm:right-8 text-xs sm:text-sm",
          isCenter ? "text-primary-foreground/80" : "text-muted-foreground"
        )}
      >
        - {testimonial.by}
      </p>
    </div>
  );
};

export const StaggerTestimonials: React.FC = () => {
  const [cardSize, setCardSize] = useState(365);
  const [testimonialsList, setTestimonialsList] = useState(defaultTestimonials);

  const handleMove = (steps: number) => {
    const newList = [...testimonialsList];
    if (steps > 0) {
      for (let i = steps; i > 0; i--) {
        const item = newList.shift();
        if (!item) return;
        newList.push({ ...item, tempId: Math.random() });
      }
    } else {
      for (let i = steps; i < 0; i++) {
        const item = newList.pop();
        if (!item) return;
        newList.unshift({ ...item, tempId: Math.random() });
      }
    }
    setTestimonialsList(newList);
  };

  useEffect(() => {
    const updateSize = () => {
      const { matches } = window.matchMedia("(min-width: 640px)");
      setCardSize(matches ? 365 : 290);
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  return (
    <div
      className="relative w-full overflow-hidden bg-transparent"
      style={{ height: 600 }}
    >
      {testimonialsList.map((testimonial, index) => {
        const position =
          testimonialsList.length % 2
            ? index - (testimonialsList.length + 1) / 2
            : index - testimonialsList.length / 2;
        return (
          <TestimonialCard
            key={testimonial.tempId}
            testimonial={testimonial}
            handleMove={handleMove}
            position={position}
            cardSize={cardSize}
          />
        );
      })}
      <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 gap-3">
        <button
          onClick={() => handleMove(-1)}
          className={cn(
            "flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center transition-colors",
            "bg-background border-2 border-border hover:bg-primary hover:text-primary-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          )}
          aria-label="Previous testimonial"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={() => handleMove(1)}
          className={cn(
            "flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center transition-colors",
            "bg-background border-2 border-border hover:bg-primary hover:text-primary-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          )}
          aria-label="Next testimonial"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
};

export default StaggerTestimonials;
