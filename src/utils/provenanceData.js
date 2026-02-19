/**
 * Source Provenance Data - Sturm et al. 2024
 * "Calcium and ATP regulate the biophysical mechanism of mitochondrial pearling"
 */

import { CONFIDENCE_LEVELS } from './confidenceColors';

export const PAPER_CITATION = {
  authors: 'Sturm et al.',
  year: 2024,
  title: 'Calcium and ATP regulate the biophysical mechanism of mitochondrial pearling',
  journal: 'Science Advances',
  doi: '10.1126/sciadv.adr8282'
};

export const MEASUREMENTS = {
  pearlWidth: {
    id: 'pearl-width',
    value: '320-480 nm',
    min: 320,
    max: 480,
    unit: 'nm',
    sourceText: 'Pearl width of 320–480 nm',
    figure: '1F',
    page: 3,
    confidence: CONFIDENCE_LEVELS.CITED,
    nValue: '13-25 events per cell type'
  },
  peakSpacing: {
    id: 'peak-spacing',
    value: '0.8-1.3 µm',
    min: 0.8,
    max: 1.3,
    unit: 'µm',
    sourceText: 'peak-to-peak distance of 0.8–1.3 µm',
    figure: '1G',
    page: 3,
    confidence: CONFIDENCE_LEVELS.CITED,
    nValue: '13-25 events per cell type'
  },
  transitionTime: {
    id: 'transition-time',
    value: '~2 seconds',
    min: 1.5,
    max: 2.5,
    unit: 's',
    sourceText: 'tubule-to-pearls transition time on the order of seconds',
    figure: '1E',
    page: 3,
    confidence: CONFIDENCE_LEVELS.CITED
  }
};

export const MECHANISMS = {
  pressureDriven: {
    id: 'pressure',
    name: 'Pressure-Driven',
    sourceText: 'Osmotic pressure changes drive initial membrane instability',
    figure: '7A',
    confidence: CONFIDENCE_LEVELS.CITED
  },
  tensionDriven: {
    id: 'tension',
    name: 'Tension-Driven',
    sourceText: 'Surface tension minimization shapes pearl morphology',
    figure: '7B',
    confidence: CONFIDENCE_LEVELS.CITED
  },
  elasticityDriven: {
    id: 'elasticity',
    name: 'Elasticity-Driven',
    sourceText: 'Membrane bending rigidity determines final pearl size',
    figure: '7C',
    confidence: CONFIDENCE_LEVELS.CITED
  }
};

export function getProvenance(elementId) {
  const allData = { ...MEASUREMENTS, ...MECHANISMS };
  for (const [key, data] of Object.entries(allData)) {
    if (data.id === elementId) {
      return { ...data, citation: PAPER_CITATION };
    }
  }
  return null;
}

export default { PAPER_CITATION, MEASUREMENTS, MECHANISMS, getProvenance };
