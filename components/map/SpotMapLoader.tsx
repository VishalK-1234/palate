"use client";

import dynamic from "next/dynamic";

// Load Leaflet only in the browser to avoid "window is not defined" during server rendering
export const SpotMapLoader = dynamic(() => import("./SpotMap"), {
  ssr: false,
  loading: () => <div className="h-full w-full animate-pulse rounded-[inherit] bg-blush" />,
});
