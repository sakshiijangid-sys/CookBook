import React from 'react';

export default function SkeletonLoader() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading recipes">
      {/* Search Bar & Category Skeleton */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#FFFDF9] p-5 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 h-10 bg-[#FAF4E8] rounded-xl relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FFFDF9]/70 to-transparent -translate-x-full animate-shimmer" />
            </div>
            <div className="flex gap-3 items-center overflow-x-auto pb-1 md:pb-0">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="w-16 h-4 bg-[#EFE4D1] rounded shrink-0" />
              ))}
            </div>
          </div>
          <div className="pt-3 border-t border-[#1C1512]/12 flex flex-wrap gap-3 items-center">
            <div className="w-12 h-3 bg-[#EFE4D1] rounded" />
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="w-14 h-3 bg-[#FAF4E8] rounded" />
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#B82925]/15 p-5 space-y-3">
          <div className="w-28 h-3 bg-[#B82925]/25 rounded" />
          <div className="w-44 h-6 bg-[#EFE4D1] rounded" />
          <div className="w-full h-3 bg-[#FAF4E8] rounded" />
          <div className="w-36 h-9 bg-[#B82925]/30 rounded-xl mt-2" />
        </div>
      </div>

      {/* Recipe Cards Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col overflow-hidden rounded-2xl border-[1.5px] border-[#1C1512]/80 bg-[#FFFDF9]"
          >
            <div className="relative h-48 w-full bg-[#FAF4E8] overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#FFFDF9]/60 to-transparent -translate-x-full animate-shimmer" />
            </div>

            <div className="flex flex-1 flex-col p-6 space-y-4">
              <div className="space-y-2.5">
                <div className="h-3 bg-[#EFE4D1] rounded w-1/3" />
                <div className="h-5 bg-[#E7DAC4] rounded w-3/4" />
                <div className="h-3 bg-[#FAF4E8] rounded w-full" />
                <div className="h-3 bg-[#FAF4E8] rounded w-5/6" />
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-b border-[#1C1512]/12 py-3">
                {Array.from({ length: 3 }).map((_, j) => (
                  <div key={j} className="flex flex-col items-center space-y-1.5">
                    <div className="h-2 bg-[#FAF4E8] rounded w-9" />
                    <div className="h-3 bg-[#EFE4D1] rounded w-12" />
                  </div>
                ))}
              </div>

              <div className="h-9 bg-[#FAF4E8] rounded-xl w-full mt-auto" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
