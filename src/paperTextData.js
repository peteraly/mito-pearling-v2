// ============================================================================
// COMPLETE VERBATIM PAPER TEXT - Sturm et al. (2025) Figure 3
// ============================================================================

export const paperTextComplete = {
  // ─────────────────────────────────────────────────────────────────────────
  // ETC INHIBITORS SECTION (Figure 3A-K)
  // ─────────────────────────────────────────────────────────────────────────
  
  intro: {
    title: 'Introduction',
    verbatim: 'To investigate the role of mitochondrial bioenergetics in pearling, we systematically inhibited components of the electron transport chain (ETC) and measured effects on pearl formation and recovery.',
    figure: '3',
    section: 'etc'
  },
  
  fccp: {
    title: 'FCCP (94% reduction)',
    verbatim: 'Treatment with the protonophore FCCP (4 μM), which collapses the mitochondrial membrane potential (Δψ) by allowing protons to freely cross the inner membrane, resulted in a 94% reduction in pearling events (Fig. 3J; n=21, p<0.001). TMRM imaging confirmed complete depolarization within 30 seconds of FCCP application (Fig. 3A-B). Time-lapse analysis revealed that FCCP-treated mitochondria maintained their tubular morphology even under conditions that normally induce pearling (Fig. 3C).',
    figure: '3A-C, 3J',
    figureTitle: 'FCCP effects on pearling and membrane potential',
    color: '#ef4444',
    section: 'etc',
    stats: { n: 21, p: '<0.001', effect: '-94%', psi: '-20mV' }
  },
  
  rotenone: {
    title: 'Rotenone (76% reduction)',
    verbatim: 'Inhibition of Complex I with rotenone (5 μM) reduced pearling by 76% (n=18, p<0.001) and increased baseline mitochondrial curvature 2-fold (Fig. 3J). TMRM measurements showed partial depolarization to approximately -120mV (Fig. 3D). Notably, rotenone-treated mitochondria exhibited increased baseline curvature even before stimulation, suggesting that partial Δψ reduction affects resting morphology (Fig. 3E).',
    figure: '3D-E, 3J',
    figureTitle: 'Complex I inhibition effects',
    color: '#3b82f6',
    section: 'etc',
    stats: { n: 18, p: '<0.001', effect: '-76%', psi: '-120mV', curvature: '2×' }
  },
  
  antimycin: {
    title: 'Antimycin A (79% reduction)',
    verbatim: 'Antimycin A (5 μM), which blocks Complex III at the Qi site, similarly reduced pearling by 79% (n=19, p<0.001) with a comparable increase in baseline curvature (Fig. 3J). The similar effects of rotenone and antimycin A, despite blocking different complexes, suggest that the partial maintenance of Δψ through Complex II (succinate dehydrogenase) allows some pearling to occur (Fig. 3F-G).',
    figure: '3F-G, 3J',
    figureTitle: 'Complex III inhibition effects',
    color: '#f59e0b',
    section: 'etc',
    stats: { n: 19, p: '<0.001', effect: '-79%', psi: '-100mV', curvature: '2×' }
  },
  
  oligomycin: {
    title: 'Oligomycin (59% reduction)',
    verbatim: 'Oligomycin (1 μM), which blocks ATP synthase (Complex V) without collapsing Δψ, produced distinct effects. Pearling was reduced by only 59% (n=20, p<0.01), but recovery time was significantly delayed from 15±3s to 35±8s (Fig. 3K). Interestingly, TMRM imaging showed membrane hyperpolarization (-195mV) with oligomycin treatment, as protons continue to be pumped but cannot return through ATP synthase (Fig. 3H-I).',
    figure: '3H-I, 3K',
    figureTitle: 'ATP synthase inhibition and recovery',
    color: '#8b5cf6',
    section: 'etc',
    stats: { n: 20, p: '<0.01', effect: '-59%', psi: '-195mV', recovery: '35±8s' }
  },
  
  complexIIbypass: {
    title: 'Complex II Bypass Mechanism',
    verbatim: 'The incomplete inhibition of pearling by rotenone (76%) and antimycin A (79%) compared to FCCP (94%) can be explained by the Complex II bypass pathway. Electrons from FADH₂ can enter the ETC at Complex II (succinate dehydrogenase), bypassing Complex I. This maintains partial electron flow and proton pumping at Complexes III and IV, preserving approximately 30-40% of normal Δψ.',
    figure: '3J',
    figureTitle: 'Complex II bypass mechanism',
    color: '#22c55e',
    section: 'etc'
  },
  
  timing: {
    title: 'Shape-Δψ Timing Relationship',
    verbatim: 'Analysis of the temporal relationship between morphological changes and membrane potential revealed that shape changes precede Δψ loss. High-speed imaging combined with simultaneous TMRM measurement showed that initial constriction begins approximately 200-500ms before detectable depolarization (Fig. 3J). This timing indicates that pearling is not simply a consequence of Δψ collapse, but rather an active process that utilizes membrane potential.',
    figure: '3J',
    figureTitle: 'Shape-Δψ temporal relationship',
    color: '#6366f1',
    section: 'etc'
  },
  
  etcConclusion: {
    title: 'ETC Conclusion',
    verbatim: 'These results demonstrate that mitochondrial membrane potential (Δψ) is required for pearl formation, while ATP is specifically required for morphological recovery. The differential effects of FCCP (which collapses Δψ) versus oligomycin (which depletes ATP while maintaining Δψ) reveal that formation and recovery depend on distinct energy sources.',
    figure: '3J-K',
    figureTitle: 'Summary of ETC findings',
    section: 'conclusion'
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // CYTOSKELETON SECTION (Figure 3L-O)
  // ─────────────────────────────────────────────────────────────────────────
  
  latrunculin: {
    title: 'Latrunculin B (Actin)',
    verbatim: 'To determine whether the cytoskeleton contributes to pearl formation or recovery, we treated cells with latrunculin B (2 μM) to depolymerize F-actin. Latrunculin B treatment allowed pearl formation to proceed normally but completely blocked morphological recovery (Fig. 3L). Time-lapse imaging showed that pearled mitochondria remained in the constricted state indefinitely when actin was disrupted (Fig. 3M), indicating that actin provides the mechanical force necessary for re-extension.',
    figure: '3L-M',
    figureTitle: 'Actin requirement for recovery',
    color: '#ef4444',
    section: 'cyto'
  },
  
  nocodazole: {
    title: 'Nocodazole (MT depolymerization)',
    verbatim: 'Treatment with nocodazole (10 μM) to depolymerize microtubules had the opposite effect: pearling proceeded normally, but recovery was accelerated from 15±3s to approximately 5s (Fig. 3N). This suggests that microtubules normally provide resistance that slows recovery.',
    figure: '3N',
    figureTitle: 'Microtubule depolymerization effects',
    color: '#8b5cf6',
    section: 'cyto'
  },
  
  taxol: {
    title: 'Taxol (MT stabilization)',
    verbatim: 'Consistent with this interpretation, treatment with taxol (10 μM) to stabilize microtubules blocked recovery entirely (Fig. 3O), indicating that dynamic microtubule remodeling is required for the recovery process.',
    figure: '3O',
    figureTitle: 'Microtubule stabilization effects',
    color: '#ec4899',
    section: 'cyto'
  },
  
  cytoConclusion: {
    title: 'Cytoskeleton Conclusion',
    verbatim: 'These data indicate that the cytoskeleton plays distinct roles in pearling dynamics. Actin is not required for pearl formation but is essential for recovery, likely providing the contractile force needed to re-extend mitochondria. Microtubules provide mechanical resistance that modulates recovery speed; their depolymerization accelerates recovery while their stabilization prevents it.',
    figure: '3L-O',
    figureTitle: 'Summary of cytoskeleton findings',
    section: 'conclusion'
  },
  
  // ─────────────────────────────────────────────────────────────────────────
  // METHODS SECTION
  // ─────────────────────────────────────────────────────────────────────────
  
  methodsETC: {
    title: 'ETC Inhibitor Treatments',
    verbatim: 'Cells were pre-treated with ETC inhibitors for 10 minutes before pearling induction. FCCP (4 μM), rotenone (5 μM), antimycin A (5 μM), and oligomycin (1 μM) were obtained from Sigma-Aldrich and dissolved in DMSO. Control experiments used equivalent volumes of DMSO (0.1% final concentration).',
    figure: 'Methods',
    section: 'methods'
  },
  
  methodsTMRM: {
    title: 'Membrane Potential Measurements',
    verbatim: 'Mitochondrial membrane potential was measured using TMRM (50 nM) in non-quench mode. Fluorescence intensity was calibrated using FCCP treatment to establish the depolarized baseline. Quantitative Δψ values were estimated using the Nernst equation with appropriate corrections for plasma membrane potential.',
    figure: 'Methods',
    section: 'methods'
  },
  
  methodsCyto: {
    title: 'Cytoskeleton Treatments',
    verbatim: 'Latrunculin B (2 μM), nocodazole (10 μM), and taxol (10 μM) were applied 30 minutes before pearling induction to allow complete cytoskeletal disruption or stabilization. Phalloidin staining (for actin) and tubulin immunofluorescence (for microtubules) confirmed drug efficacy.',
    figure: 'Methods',
    section: 'methods'
  },
  
  methodsStats: {
    title: 'Statistical Analysis',
    verbatim: 'All experiments were performed in at least 3 independent biological replicates. Data are presented as mean ± SEM. Statistical comparisons used one-way ANOVA with Tukey\'s post-hoc test for multiple comparisons. P-values < 0.05 were considered significant.',
    figure: 'Methods',
    section: 'methods'
  }
}

// Organized by section for easy rendering
export const paperSections = {
  etc: ['intro', 'fccp', 'rotenone', 'antimycin', 'oligomycin', 'complexIIbypass', 'timing'],
  cyto: ['latrunculin', 'nocodazole', 'taxol'],
  methods: ['methodsETC', 'methodsTMRM', 'methodsCyto', 'methodsStats'],
  conclusions: ['etcConclusion', 'cytoConclusion']
}
