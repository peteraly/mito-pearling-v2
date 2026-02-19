// Export Utilities
// Provides PNG, SVG, and embed code export functionality

/**
 * Convert HTML element to canvas using html2canvas approach
 * (Simplified implementation - in production use html2canvas library)
 */
async function elementToCanvas(element, options = {}) {
  const { scale = 2, backgroundColor = '#1f2937' } = options;

  // Get element dimensions
  const rect = element.getBoundingClientRect();
  const width = rect.width * scale;
  const height = rect.height * scale;

  // Create canvas
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // Fill background
  ctx.fillStyle = backgroundColor;
  ctx.fillRect(0, 0, width, height);

  // Try to use native browser rendering
  // This is a simplified approach - for production, use html2canvas
  try {
    const svgElement = element.querySelector('svg');
    if (svgElement) {
      const svgData = new XMLSerializer().serializeToString(svgElement);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);

      return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, width, height);
          URL.revokeObjectURL(svgUrl);
          resolve(canvas);
        };
        img.onerror = reject;
        img.src = svgUrl;
      });
    }
  } catch (e) {
    console.warn('SVG export fallback:', e);
  }

  return canvas;
}

/**
 * Export element as PNG
 */
export async function exportToPNG(element, filename = 'visualization.png', options = {}) {
  try {
    const canvas = await elementToCanvas(element, options);

    // Convert to blob and download
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Failed to create image blob'));
          return;
        }

        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
        resolve({ success: true, filename });
      }, 'image/png', 1.0);
    });
  } catch (error) {
    console.error('PNG export failed:', error);
    throw error;
  }
}

/**
 * Export SVG element directly
 */
export function exportToSVG(element, filename = 'visualization.svg') {
  try {
    const svgElement = element.querySelector('svg');
    if (!svgElement) {
      throw new Error('No SVG found in element');
    }

    // Clone SVG to avoid modifying original
    const svgClone = svgElement.cloneNode(true);

    // Add XML declaration and styles
    svgClone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svgClone.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');

    // Inline computed styles
    inlineStyles(svgClone);

    // Serialize
    const svgData = new XMLSerializer().serializeToString(svgClone);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);

    // Download
    const link = document.createElement('a');
    link.href = svgUrl;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(svgUrl);

    return { success: true, filename };
  } catch (error) {
    console.error('SVG export failed:', error);
    throw error;
  }
}

/**
 * Inline computed styles into SVG elements
 */
function inlineStyles(element) {
  const computedStyle = window.getComputedStyle(element);
  const styleProps = ['fill', 'stroke', 'stroke-width', 'font-family', 'font-size', 'opacity'];

  styleProps.forEach(prop => {
    const value = computedStyle.getPropertyValue(prop);
    if (value) {
      element.style[prop] = value;
    }
  });

  // Process children
  Array.from(element.children).forEach(child => inlineStyles(child));
}

/**
 * Export panel data as JSON
 */
export function exportToJSON(panelData, filename = 'visualization-data.json') {
  try {
    const jsonString = JSON.stringify(panelData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);

    return { success: true, filename };
  } catch (error) {
    console.error('JSON export failed:', error);
    throw error;
  }
}

/**
 * Generate embed code for visualization
 */
export function generateEmbedCode(visualizationId, options = {}) {
  const {
    width = '100%',
    height = '600px',
    baseUrl = window.location.origin
  } = options;

  const embedUrl = `${baseUrl}/embed/${visualizationId}`;

  const iframeCode = `<iframe
  src="${embedUrl}"
  width="${width}"
  height="${height}"
  frameborder="0"
  allow="fullscreen"
  style="border: 1px solid #374151; border-radius: 8px;"
></iframe>`;

  const scriptCode = `<div id="papervis-${visualizationId}"></div>
<script src="${baseUrl}/embed.js"></script>
<script>
  PaperVis.embed('papervis-${visualizationId}', '${visualizationId}');
</script>`;

  return {
    iframe: iframeCode,
    script: scriptCode,
    directUrl: embedUrl
  };
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return { success: true };
  } catch (error) {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    return { success: true };
  }
}

/**
 * Export modal component data
 */
export const ExportFormats = {
  PNG: {
    id: 'png',
    name: 'PNG Image',
    description: 'High-quality image for presentations',
    icon: '🖼️',
    extension: '.png'
  },
  SVG: {
    id: 'svg',
    name: 'SVG Vector',
    description: 'Scalable vector for editing',
    icon: '📐',
    extension: '.svg'
  },
  JSON: {
    id: 'json',
    name: 'JSON Data',
    description: 'Raw visualization data',
    icon: '📋',
    extension: '.json'
  },
  EMBED: {
    id: 'embed',
    name: 'Embed Code',
    description: 'Add to your website',
    icon: '🔗',
    extension: null
  }
};

export default {
  exportToPNG,
  exportToSVG,
  exportToJSON,
  generateEmbedCode,
  copyToClipboard,
  ExportFormats
};
