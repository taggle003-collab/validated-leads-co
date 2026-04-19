"use client";

import * as React from "react";
import { motion } from "framer-motion";

type Position = "front" | "middle" | "back";

interface TestimonialCardProps {
  handleShuffle: () => void;
  testimonial: string;
  position: Position;
  id: number;
  author: string;
  role?: string;
  icon?: React.ReactNode;
  stepNumber?: string;
}

export function TestimonialCard({
  handleShuffle,
  testimonial,
  position,
  id,
  author,
  role,
  icon,
  stepNumber,
}: TestimonialCardProps) {
  const dragRef = React.useRef(0);
  const isFront = position === "front";

  return (
    <motion.div
      style={{
        zIndex: position === "front" ? 3 : position === "middle" ? 2 : 1,
      }}
      animate={{
        rotate: position === "front" ? "-6deg" : position === "middle" ? "0deg" : "6deg",
        x: position === "front" ? "0%" : position === "middle" ? "33%" : "66%",
      }}
      drag
      dragElastic={0.35}
      dragListener={isFront}
      dragConstraints={{ top: 0, left: 0, right: 0, bottom: 0 }}
      onDragStart={(e: any) => {
        dragRef.current = e.clientX;
      }}
      onDragEnd={(e: any) => {
        if (dragRef.current - e.clientX > 150) {
          handleShuffle();
        }
        dragRef.current = 0;
      }}
      transition={{ duration: 0.35 }}
      className={`absolute left-0 top-0 grid h-[420px] w-[320px] sm:h-[450px] sm:w-[350px] select-none place-content-center gap-5 rounded-2xl border border-border bg-card/60 p-6 shadow-[0_20px_60px_-30px_hsl(160_84%_39%/0.35)] backdrop-blur-md ${
        isFront ? "cursor-grab active:cursor-grabbing" : ""
      }`}
    >
      <div className="pointer-events-none mx-auto flex h-24 w-24 items-center justify-center rounded-full border border-primary/30 bg-gradient-to-br from-primary/20 to-accent/10 text-3xl font-light text-foreground">
        {author.charAt(0)}
      </div>
      <p className="text-center text-base sm:text-lg italic text-foreground/90 leading-relaxed">
        "{testimonial}"
      </p>
      <div className="text-center">
        <div className="text-sm font-medium text-foreground">{author}</div>
        {role && <div className="text-xs text-muted-foreground mt-1">{role}</div>}
      </div>
    </motion.div>
  );
}
