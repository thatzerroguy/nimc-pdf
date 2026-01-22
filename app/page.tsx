"use client";

import dynamic from "next/dynamic";

const PdfViewer = dynamic(() => import("../components/PdfViewer"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen items-center justify-center text-gray-500">
      Loading Viewer...
    </div>
  ),
});

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100">
      <PdfViewer />
    </main>
  );
}
