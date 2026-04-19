"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

export type TypewriterTestimonial = {
  image: string;
  text: string;
  name: string;
  jobtitle: string;
};

type ComponentProps = {
  testimonials: TypewriterTestimonial[];
};

export const TypewriterTestimonials: React.FC<ComponentProps> = ({ testimonials }) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [typedText, setTypedText] = useState("");
  const typewriterTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startTypewriter = useCallback((text: string) => {
    if (typewriterTimeoutRef.current) clearTimeout(typewriterTimeoutRef.current);
    setTypedText("");
    let i = 0;
    const type = () => {
      if (i <= text.length) {
        setTypedText(text.slice(0, i));
        i++;
        typewriterTimeoutRef.current = setTimeout(type, 25);
      }
    };
    type();
  }, []);

  const stopTypewriter = useCallback(() => {
    if (typewriterTimeoutRef.current) {
      clearTimeout(typewriterTimeoutRef.current);
      typewriterTimeoutRef.current = null;
    }
    setTypedText("");
  }, []);

  const handleMouseEnter = useCallback(
    (index: number) => {
      setHoveredIndex(index);
      startTypewriter(testimonials[index].text);
    },
    [testimonials, startTypewriter]
  );

  const handleMouseLeave = useCallback(() => {
    setHoveredIndex(null);
    stopTypewriter();
  }, [stopTypewriter]);

  useEffect(() => {
    return () => stopTypewriter();
  }, [stopTypewriter]);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
      {testimonials.map((t, index) => (
        <motion.div
          key={index}
          className="relative aspect-square rounded-xl overflow-hidden border border-border bg-card cursor-pointer group"
          onMouseEnter={() => handleMouseEnter(index)}
          onMouseLeave={handleMouseLeave}
          whileHover={{ scale: 1.02 }}
          transition={{ duration: 0.25 }}
        >
          <img
            src={t.image}
            alt={t.name}
            className="absolute inset-0 h-full w-full object-cover transition-all duration-300 group-hover:scale-105"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background/95 via-background/40 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
          <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
            <div className="text-sm font-medium text-foreground">{t.name}</div>
            <div className="text-xs text-muted-foreground">{t.jobtitle}</div>
          </div>

          <AnimatePresence>
            {hoveredIndex === index && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0 bg-background/92 backdrop-blur-sm p-4 sm:p-5 flex flex-col justify-between"
              >
                <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed font-light">
                  "{typedText}
                  <span className="inline-block w-[2px] h-3 bg-primary ml-0.5 animate-pulse" />
                  "
                </p>
                <div className="border-t border-border pt-2 mt-2">
                  <div className="text-sm font-medium text-foreground">{t.name}</div>
                  <div className="text-xs text-primary">{t.jobtitle}</div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
};

export default TypewriterTestimonials;
