// Export Modal Component
// Provides UI for exporting visualizations in various formats

import { useState, useRef } from 'react';
import {
  exportToPNG,
  exportToSVG,
  exportToJSON,
  generateEmbedCode,
  copyToClipboard,
  ExportFormats
} from '../../lib/exportUtils';

/**
 * Export Modal
 */
export const ExportModal = ({
  isOpen,
  onClose,
  panelElement,
  panelData,
  visualizationId,
  paperTitle
}) => {
  const [selectedFormat, setSelectedFormat] = useState('png');
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState(null);
  const [embedCode, setEmbedCode] = useState(null);

  if (!isOpen) return null;

  const handleExport = async () => {
    setIsExporting(true);
    setExportStatus(null);

    try {
      const filename = `${paperTitle || 'visualization'}`.replace(/[^a-z0-9]/gi, '-').toLowerCase();

      switch (selectedFormat) {
        case 'png':
          await exportToPNG(panelElement, `${filename}.png`);
          setExportStatus({ success: true, message: 'PNG downloaded!' });
          break;

        case 'svg':
          exportToSVG(panelElement, `${filename}.svg`);
          setExportStatus({ success: true, message: 'SVG downloaded!' });
          break;

        case 'json':
          exportToJSON(panelData, `${filename}.json`);
          setExportStatus({ success: true, message: 'JSON downloaded!' });
          break;

        case 'embed':
          const codes = generateEmbedCode(visualizationId);
          setEmbedCode(codes);
          setExportStatus({ success: true, message: 'Embed code generated!' });
          break;

        default:
          throw new Error('Unknown format');
      }
    } catch (error) {
      setExportStatus({ success: false, message: error.message });
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyEmbed = async (code) => {
    await copyToClipboard(code);
    setExportStatus({ success: true, message: 'Copied to clipboard!' });
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-gray-800 rounded-xl border border-gray-700 max-w-md w-full shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-700 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Export Visualization</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Format selection */}
        <div className="p-6">
          <div className="grid grid-cols-2 gap-3 mb-6">
            {Object.values(ExportFormats).map((format) => (
              <button
                key={format.id}
                onClick={() => {
                  setSelectedFormat(format.id);
                  setEmbedCode(null);
                }}
                className={`
                  p-4 rounded-lg border-2 transition-all text-left
                  ${selectedFormat === format.id
                    ? 'border-blue-500 bg-blue-500/10'
                    : 'border-gray-700 hover:border-gray-600'
                  }
                `}
              >
                <div className="text-2xl mb-2">{format.icon}</div>
                <div className="text-sm font-medium text-white">{format.name}</div>
                <div className="text-xs text-gray-400">{format.description}</div>
              </button>
            ))}
          </div>

          {/* Embed code display */}
          {selectedFormat === 'embed' && embedCode && (
            <div className="mb-6">
              <label className="block text-sm text-gray-400 mb-2">iFrame Code</label>
              <div className="relative">
                <pre className="p-3 bg-gray-900 rounded-lg text-xs text-gray-300 overflow-x-auto max-h-32">
                  {embedCode.iframe}
                </pre>
                <button
                  onClick={() => handleCopyEmbed(embedCode.iframe)}
                  className="absolute top-2 right-2 px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 rounded"
                >
                  Copy
                </button>
              </div>

              <label className="block text-sm text-gray-400 mb-2 mt-4">Direct Link</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={embedCode.directUrl}
                  readOnly
                  className="flex-1 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-sm text-gray-300"
                />
                <button
                  onClick={() => handleCopyEmbed(embedCode.directUrl)}
                  className="px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm"
                >
                  Copy
                </button>
              </div>
            </div>
          )}

          {/* Status message */}
          {exportStatus && (
            <div className={`
              mb-4 px-4 py-2 rounded-lg text-sm
              ${exportStatus.success ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}
            `}>
              {exportStatus.message}
            </div>
          )}

          {/* Export button */}
          <button
            onClick={handleExport}
            disabled={isExporting}
            className={`
              w-full py-3 rounded-lg font-medium transition-colors
              ${isExporting
                ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
                : 'bg-blue-500 hover:bg-blue-600 text-white'
              }
            `}
          >
            {isExporting ? 'Exporting...' : `Export as ${ExportFormats[selectedFormat.toUpperCase()]?.name || selectedFormat}`}
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Export button (trigger for modal)
 */
export const ExportButton = ({ onClick, size = 'normal' }) => {
  const isSmall = size === 'small';

  return (
    <button
      onClick={onClick}
      className={`
        flex items-center gap-1.5 rounded-lg transition-colors
        bg-gray-700 hover:bg-gray-600 text-gray-300 hover:text-white
        ${isSmall ? 'px-2 py-1 text-xs' : 'px-3 py-1.5 text-sm'}
      `}
      title="Export visualization"
    >
      <span>📤</span>
      <span>Export</span>
    </button>
  );
};

export default ExportModal;
