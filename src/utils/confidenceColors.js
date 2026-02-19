/**
 * Confidence Level Color System
 * Based on Technology Audit recommendations for scientific visualization
 *
 * CITED = Direct quote or measurement from Sturm et al. paper
 * INFERRED = Derived/calculated from paper data
 * ESTIMATED = Visual approximation not in paper
 */

export const CONFIDENCE_LEVELS = {
  CITED: 'CITED',
  INFERRED: 'INFERRED',
  ESTIMATED: 'ESTIMATED'
};

export const confidenceColors = {
  CITED: {
    bg: 'bg-green-500/20',
    border: 'border-green-500/50',
    text: 'text-green-400',
    hex: '#22c55e',
    label: 'Cited from paper',
    description: 'Direct measurement or quote from Sturm et al.'
  },
  INFERRED: {
    bg: 'bg-amber-500/20',
    border: 'border-amber-500/50',
    text: 'text-amber-400',
    hex: '#f59e0b',
    label: 'Inferred from data',
    description: 'Derived or calculated from paper data'
  },
  ESTIMATED: {
    bg: 'bg-red-500/20',
    border: 'border-red-500/50',
    text: 'text-red-400',
    hex: '#ef4444',
    label: 'Estimated',
    description: 'Visual approximation not explicitly stated in paper'
  }
};

export function getConfidenceClasses(level) {
  const config = confidenceColors[level] || confidenceColors.ESTIMATED;
  return `${config.bg} ${config.border} ${config.text}`;
}

export function getConfidenceHex(level) {
  const config = confidenceColors[level] || confidenceColors.ESTIMATED;
  return config.hex;
}

export function getConfidenceBadge(level) {
  const config = confidenceColors[level] || confidenceColors.ESTIMATED;
  return {
    className: `inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${config.bg} ${config.text} border ${config.border}`,
    label: config.label
  };
}

export default confidenceColors;
