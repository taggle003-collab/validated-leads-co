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
      <div className="pointer-events-none flex flex-col items-center gap-3">
        <span className="text-[10px] font-mono tracking-[0.2em] text-primary uppercase">
          {stepNumber ?? `Step ${id.toString().padStart(2, "0")}`}
        </span>
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/15 to-transparent text-primary">
          {icon}
        </div>
      </div>
      <p className="text-center text-sm sm:text-base not-italic text-foreground/90 leading-relaxed font-light">
        {testimonial}
      </p>
      <div className="text-center border-t border-border pt-4">
        <div className="text-base font-medium text-foreground" style={{ fontFamily: "'Georgia', serif" }}>{author}</div>
        {role && <div className="text-xs text-muted-foreground mt-1">{role}</div>}
      </div>
    </motion.div>
  );
}
