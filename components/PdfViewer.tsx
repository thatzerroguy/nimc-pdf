'use client';

import { useState, useEffect, useCallback } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';

// Set up the worker for react-pdf
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface Metadata {
  totalPages: number;
  sourceFile: string;
}

export default function PdfViewer() {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [loading, setLoading] = useState(true);
  const [metadata, setMetadata] = useState<Metadata | null>(null);
  const [pageWidth, setPageWidth] = useState(800);

  useEffect(() => {
    // Handle resizing
    function handleResize() {
      // Limit max width to 1000px or 90% of screen
      setPageWidth(Math.min(window.innerWidth * 0.9, 1000));
    }

    // Initial size
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    fetch('/split-pdf/metadata.json')
      .then((res) => res.json())
      .then((data: Metadata) => {
        setMetadata(data);
        setNumPages(data.totalPages);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load PDF metadata:', err);
        setLoading(false);
      });
  }, []);

  const goToPrevPage = useCallback(() => {
    setPageNumber((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goToNextPage = useCallback(() => {
    setPageNumber((prev) => (numPages ? Math.min(prev + 1, numPages) : prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [numPages]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') goToPrevPage();
      if (e.key === 'ArrowRight') goToNextPage();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goToNextPage, goToPrevPage]);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen text-gray-500">Loading Document...</div>;
  }

  if (!metadata) {
    return <div className="flex justify-center items-center min-h-screen text-red-500">Error: Could not load document.</div>;
  }

  return (
    <div
      className="flex flex-col items-center min-h-screen bg-gray-100 py-8 select-none print:hidden"
      onContextMenu={handleContextMenu}
    >
      {/* Main Content */}
      <div className="bg-white shadow-2xl mb-24 relative min-h-[500px]">
         {/* Invisible overlay to block drag-and-drop or other interactions */}
        <div className="absolute inset-0 z-10 bg-transparent" onContextMenu={handleContextMenu} />

        <Document
          file={`/split-pdf/page-${pageNumber}.pdf`}
          onLoadError={(error) => console.error('Error loading page:', error)}
          loading={
            <div className="h-[600px] w-[600px] flex items-center justify-center text-gray-400">
              Loading Page {pageNumber}...
            </div>
          }
        >
          <Page
            pageNumber={1}
            width={pageWidth}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            className="border border-gray-200"
          />
        </Document>
      </div>

      {/* Floating Controls */}
      <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-white/95 backdrop-blur shadow-xl rounded-full px-6 py-3 flex items-center gap-6 z-50 border border-gray-200">
        <button
          onClick={goToPrevPage}
          disabled={pageNumber <= 1}
          className="px-4 py-2 rounded-full bg-black text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-800 transition-colors text-sm font-semibold shadow-sm"
        >
          Previous
        </button>

        <span className="text-sm font-mono font-medium whitespace-nowrap w-24 text-center text-gray-700">
          {pageNumber} / {numPages}
        </span>

        <button
          onClick={goToNextPage}
          disabled={pageNumber >= numPages}
          className="px-4 py-2 rounded-full bg-black text-white disabled:opacity-30 disabled:cursor-not-allowed hover:bg-gray-800 transition-colors text-sm font-semibold shadow-sm"
        >
          Next
        </button>
      </div>
    </div>
  );
}
