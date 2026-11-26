import React from "react";

export default function DashboardSkeleton() {
  return (
    <div className="space-y-6 pb-8 animate-pulse">
      {/* 1. Hero Executive Banner Skeleton */}
      <div className="rounded-3xl bg-surface-elevated border border-border p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-3">
            <div className="flex gap-2">
              <div className="h-6 w-36 bg-surface rounded-full" />
              <div className="h-6 w-44 bg-surface rounded-full" />
            </div>
            <div className="h-7 w-72 bg-surface rounded-lg" />
            <div className="h-4 w-56 bg-surface rounded" />
          </div>
          <div className="flex flex-wrap gap-2.5">
            <div className="h-10 w-36 bg-surface rounded-xl" />
            <div className="h-10 w-28 bg-surface rounded-xl" />
            <div className="h-10 w-28 bg-surface rounded-xl" />
            <div className="h-10 w-10 bg-surface rounded-xl" />
          </div>
        </div>
      </div>

      {/* 2. KPI 4-Col Row Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="bg-surface border border-border rounded-2xl p-5 space-y-3.5"
          >
            <div className="flex items-start justify-between">
              <div className="h-3.5 w-24 bg-surface-elevated rounded" />
              <div className="w-10 h-10 bg-surface-elevated rounded-xl" />
            </div>
            <div className="h-7 w-32 bg-surface-elevated rounded" />
            <div className="pt-2.5 border-t border-border-subtle flex items-center gap-2">
              <div className="h-4 w-14 bg-surface-elevated rounded" />
              <div className="h-3.5 w-24 bg-surface-elevated/80 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* 3. Operational Strip 2-Col Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[...Array(2)].map((_, i) => (
          <div
            key={i}
            className="bg-surface border border-border rounded-2xl p-4 sm:p-5 flex items-center gap-3.5"
          >
            <div className="w-11 h-11 rounded-xl bg-surface-elevated flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-36 bg-surface-elevated rounded" />
              <div className="h-3 w-48 bg-surface-elevated/80 rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* 4. Analytics Bento Row (8 / 4) Skeleton */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-8 bg-surface border border-border rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1.5">
              <div className="h-5 w-48 bg-surface-elevated rounded" />
              <div className="h-3.5 w-64 bg-surface-elevated/80 rounded" />
            </div>
            <div className="h-8 w-28 bg-surface-elevated rounded-xl" />
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            <div className="h-14 bg-canvas-subtle rounded-xl" />
            <div className="h-14 bg-canvas-subtle rounded-xl" />
            <div className="h-14 bg-canvas-subtle rounded-xl" />
          </div>
          <div className="h-[270px] bg-canvas-subtle rounded-xl" />
        </div>

        <div className="xl:col-span-4 bg-surface border border-border rounded-2xl p-6 space-y-4">
          <div className="h-5 w-44 bg-surface-elevated rounded" />
          <div className="h-48 w-48 mx-auto rounded-full bg-surface-elevated/70" />
          <div className="space-y-2.5 pt-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-6 bg-canvas-subtle rounded" />
            ))}
          </div>
        </div>
      </div>

      {/* 5. Leaderboard + Recent Orders Row Skeleton */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 bg-surface border border-border rounded-2xl p-6 space-y-3">
          <div className="h-5 w-48 bg-surface-elevated rounded mb-2" />
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-16 bg-canvas-subtle rounded-xl" />
          ))}
        </div>

        <div className="xl:col-span-7 bg-surface border border-border rounded-2xl p-6 space-y-3">
          <div className="h-5 w-44 bg-surface-elevated rounded mb-2" />
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-canvas-subtle rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
