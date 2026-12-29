import React from "react";

export default function AppLoading() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Memuat halaman KODRATI">
      <div className="skeleton-shimmer h-56 w-full rounded-2xl" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton-shimmer h-28 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="skeleton-shimmer h-52 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}
