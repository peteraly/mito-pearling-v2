// PDF Viewer Component
// Phase 7: Side-by-side PDF viewing with coordinate highlighting
// Integrates with SourceTrace for "View in PDF" functionality

import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * PDFViewer - Displays PDF with region highlighting
 * Uses browser's native PDF rendering via iframe or embed
 */
export const PDFViewer = ({
  pdfUrl,           // URL or base64 data URL of PDF
  currentPage = 1,
  highlight = null, // { x, y, width, height } coordinates to highlight
  onPageChange,
  className = ''
}) => {
  const [totalPages, setTotalPages] = useState(1);
  const [scale, setScale] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const containerRef = useRef(null);

  // Navigate to specific page
  const goToPage = useCallback((page) => {
    const newPage = Math.max(1, Math.min(page, totalPages));
    onPageChange?.(newPage);
  }, [totalPages, onPageChange]);

  return (
    <div className={`pdf-viewer bg-gray-900 rounded-lg overflow-hidden ${className}`}>
      {/* Toolbar */}
      <div className="pdf-toolbar flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center gap-2">
          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage <= 1}
            className="px-2 py-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-sm"
          >
            ◀
          </button>
          <span className="text-gray-300 text-sm">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="px-2 py-1 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded text-sm"
          >
            ▶
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setScale(s => Math.max(0.5, s - 0.25))}
            className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
          >
            −
          </button>
          <span className="text-gray-400 text-sm w-16 text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            onClick={() => setScale(s => Math.min(2, s + 0.25))}
            className="px-2 py-1 bg-gray-700 hover:bg-gray-600 rounded text-sm"
          >
            +
          </button>
        </div>
      </div>

      {/* PDF Content */}
      <div
        ref={containerRef}
        className="pdf-content relative overflow-auto bg-gray-950"
        style={{ height: 'calc(100% - 48px)' }}
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <div className="text-gray-400 flex items-center gap-2">
              <div className="animate-spin w-5 h-5 border-2 border-gray-600 border-t-blue-400 rounded-full" />
              <span>Loading PDF...</span>
            </div>
          </div>
        )}

        {pdfUrl ? (
          <div
            className="pdf-page-container relative mx-auto"
            style={{
              transform: `scale(${scale})`,
              transformOrigin: 'top center',
              transition: 'transform 0.2s ease'
            }}
          >
            {/* PDF Embed - uses browser's native PDF viewer */}
            <embed
              src={`${pdfUrl}#page=${currentPage}`}
              type="application/pdf"
              className="w-full min-h-[800px]"
              onLoad={() => setIsLoading(false)}
            />

            {/* Highlight overlay */}
            {highlight && (
              <HighlightOverlay
                coordinates={highlight}
                scale={scale}
              />
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center p-8">
              <div className="text-4xl mb-4">📄</div>
              <div>No PDF loaded</div>
              <div className="text-sm text-gray-600 mt-2">
                Upload a PDF to view source references
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Highlight overlay for marking regions in PDF
 */
const HighlightOverlay = ({ coordinates, scale = 1 }) => {
  if (!coordinates) return null;

  const { x, y, width, height } = coordinates;

  return (
    <div
      className="highlight-overlay absolute pointer-events-none"
      style={{
        left: x,
        top: y,
        width: width,
        height: height,
        backgroundColor: 'rgba(59, 130, 246, 0.3)',
        border: '2px solid rgba(59, 130, 246, 0.8)',
        borderRadius: '4px',
        animation: 'pulse-highlight 2s ease-in-out infinite'
      }}
    >
      {/* Pulse animation defined in CSS */}
      <style>{`
        @keyframes pulse-highlight {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

/**
 * Split view container for PDF + Visualization side-by-side
 */
export const SplitPDFView = ({
  pdfUrl,
  children, // Visualization content
  sourceRef = null, // Current source being viewed
  onSourceRefChange,
  defaultSplit = 50 // Default split percentage
}) => {
  const [splitPosition, setSplitPosition] = useState(defaultSplit);
  const [isDragging, setIsDragging] = useState(false);
  const [showPDF, setShowPDF] = useState(!!pdfUrl);
  const [currentPage, setCurrentPage] = useState(1);
  const containerRef = useRef(null);

  // Handle split drag
  const handleMouseDown = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleMouseMove = useCallback((e) => {
    if (!isDragging || !containerRef.current) return;

    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    const newPosition = ((e.clientX - rect.left) / rect.width) * 100;
    setSplitPosition(Math.max(20, Math.min(80, newPosition)));
  }, [isDragging]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, handleMouseMove, handleMouseUp]);

  // Jump to source when sourceRef changes
  useEffect(() => {
    if (sourceRef?.page) {
      setCurrentPage(sourceRef.page);
      setShowPDF(true);
    }
  }, [sourceRef]);

  if (!showPDF) {
    return (
      <div className="relative">
        {children}
        {pdfUrl && (
          <button
            onClick={() => setShowPDF(true)}
            className="fixed bottom-4 right-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg shadow-lg flex items-center gap-2 z-50"
          >
            <span>📄</span>
            <span>Show PDF</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="split-pdf-view flex h-screen overflow-hidden"
      style={{ cursor: isDragging ? 'col-resize' : 'default' }}
    >
      {/* Visualization Panel */}
      <div
        className="viz-panel overflow-auto"
        style={{ width: `${splitPosition}%` }}
      >
        {children}
      </div>

      {/* Resizer */}
      <div
        className="resizer w-1 bg-gray-700 hover:bg-blue-500 cursor-col-resize flex-shrink-0 relative group"
        onMouseDown={handleMouseDown}
      >
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-8 bg-gray-600 group-hover:bg-blue-400 rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>

      {/* PDF Panel */}
      <div
        className="pdf-panel relative"
        style={{ width: `${100 - splitPosition}%` }}
      >
        <button
          onClick={() => setShowPDF(false)}
          className="absolute top-2 right-2 z-10 p-1 bg-gray-800 hover:bg-gray-700 rounded text-gray-400 hover:text-white"
          title="Hide PDF"
        >
          ✕
        </button>
        <PDFViewer
          pdfUrl={pdfUrl}
          currentPage={currentPage}
          highlight={sourceRef?.coordinates}
          onPageChange={setCurrentPage}
          className="h-full"
        />
      </div>
    </div>
  );
};

/**
 * PDF Source Portal - Modal view for viewing source in context
 */
export const PDFSourcePortal = ({
  isOpen,
  onClose,
  pdfUrl,
  sourceRef
}) => {
  const [currentPage, setCurrentPage] = useState(sourceRef?.page || 1);

  useEffect(() => {
    if (sourceRef?.page) {
      setCurrentPage(sourceRef.page);
    }
  }, [sourceRef]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80">
      <div className="bg-gray-900 rounded-xl w-[90vw] h-[90vh] max-w-6xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-700">
          <div>
            <h3 className="text-lg font-semibold text-white">View Source</h3>
            {sourceRef && (
              <p className="text-sm text-gray-400">
                {sourceRef.figure && `${sourceRef.figure} • `}
                Page {sourceRef.page}
                {sourceRef.section && ` • ${sourceRef.section}`}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden p-4">
          <div className="h-full flex gap-4">
            {/* PDF View */}
            <div className="flex-1 min-w-0">
              <PDFViewer
                pdfUrl={pdfUrl}
                currentPage={currentPage}
                highlight={sourceRef?.coordinates}
                onPageChange={setCurrentPage}
                className="h-full"
              />
            </div>

            {/* Source Details */}
            {sourceRef && (
              <div className="w-80 bg-gray-800 rounded-lg p-4 overflow-auto">
                <h4 className="text-sm font-medium text-gray-300 mb-4">Source Details</h4>

                {sourceRef.verbatimQuote && (
                  <div className="mb-4">
                    <div className="text-xs text-gray-500 mb-1">Verbatim Quote</div>
                    <div className="bg-gray-900 rounded p-3 text-sm text-gray-300 italic border-l-2 border-blue-500">
                      "{sourceRef.verbatimQuote}"
                    </div>
                  </div>
                )}

                {sourceRef.context && (
                  <div className="mb-4">
                    <div className="text-xs text-gray-500 mb-1">Context</div>
                    <div className="bg-gray-900 rounded p-3 text-sm text-gray-400">
                      ...{sourceRef.context}...
                    </div>
                  </div>
                )}

                {sourceRef.triangulation && sourceRef.triangulation.length > 0 && (
                  <div className="mb-4">
                    <div className="text-xs text-gray-500 mb-2">Evidence Sources</div>
                    <div className="space-y-2">
                      {sourceRef.triangulation.map((t, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 text-sm text-gray-400 bg-gray-900 rounded p-2"
                        >
                          <span className="w-5 h-5 rounded-full bg-gray-700 flex items-center justify-center text-xs">
                            {i + 1}
                          </span>
                          <span className="capitalize">{t.type.replace('_', ' ')}</span>
                          {t.page && (
                            <button
                              onClick={() => setCurrentPage(t.page)}
                              className="ml-auto text-blue-400 hover:text-blue-300 text-xs"
                            >
                              Go to p.{t.page}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {sourceRef.confidence && (
                  <div>
                    <div className="text-xs text-gray-500 mb-1">Confidence</div>
                    <div className={`
                      inline-block px-2 py-1 rounded text-sm capitalize
                      ${sourceRef.confidence === 'high' ? 'bg-green-500/20 text-green-400' : ''}
                      ${sourceRef.confidence === 'medium' ? 'bg-amber-500/20 text-amber-400' : ''}
                      ${sourceRef.confidence === 'inference' ? 'bg-blue-500/20 text-blue-400' : ''}
                    `}>
                      {sourceRef.confidence}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PDFViewer;
