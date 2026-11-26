import React from "react";

export default function ProductGridSkeleton({ count = 10 }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-surface rounded-2xl p-3.5 border border-border animate-pulse flex flex-col justify-between"
        >
          {/* Top badge placeholders */}
          <div className="flex justify-between items-center mb-2">
            <div className="h-4 w-12 bg-canvas-subtle rounded" />
            <div className="h-4 w-14 bg-canvas-subtle rounded" />
          </div>

          {/* Image placeholder */}
          <div className="h-28 w-full bg-canvas-subtle/60 rounded-xl my-2" />

          {/* Title lines */}
          <div className="space-y-1.5 mt-2">
            <div className="h-4 bg-canvas-subtle rounded w-full" />
            <div className="h-4 bg-canvas-subtle rounded w-3/4" />
          </div>

          {/* Price line */}
          <div className="flex justify-between items-center mt-3 pt-2 border-t border-border">
            <div className="h-5 w-20 bg-canvas-subtle rounded" />
            <div className="h-3 w-8 bg-canvas-subtle rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
