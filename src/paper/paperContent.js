// =============================================================================
// FULL PAPER CONTENT - Sturm et al. 2025
// "The biophysical mechanism of mitochondrial pearling"
// Molecular Biology of the Cell 36:ar142, 1–15, November 1, 2025
// =============================================================================

export const PAPER_METADATA = {
  title: "The biophysical mechanism of mitochondrial pearling",
  authors: [
    "Gabriel Sturm", "Kayley Hake", "Austin E.Y.T. Lefebvre", "Caleb J. Rux",
    "Daria Ivanova", "Alfred Millett-Sikking", "Kevin M. Tharp", "Beiduo Rao",
    "Michael Closser", "Adam James Waite", "Magdalena Precido-Lopez", "Alex T Ritter",
    "Sophie Dumont", "Wen Lu", "Suliana Manley", "Juan C. Landoni", "Wallace F. Marshall"
  ],
  journal: "Molecular Biology of the Cell",
  volume: "36:ar142",
  pages: "1–15",
  date: "November 1, 2025",
  doi: "10.1091/mbc.E25-06-0302",
  received: "Jun 26, 2025",
  revised: "Aug 20, 2025",
  accepted: "Sep 23, 2025",
  affiliations: [
    { letter: "a", institution: "University of California, San Francisco, San Francisco, CA 94158" },
    { letter: "b", institution: "Calico Life Sciences LLC, South San Francisco, CA 94080" },
    { letter: "c", institution: "Université de Genève, Geneva, Switzerland 1211" },
    { letter: "d", institution: "Sanford Burnham Prebys Medical Discovery Institute, San Diego, CA 92037" },
    { letter: "e", institution: "Altos Labs, Redwood City, CA 94065" },
    { letter: "f", institution: "Swiss Federal Institute of Technology Lausanne, Lausanne, Switzerland 1015" }
  ],
  correspondingAuthor: "Wallace F. Marshall (wallace.ucsf@gmail.com)",
  github: "https://github.com/gav-sturm/Mitochondrial_Pearling"
}

// =============================================================================
// ABSTRACT & SIGNIFICANCE
// =============================================================================
export const ABSTRACT = `Mitochondrial networks exhibit remarkable dynamics that are driven in part by fission and fusion events. However, there are other reorganizations of the network that do not involve fission and fusion. One such exception is the elusive "beads-on-a-string" morphological transition of mitochondria. During such transitions, the cylindrical tubes of the mitochondrial membrane transiently undergo shape changes to a string of "pearls" connected along thin tubes. These dynamics have been observed in many contexts and given disparate explanations. Here, we unify these observations by proposing a common underlying mechanism based on the biophysical properties of tubular fluid membranes, for which it is known that, under particular regimes of tension and pressure, membranes reach an instability and undergo a shape transition to a string of connected pearls.

First, we use high-speed light-sheet microscopy to show that transient, short-lived pearling events occur spontaneously in the mitochondrial network in every cell type we have examined, including during T-cell activation, neuronal firing, and replicative senescence. This high-temporal data reveals two distinct classes of spontaneous pearling, triggered either by ionic flux or cytoskeleton tension. We then induce pearling with chemical, genetic, and mechanical perturbations and establish three main physical causes of mitochondrial pearling: 1) ionic flux producing internal osmotic pressure, 2) membrane packing lowering bending elasticity, and 3) external mechanical force increasing membrane tension. Pearling dynamics thereby reveal a fundamental biophysical facet of mitochondrial biology. We suggest that pearling should take its place beside fission and fusion as a key process of mitochondrial dynamics, with implications for physiology, disease, and aging.`

export const SIGNIFICANCE_STATEMENT = [
  "Mitochondria undergo dynamic shape changes critical for cell function. Beyond fission and fusion, this work identifies \"mitochondrial pearling,\" a transient \"beads-on-a-string\" morphology, as a key feature of mitochondrial dynamics.",
  "Pearling occurs spontaneously across diverse cell types and physiological contexts like T-cell activation, neuronal firing, and replicative senescence.",
  "We establish a unifying biophysical mechanism, the Rayleigh-Plateau instability, driven by forces of osmotic pressure, mechanical tension, and membrane elasticity."
]

// =============================================================================
// PANEL 1: OVERVIEW / INTRODUCTION
// =============================================================================
export const PANEL_1_CONTENT = {
  panelId: 1,
  panelName: "Overview",
  figureName: "Figure 1A",
  sections: [
    {
      title: "Historical Context",
      text: `Mitochondria form networks that continually reorganize via fission and fusion (Giacomello et al., 2020; Tábara et al., 2024). A less appreciated behavior of mitochondria is the transient formation of "beads-on-a-string" morphology (Figure 1A), first observed in 1915 by Margaret and Warren Lewis (Lewis and Lewis 1915). This morphology has been observed in numerous biological contexts and has been referred to as "beads-on-a-string" (Griparic et al., 2004), "COMIC" (Cho et al., 2017), "MOAS" (Zhang et al., 2016), "nodules," "condensation," "beading," "fragmentation sites" (Griparic et al., 2004; Stavru et al., 2013), and "thread-grain transitions" (Skulachev et al., 2004).`
    },
    {
      title: "Observations Across Species",
      text: `Sightings include the muscle cells of Caenorhabditis elegans (Labrousse et al., 1999), the hypocotyl cells of Arabidopsis plants (Jaipargas et al., 2015), during the growth phase and meiosis of budding yeast (Legesse-Miller et al., 2003; Sawyer et al., 2019) and mitochondrial disease patient-derived cells (Cartes-Saavedra et al., 2023). Additionally, beads-on-a-string mitochondria have been observed in postmortem brains of healthy, aged, Alzheimer's, and hypoxic-treated mice and humans (Breckwoldt et al., 2014; Zhang et al., 2016; Wei et al., 2020).`
    },
    {
      title: "Previous Hypotheses",
      text: `It has been proposed that the mitochondrial fission machinery based on dynamin-like protein Drp1, could provide a force to constrict the mitochondrial membrane into pearls. However, DRP1 knockout cells have increased rather than decreased pearling rates (Breckwoldt et al., 2014; Lee and Yoon, 2014). Other hypothesized explanations for this phenomenon include reactive oxygen species (ROS) generation (Hemel et al., 2024), endoplasmic reticulum (ER) constrictions around the mitochondrial tube, cytoskeleton remodeling, and nonconventional permeability transition pores (mPTP; Yoon et al., 2023), but none have been able to fully explain the experimental observations.`
    },
    {
      title: "The Rayleigh-Plateau Instability",
      text: `A different mechanism for these dynamics comes from the physics of the Rayleigh-Plateau instability governed by the Helfrich model of elastic membranes (Helfrich, 1973; Bar-Ziv and Moses, 1994; Gonzalez-Rodriguez et al., 2015). A cylinder is not actually the minimal surface area shape for an elongated membrane tube. If the surface is folded into sinusoidal curves, the same internal volume can be enclosed with a smaller surface area. Membrane tubes tend to be cylindrical because the energy of bending a membrane is substantially larger than the energy of stretching it; thus, the lowest energy state is one in which the surface is minimally curved (cylinder) at the expense of having to stretch to accommodate the internal volume.

If membrane tension is increased, by inflating the internal volume or by applying mechanical pulling forces, the energy balance shifts such that the stretching term becomes larger than the bending term, resulting in a lower energy state in which the membrane curves into pearls (Bar-Ziv and Moses, 1994; Goldstein et al., 1996; Seifert, 1997; Markin et al., 1999).`
    },
    {
      title: "Three Causes of Pearling",
      text: `Any cylindrical tube of membranes, including double membranes such as cellular membranes, and reticulated organelle networks like mitochondria, will undergo a spontaneous shape transition when the energy stored by membrane stretching exceeds the elastic energy stored by membrane bending. These energies are determined by the organelle's physical properties; in particular, membrane tension and elastic modulus. The membrane can reach this threshold from:

1) Increased internal osmotic pressure
2) Increased external mechanical tension  
3) Reduced bending elasticity (i.e., stiffness)

In accordance with this mechanism, we refer to this dynamical phenomenon as mitochondrial pearling.`
    },
    {
      title: "Mitochondria Are Unique",
      text: `Such pearling-like forms have been described in plasma membranes, axons, microtubule-associated proteins, contractile vacuoles, and the ER. However, because the mitochondrion has an inner membrane that is electrochemically coupled and highly structured into helicoid cristae (Mendelsohn et al., 2022), it has an elastic modulus an order of magnitude greater than typical double membranes of its size (Gonzalez-Rodriguez et al., 2015). These properties make it particularly resistant to deformation and thereby physically unique among cellular organelles.`
    }
  ],
  keyFindings: [
    "Pearling first observed in 1915 by Lewis & Lewis",
    "DRP1 knockout increases (not decreases) pearling",
    "Rayleigh-Plateau instability explains the physics",
    "Three causes: pressure, tension, elasticity"
  ]
}

// =============================================================================
// PANEL 2: CELL TYPES
// =============================================================================
export const PANEL_2_CONTENT = {
  panelId: 2,
  panelName: "Cell Types",
  figureName: "Figure 1B-G",
  sections: [
    {
      title: "Spontaneous Pearling Across Cell Types",
      text: `Live-cell time-lapse imaging of individual mitochondria tubules revealed that mitochondria will occasionally transition into pearled units connected by thin membrane tubules, which persist transiently before returning to a uniform shape (Figure 1B; Supplemental Movie S1). These events have previously been observed in standard imaging conditions in mammalian cells such as U2OS, HEK293, HepG2, MEFs, and cortical neurons. Those reports documented events lasting 5 s to 2 min, with each mitochondrion having a 10–50% chance of pearling every 10 min, depending on cell type.`
    },
    {
      title: "High-Speed Light-Sheet Imaging",
      text: `Here, we start by extending these reports using a single-objective light-sheet (SOLS) microscope (also known as "Snouty"; Millett-Sikking and York, 2019) to image whole-cell mitochondrial networks in 3D at 2 Hz (i.e., 2 vol/s) with minimal phototoxicity compared with standard three-dimensional imaging. We found transient pearling events in every cell type studied, which included U2OS, HEK293, COS7 (monkey), RPE1, Jurkat cells, primary human CD8 T-cells, primary human fibroblasts, iPSC-derived neurons, and budding yeast.`
    },
    {
      title: "Pearling Kinetics",
      text: `Using the SOLS microscope, full cylinder-pearl-cylinder transitions occurred in as little as 2 s (0.5 Hz) (Figure 1C). Based on these dynamics, a typical confocal microscope (<0.2 Hz) would miss up to 27% of pearling events, depending on the cell type. Additionally, imaging with SOLS microscopy at 1 Hz revealed that the probability of a pearling event can vary widely between cell types: In a 10-min interval, it can be as low as 1.4% of mitochondria in iPSC-derived neurons or as high as 22.3% of mitochondria in U2OS cells.`
    },
    {
      title: "Conserved Pearl Geometry",
      text: `Mitochondria that have pearled tend to undergo second and third events within regular time intervals of 10–14 s (Figure 1E). The shape of these pearls across cell types was highly conserved with an average width (i.e., cross-diameter) of 320–480 nm and peak-to-peak distance between pearls of 0.8–1.3 μm (Figure 1, F and G).`
    },
    {
      title: "Physiological Contexts",
      text: `We also observed pearling events during reconstituted physiological events:

1) iPSC-derived neurons: Spontaneous pearling temporally correlated with baseline action potentials tracked by cytoplasmic calcium flickering, as well as cell-wide mitochondrial pearling during chemically-induced (50 mM KCl) action potentials.

2) T-cells: Frequent transient pearls formed at the immune synapses of both primary human CD8 T-cells and Jurkat cells when conjugated with Raji cells pulsed with the superantigen Staphylococcus enterotoxin E (SEE).

3) Senescent fibroblasts: Primary senescent human fibroblasts serially passaged until replicative senescence had pearling events propagating across the entirety of their hyper-fused mitochondrial networks.

These vastly different biological contexts support the ubiquitous and physiological nature of mitochondrial pearling.`
    }
  ],
  quantitativeData: [
    { parameter: "Imaging speed", value: "2 Hz (2 vol/s)", note: "SOLS microscope" },
    { parameter: "Fastest transition", value: "2 seconds", note: "cylinder→pearl→cylinder" },
    { parameter: "Events missed by confocal", value: "up to 27%", note: "at <0.2 Hz" },
    { parameter: "Pearling rate (neurons)", value: "1.4%", note: "per 10 min" },
    { parameter: "Pearling rate (U2OS)", value: "22.3%", note: "per 10 min" },
    { parameter: "Repeat interval", value: "10-14 sec", note: "for sequential events" },
    { parameter: "Pearl width", value: "320-480 nm", note: "cross-diameter" },
    { parameter: "Peak-to-peak distance", value: "0.8-1.3 μm", note: "between pearls" }
  ],
  cellTypes: [
    "U2OS", "HEK293", "COS7 (monkey)", "RPE1", "Jurkat T-cells",
    "Primary human CD8 T-cells", "Primary human fibroblasts",
    "iPSC-derived neurons", "Budding yeast"
  ]
}

// =============================================================================
// PANEL 3: TWO CLASSES
// =============================================================================
export const PANEL_3_CONTENT = {
  panelId: 3,
  panelName: "Two Classes",
  figureName: "Figure 1H-L",
  sections: [
    {
      title: "Two Distinct Classes",
      text: `Colabeling the mitochondrial inner membrane and mitochondrial calcium (Mito-R-GECO1; Wu et al., 2014) revealed that spontaneous pearling events fall into two distinct classes occurring at similar frequencies.`
    },
    {
      title: "Class I: Calcium-Associated Shrinking",
      text: `Class I consisted of those preceded by a rise in calcium, accompanied by a shrinking of the tubule length (Figure 1H). Class I calcium-associated pearling events tended to shrink the mitochondrial length, such that all peripheral branches were compacted into a smaller area (Supplemental Movies S3 and S12).`
    },
    {
      title: "Class II: Mechanical Elongation",
      text: `Class II events were those not preceded by a detectable increase in calcium but were accompanied by elongation of the tubule (Figure 1I). Close examination of class II elongation events revealed the tips of the mitochondria appeared to be pulled into thin protrusions, 180–300 nm in width, projecting outwards 1–6 μm (Supplemental Movie S11), and tended to precede fission events, consistent with motor-driven pulling of mitochondria (Cho et al., 2017).`
    },
    {
      title: "Distinguishing Features",
      text: `Tracking structure and movement over time (Figure 1J) showed class II elongation-associated pearling events recovered faster and maintained a straight path throughout the event. A small subset of events displayed both elongation and calcium uptake, but shrinking never occurred without calcium uptake (Figure 1, K and L). The ratio of elongation-associated to calcium-associated event frequencies differed by cell type, with the highest ratio in primary fibroblasts (8:2), followed by U2OS (7:4), and HEK (1:5) cells.`
    },
    {
      title: "Biophysical Interpretation",
      text: `In terms of the Rayleigh-Plateau instability, we hypothesized that these two classes of spontaneous events may reflect two different physical forces, with class I driven by changes to internal ionic pressure that swelled the internal volume and class II driven by external mechanical pulling that stretched the membrane. In both cases, the energetic contribution of membrane tension increased until it exceeded the energetic contribution of bending elasticity, at which point the membrane transitioned to the pearled shape to minimize its surface area.`
    }
  ],
  comparisonTable: [
    { feature: "Calcium signal", classI: "Precedes pearling", classII: "Not detected" },
    { feature: "Tubule length", classI: "Shrinks", classII: "Elongates" },
    { feature: "Recovery speed", classI: "Slower", classII: "Faster" },
    { feature: "Path during event", classI: "Compacts branches", classII: "Straight path" },
    { feature: "Physical driver", classI: "Osmotic pressure", classII: "Mechanical tension" },
    { feature: "Protrusion width", classI: "N/A", classII: "180-300 nm" }
  ],
  cellTypeRatios: [
    { cellType: "Primary fibroblasts", ratio: "8:2", dominant: "Class II" },
    { cellType: "U2OS", ratio: "7:4", dominant: "Class II" },
    { cellType: "HEK", ratio: "1:5", dominant: "Class I" }
  ]
}

// =============================================================================
// PANEL 4: OSMOTIC PRESSURE
// =============================================================================
export const PANEL_4_CONTENT = {
  panelId: 4,
  panelName: "Osmotic Stress",
  figureName: "Figure 2",
  sections: [
    {
      title: "Osmotic Shock Experiments",
      text: `We then investigated the mechanism of class I pearling events. The most likely source of internal pressure would be the uptake of ions into the mitochondrial interior, driving water molecules into the mitochondrial matrix, creating osmotic pressure. Osmotic shock is known to cause pressure-driven pearling instability in membrane tubes (Al-Izzi et al., 2018).

To confirm that internal pressure can pearl mitochondria, we replicated the osmotic shock experiment of Margaret Lewis conducted in 1915 using repetitive media changes between hyper- and hypo-osmotic media. By replacing the cell medium (280 mOsm, isotonic) with a hypotonic solution of 0.1× PBS (28 mOsm, i.e., low-salt water), pearling was induced across the entire mitochondrial network. This was subsequently reversed by swapping media back to the original medium or a balanced salt solution of 1× PBS (280 mOsm; Figure 2, A and B).`
    },
    {
      title: "Reversible Transitions",
      text: `Additionally, swapping media with a hypertonic solution of 10× PBS (2800 mOsm) resulted in mitochondria becoming flaccid spaghetti-like cylinders with minimal movement. When the hyperosmotic media was replaced with hypo-osmotic media, pearls appeared. Repetition between these two conditions converted the mitochondria between flaccid (hypertonic) to pearled (hypotonic) states up to five times until the cells detached from the cover glass.`
    },
    {
      title: "Chemical Inducers",
      text: `To determine whether a specific ion or channel regulates mitochondrial osmotic pressure, we performed perturbation experiments using several chemical agents capable of altering mitochondrial ionic balance (Table 1). Calcium and potassium ionophores, channel activators, detergents, fixatives, and compounds with more complex target sets, such as bongkrekic acid (BKA) and phomoxanthone A (PXA), all induced cell-wide mitochondrial pearling within a minute of treatment (Figure 2C).

To confirm that these agents acted through their respective ionic species, we colabeled cells with mitochondrial calcium marker Mito-R-Geco1. As expected, the calcium ionophore ionomycin, as well as thapsigargin, induced an uptake in mitochondrial calcium that preceded the onset of pearling. The potassium ionophore, valinomycin, and the BKCa channel activator, NS1619, caused cell-wide pearling that did not always accompany calcium uptake, suggesting multiple ion species can induce mitochondrial pearling.`
    },
    {
      title: "Hypertonic Rescue",
      text: `Confirming that all of these compounds act via osmotic pressure, adding 1.5× PBS (420 mOsm/L) into the media containing the chemical agent rescued pearled morphology (Figure 2J). Finally, and most importantly, when cells were placed in a hyperosmotic solution of 10× PBS (2800 mOsm/L), the calcium ionophore ionomycin still caused calcium uptake in mitochondria, but tubules remained flaccid, without any visible pearling or rise in membrane curvature (Figure 2, K and L). Only after removal of the hypertonic media did the mitochondria transition to pearls.

This is direct evidence that osmotic pressure mediated the effect of ionic flux. This shared property amongst diverse chemical inducers of pearling indicated that it is unlikely that a single molecular ligand-binding mechanism can explain the shared dynamics of such experiments. Instead, osmotic pressure itself, being the common feature in all cases, is the driving force of these pearling events.`
    }
  ],
  chemicalAgentsTable: [
    { inducer: "Ionomycin", concentration: "2–20 μM", onset: "15–45 sec", target: "Calcium ionophore", fccp_dependent: false, hypertonic_recovery: true },
    { inducer: "Thapsigargin", concentration: "0.2–10 μM", onset: "20–50 sec", target: "SERCA pump inhibitor", fccp_dependent: false, hypertonic_recovery: true },
    { inducer: "Valinomycin", concentration: "10 μM", onset: "20–50 sec", target: "Potassium ionophore", fccp_dependent: false, hypertonic_recovery: true },
    { inducer: "NS1619", concentration: "10-30 μM", onset: "60-90 sec", target: "BKCa channel activator", fccp_dependent: true, hypertonic_recovery: true },
    { inducer: "PXA", concentration: "10 μM", onset: "30-60 sec", target: "Fungal toxin", fccp_dependent: false, hypertonic_recovery: true },
    { inducer: "BKA", concentration: "10 μM", onset: "15-45 sec", target: "ATP/ADP translocase & mPTP inhibitor", fccp_dependent: false, hypertonic_recovery: true },
    { inducer: "Digitonin", concentration: "10 μM", onset: "5-35 sec", target: "Membrane permeabilization", fccp_dependent: false, hypertonic_recovery: true },
    { inducer: "PFA", concentration: "4%", onset: "30-60 sec", target: "Chemical fixative", fccp_dependent: null, hypertonic_recovery: true }
  ],
  osmolarityValues: [
    { condition: "Isotonic (DMEM)", value: "280 mOsm" },
    { condition: "Hypotonic (0.1× PBS)", value: "28 mOsm" },
    { condition: "Hypertonic (10× PBS)", value: "2800 mOsm" },
    { condition: "Rescue solution", value: "420 mOsm (1.5× PBS)" }
  ]
}

// =============================================================================
// PANEL 5: LASER STIMULATION
// =============================================================================
export const PANEL_5_CONTENT = {
  panelId: 5,
  panelName: "Laser Stimulation",
  figureName: "Figure 3A-F",
  sections: [
    {
      title: "Single-Mitochondrion Precision",
      text: `To experimentally manipulate the pearling dynamics of individual mitochondria, we exposed cells to focused laser light (0.3 mW for 200 ms) pinpointed to individual mitochondrial tubules (Figure 3A). This stimulation photobleached fluorophores within a <1 μm diameter, while inducing pearled morphology in all mitochondrial tubules connected to the tubule targeted by the laser, but not in tubules unconnected to the stimulation point.`
    },
    {
      title: "Network Coupling",
      text: `In primary fibroblasts, with long and fused mitochondrial tubules, laser stimulation induced pearls as far as 140 μm away from the point of stimulation, again highlighting that connected components of the mitochondrial network are biophysically coupled (Figure 3B). Stimulating a single point in a fully fused mitochondrial network induced pearling across the entire cell (Figure 3C).`
    },
    {
      title: "Recovery Dynamics",
      text: `As with spontaneous pearling, laser-induced pearls recovered a cylindrical morphology on average 15 s post laser stimulation (Figure 3D), and did on occasion revert to a pearl morphology within 60 s post-stimulation. Pearls induced by laser stimulation tended to have farther peak-to-peak distances than spontaneous events but otherwise maintained similar pearl structure and dynamics to spontaneous events (Figure 3E).`
    },
    {
      title: "Osmotic Mechanism Confirmed",
      text: `Colabeling with Mito-R-GECO1 revealed a rise in mitochondrial calcium uptake that sometimes preceded the onset of pearls. These pearling events were all marked by retraction of branching tubules, suggesting a shared mechanism for class I spontaneous pearling events (Figure 3F). Like chemical inducers of pearling, laser stimulation did not pearl mitochondria when cells were placed in hypertonic media (Figure 3D), suggesting osmotic pressure is also the downstream driver of pearling resulting from laser stimulation.`
    }
  ],
  laserParameters: [
    { parameter: "Wavelength", value: "405 nm" },
    { parameter: "Power at sample", value: "0.3 mW" },
    { parameter: "Pulse duration", value: "200 ms" },
    { parameter: "Bleach diameter", value: "<1 μm" },
    { parameter: "Max propagation distance", value: "140 μm" },
    { parameter: "Average recovery time", value: "15 sec" }
  ]
}

// =============================================================================
// PANEL 6: FRAP
// =============================================================================
export const PANEL_6_CONTENT = {
  panelId: 6,
  panelName: "FRAP Analysis",
  figureName: "Figure 3G-I",
  sections: [
    {
      title: "Matrix Connectivity During Pearling",
      text: `We confirmed material exchange between the matrices of adjacent pearls by FRAP in individual pearls (Figure 3G). Fluorescence recovery within photobleached spontaneous and laser-induced pearls took 9.6 s and 7.1 s, respectively (p = 0.98; Figure 3, H and I).`
    },
    {
      title: "Recovery Statistics",
      text: `Most pearls (>70%) recovered from depletion, indicating that pearled mitochondria maintain matrix flow between connected inner membranes. The few pearls that did not recover were all located at the tips of mitochondrial tubules, had independent movements from the adjacent tubule, and thus likely underwent complete fragmentation during the pearling event.`
    }
  ],
  quantitativeData: [
    { parameter: "Spontaneous FRAP t½", value: "9.6 sec" },
    { parameter: "Laser-induced FRAP t½", value: "7.1 sec" },
    { parameter: "Statistical comparison", value: "p = 0.98 (no difference)" },
    { parameter: "Recovery rate", value: ">70%" },
    { parameter: "Non-recovering location", value: "Tips of tubules" }
  ],
  keyFinding: "Pearled mitochondria maintain matrix flow between connected inner membranes — the constrictions do not fully sever the compartment."
}

// =============================================================================
// PANEL 7: ETC DEPENDENCE
// =============================================================================
export const PANEL_7_CONTENT = {
  panelId: 7,
  panelName: "ETC Dependence",
  figureName: "Figure 3J-N",
  sections: [
    {
      title: "ETC Inhibitor Effects",
      text: `To uncover cellular properties regulating mitochondrial pearling, we applied a series of functional markers and chemical inhibitors and then induced pearling with laser stimulation. As with other inducers of pearling, depolarizing mitochondria with FCCP reduced pearl formation after laser stimulation by 94% (Figure 3J). Similarly, inhibiting ETC complex I, III, and V with rotenone, antimycin A, or oligomycin, mitigated pearl curvature by 76%, 79%, and 59%, respectively.

Note that these ETC inhibitors independently raised baseline curvature by two-fold before laser stimulation (i.e., caused partial pearl formation). Overall, depolarization with FCCP had the most dramatic reduction in the formation of pearls by laser stimulation.`
    },
    {
      title: "Recovery Kinetics",
      text: `While untreated cells took on average 10 s to recover back to a uniform morphology, oligomycin-treated cells delayed recovery to 35 s (p < 0.01). This may be because inhibiting the ATP synthase causes mild hyperpolarization on the inner membrane (Nicholls and Budd, 2000) or due to off-target effects on actin polymerization (Chakrabarti et al., 2022).`
    },
    {
      title: "Cytoskeleton Effects",
      text: `Similar to oligomycin, laser stimulation of mitochondrial tubules following depolymerization of the actin cytoskeleton with latrunculin B resulted in a permanent transition to pearl morphology that did not recover to the cylindrical shape (Figure 3K). These pearls progressively accumulated into larger pearls, as seen downstream of chemically induced pearls.

In contrast, with microtubule polymerization inhibited, pearls had reduced curvature by ~10% and recovered back to baseline curvature 10 s faster than controls. Further, the microtubule stabilizing agent, taxol, mimicked the behavior of latrunculin B, preventing recovery to a uniform morphology. This suggested that actin was necessary for class I pearling events to re-extend back to a cylindrical morphology.`
    },
    {
      title: "Membrane Potential Dynamics",
      text: `Colabeling with the membrane potential marker, tetramethylrhodamine, ethyl ester, perchlorate (TMRE), revealed that the inner mitochondrial membrane (IMM) depolarized after the onset of pearling and recovered back to baseline after 70% of laser-induced pearling events (Figure 3, L and M). This recovery often occurred on specific portions of the original tubule that had separated during pearl formation.

As previously reported, pearl shapes recovered back to a cylindrical shape faster than the recovery of membrane potential (Figure 3N; Lee and Yoon, 2014). Interestingly, membrane potential recovery was necessary for a second induction of pearling on the same tubule by laser stimulation.`
    }
  ],
  inhibitorEffects: [
    { inhibitor: "FCCP", target: "Depolarization", inhibition: "94%", recovery: "Blocked" },
    { inhibitor: "Rotenone", target: "Complex I", inhibition: "76%", recovery: "Normal" },
    { inhibitor: "Antimycin A", target: "Complex III", inhibition: "79%", recovery: "Normal" },
    { inhibitor: "Oligomycin", target: "Complex V (ATP synthase)", inhibition: "59%", recovery: "Delayed (35s vs 10s)" },
    { inhibitor: "Latrunculin B", target: "Actin", inhibition: "None", recovery: "Permanent pearling" },
    { inhibitor: "Nocodazole", target: "Microtubules", inhibition: "~10% curvature", recovery: "Faster (10s earlier)" },
    { inhibitor: "Taxol", target: "Microtubule stabilization", inhibition: "None", recovery: "Prevented" }
  ]
}

// =============================================================================
// PANEL 8: GENETICS
// =============================================================================
export const PANEL_8_CONTENT = {
  panelId: 8,
  panelName: "Genetics",
  figureName: "Figure 4G",
  sections: [
    {
      title: "Membrane Scaffolding Molecules",
      text: `The mechanical properties of mitochondrial tubules depend on membrane composition, including cholesterol, cardiolipin, and the MICOS complex. Depleting cholesterol with atorvastatin (24 h of 50 μM) blocked pearling in response to laser-stimulation. Without sufficient cholesterol, the mitochondrial membrane may have been too fluid to hold tension and undergo a pearling transition.`
    },
    {
      title: "MICOS Complex",
      text: `On the other hand, knockout of the MICOS complex genes, MIC10, MIC12, MIC19, and MIC60, all increased the frequency of spontaneous pearling events by 13.6% to 18.4% (p < 0.0001; Figure 4G). These genes support a variety of MICOS properties, including the junction's membrane curvature (MIC10), complex subunit bridging (MIC19), and inner-to-outer membrane connections (MIC60), indicating that the integrity of the entire complex stabilizes the tubular shape and limits pearling transitions.

We suspect that disruption of cristae lamella folding decreases the membrane's exceptionally high bending modulus, and thereby basal levels of tension more easily exceed its elasticity and cross the pearling instability.`
    },
    {
      title: "Cardiolipin",
      text: `Removal of the cardiolipin synthesis gene, TAZ1, or CRD1, increased the frequency of spontaneous pearling events by +9.4% (p < 0.001) and +6.7% (p = 0.12) compared with wildtype, respectively. This can be explained by cardiolipin's unique lipid properties in the IMM, supporting cristae invaginations in the inner membrane (Jiang et al., 2022).`
    },
    {
      title: "Fission Machinery",
      text: `Several studies reported increased pearling when DRP1 and related fission machinery were removed (Lee and Yoon, 2014; Cho et al., 2017; Hemel et al., 2024), showing that DRP1-mediated fission is not required. In our time-lapse data of budding yeast mitochondria, knockout of fission machinery DNM1 and FIS1 did not significantly increase the rate of pearling with a +3.3% (n.s.) and +1.5% (n.s.) compared with wild type, respectively (Figure 4G).`
    }
  ],
  geneticScreenData: [
    { gene: "WT (CGY14.31)", category: "Wild-type", pearlingChange: "6.3% baseline", pValue: "-" },
    { gene: "DNM1", category: "Fission", pearlingChange: "+3.3%", pValue: "n.s." },
    { gene: "FIS1", category: "Fission", pearlingChange: "+1.5%", pValue: "n.s." },
    { gene: "TAZ1", category: "Cardiolipin", pearlingChange: "+9.4%", pValue: "<0.001" },
    { gene: "CRD1", category: "Cardiolipin", pearlingChange: "+6.7%", pValue: "0.12" },
    { gene: "GEM1", category: "Ionic flux", pearlingChange: "+7.3%", pValue: "n.s." },
    { gene: "MIC10", category: "MICOS", pearlingChange: "+13.0%", pValue: "<0.0001" },
    { gene: "MIC12", category: "MICOS", pearlingChange: "+15.7%", pValue: "<0.0001" },
    { gene: "MIC19", category: "MICOS", pearlingChange: "+22.8%", pValue: "<0.0001" },
    { gene: "MIC60", category: "MICOS", pearlingChange: "+27.6%", pValue: "<0.0001" }
  ]
}

// =============================================================================
// PANEL 9: ULTRASTRUCTURE (STED/FIB-SEM)
// =============================================================================
export const PANEL_9_CONTENT = {
  panelId: 9,
  panelName: "Ultrastructure",
  figureName: "Figure 4A-F",
  sections: [
    {
      title: "STED Microscopy",
      text: `Using super-resolution STED imaging, we characterized mitochondrial cristae ultrastructure of pearls. The cristae of laser-induced pearls (class I) under STED resembled the helicoidal ramp structures of the Mic60 complex, maintaining crista junctions (Chabanon and Rangamani, 2019; Stoldt et al., 2019; Figure 4A).`
    },
    {
      title: "Structural Changes",
      text: `Live-cell STED imaging confirmed a 20.4% increase in cross-sectional area and 70.7% increase in inter-cristae distance at the onset of laser-induced pearling (Figure 4, B and C). Pearls were connected by a continuous inner membrane and often contained nucleoids (Figure 4, D and E). However, pearls were also seen that did not contain nucleoids.`
    },
    {
      title: "FIB-SEM Ultrastructure",
      text: `Using a previously published whole-cell FIB-SEM 8-nm isotropic dataset of ID8 ovarian cancer cells attacked by cytotoxic CD8 T-cells, we identified high-electron dense (i.e., "condensed"; Hackenbrock, 1966) cristae ultrastructure amongst pearled mitochondria proximal to the immune synapse (Figure 4F).

This particular immune context is marked by calcium waves emanating from the synaptic cleft between the T-cell and target ID8 cell, thus generating the necessary osmotic pressure needed for class I pearling events. We note that pearl-shaped mitochondria were also present further away from the synapse without high-electron-dense cristae. This high-resolution data confirmed that both outer and inner membranes transition to constricted pearl shapes and both membranes remain connected across the pearled tubule.`
    }
  ],
  quantitativeData: [
    { parameter: "Cross-sectional area increase", value: "+20.4%", significance: "p < 0.01" },
    { parameter: "Inter-cristae distance increase", value: "+70.7%", significance: "p < 0.0001" },
    { parameter: "FIB-SEM resolution", value: "8 nm isotropic", significance: "-" }
  ]
}

// =============================================================================
// PANEL 10: BIOPHYSICAL MODEL
// =============================================================================
export const PANEL_10_CONTENT = {
  panelId: 10,
  panelName: "Model",
  figureName: "Figure 7",
  sections: [
    {
      title: "Unified Mechanism",
      text: `Our biophysical model of mitochondrial pearling describes the organelle as a network of membranes under tension that exists near a critical threshold of instability. Under sufficient tension, these tubules collapse and reorganize into thinly connected spherical units. This instability is regularly crossed due to three types of physical changes:

1) Osmotic pressure resulting from ionic flux of cations into the mitochondrial matrix
2) Changes to the elasticity of the membrane, such as the removal of cristae junctions
3) External forces pulling on the membrane

Ultimately, all three physical changes can result in the membrane tension surpassing its bending energy (Figure 7). This biophysical mechanism unifies mitochondrial pearling events observed in diverse chemical, physical, genetic, and physiological scenarios.`
    },
    {
      title: "Pressure-Mediated (Figure 7A)",
      text: `Contact sites with other organelle systems introduce ionic flux on the mitochondrial membrane. Ionic flow into the mitochondria causes an osmolarity difference between the inside of the mitochondria causing an influx in water. Osmotic pressure increases tension on the membrane which exceeds its bending elasticity and collapses the mitochondrial tubule into pearls.`
    },
    {
      title: "Elasticity-Mediated (Figure 7B)",
      text: `Alteration to components of the mitochondrial membrane such as cholesterol, cardiolipin, and cristae organization change the elasticity of the membrane and can collapse the tubular mitochondria into pearls.`
    },
    {
      title: "Tension-Mediated (Figure 7C)",
      text: `Molecular motors traffic mitochondria and introduce external mechanical tension through pulling forces on the membrane. Mechanical tension exceeds the bending elasticity of the membrane and collapses the mitochondria tubule into pearls, following a Rayleigh-Plateau "pearling" instability.`
    },
    {
      title: "Electrochemical Coupling",
      text: `Our findings indicate that the membrane polarization maintained by the IMM is a primary regulator of pearling transitions. This suggests that the flux of ions and water that builds tension on the IMM is supported by the electrical coupling of the IMM. We postulate that membrane polarization may induce a conformation of lipids that supports increased tension on the membrane. Without the electrochemical gradient, mitochondrial membranes become "soft" with disorganized lipids and thereby unable to maintain higher tension states.`
    }
  ],
  equation: {
    description: "Pearling instability threshold",
    formula: "σ > κ/R²",
    variables: {
      "σ": "Membrane tension",
      "κ": "Bending rigidity (~20 kT for mitochondria)",
      "R": "Tubule radius"
    },
    interpretation: "When tension exceeds this threshold, the cylinder becomes unstable and transitions to pearls"
  }
}

// =============================================================================
// PANEL 11: MECHANICAL FORCE / FISSION CONNECTION
// =============================================================================
export const PANEL_11_CONTENT = {
  panelId: 11,
  panelName: "Mechanical Force",
  figureName: "Figure 6",
  sections: [
    {
      title: "Microneedle Experiments",
      text: `The chemical and laser induction of pearling described above can all be explained by the influx of ions resulting in mitochondrial shrinkage, swelling, and osmotic pressure. An alternative mechanism for pearling via the Rayleigh-Plateau instability could involve mechanical forces pulling on the membrane, thus explaining class II stretching-associated spontaneous pearling events.

To test this idea, we applied mechanical forces to individual mitochondrial tubules using a fluorescently-labeled glass microneedle with a triple-axis (x, y, and z) 56 nm step-motor (Figure 6A; Suresh et al., 2022). Bringing the microneedle within a micron of the mitochondrial tubule induced rapid and transient pearling of the selected mitochondrion (Figure 6B).`
    },
    {
      title: "Depolarization Blocks Mechanical Pearling",
      text: `Like laser-induced pearling, depolarizing the mitochondria with FCCP inhibited the ability of needle force to convert tubules to pearls (Figure 6E). Attempting to further manipulate the tubule by pulling the depolarized tubule largely resulted in cutting (i.e., mechanical fission) at the point of needle manipulation.`
    },
    {
      title: "Global vs Local Pearling",
      text: `Regardless of whether the mitochondria were polarized or not, insertion of the needle into the cell often induced a rise in cell-wide mitochondrial calcium uptake, quickly followed by mitochondrial pearling across the entire cell (Figure 6, C and D). These global pearling events may be a result of actin waves caused by the introduction of the needle into the cell.

To overcome the needle's tendency to cause global pearling, the actin polymerization inhibitor, Latrunculin B, was applied (1 μM for 30–60 min). In these cells, manipulated mitochondria tubules were more likely to undergo localized pearling specifically at the targeted mitochondria, while nonmanipulated mitochondria remained stably cylindrical (Figure 6, C and D) and showed minimal calcium uptake (Figure 6G).`
    },
    {
      title: "Force Precedes Calcium",
      text: `This further dispels the idea that actin is itself the constrictive actor that forms mitochondrial pearls. With actin inhibited, pulling with the needle caused pearling specifically on the portion of the tubule undergoing deformation (Figure 6H). Further, in some cases, force-induced pearling preceded a rise in calcium uptake by the mitochondria, showing that calcium on its own was not sufficient to induce pearling but required an added mechanical force on the membrane.

Thus, both the internal osmotic pressure of ionic flux as well as the external mechanical tension of the membrane can result in a pearling instability across the mitochondrial tubule.`
    },
    {
      title: "Connection to Fission",
      text: `We hypothesize that Drp1 knockout cells have an increased rate of pearling (Lee and Yoon, 2014; Cho et al., 2017) because in its hyperfused network, pearling events will spread through the whole network, instead of the typical event occurring along a relatively isolated segment of mitochondria. Moreover, without fission, hyperfused mitochondria may enter a higher tension regime, similar to senescent fibroblasts, and thereby more readily cross a pearling instability. Molecular fission machinery may thereby serve to mitigate the physical coupling of pearling, isolating these transitions to smaller regions of the cell.`
    }
  ],
  microneedleParameters: [
    { parameter: "Step motor precision", value: "56 nm" },
    { parameter: "Axes", value: "x, y, z (triple-axis)" },
    { parameter: "Proximity for pearling", value: "<1 μm" },
    { parameter: "Latrunculin B pretreatment", value: "1 μM, 30-60 min" }
  ],
  outcomes: [
    { condition: "Control", outcome: "Global pearling (calcium waves)" },
    { condition: "FCCP (depolarized)", outcome: "Mechanical fission (cutting)" },
    { condition: "Latrunculin B", outcome: "Local pearling at manipulation site" }
  ]
}

// =============================================================================
// CONCLUSION
// =============================================================================
export const CONCLUSION = `Our experimental results indicate that mitochondrial pearling is governed by the biophysical forces of elasticity, pressure, and tension. This mechanism bridges mitochondrial dynamics with ionic flux, molecular motors, and cellular energetics. Pearling is thereby a prime example justifying mitochondria's role as the central processor of the cell (Picard and Shirihai, 2022), simultaneously integrating both biochemical and biophysical signals. Other mitochondrial dynamics, such as fission and fusion, were previously implicated in aging and age-related disease (Sharma et al., 2019). Mitochondrial pearling may similarly advance our understanding of key health transitions. With that in mind, this paper establishes a unified biophysical model to understand the driving forces of mitochondrial pearling.`

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================
export function getPanelContent(panelId) {
  const panelMap = {
    1: PANEL_1_CONTENT,
    2: PANEL_2_CONTENT,
    3: PANEL_3_CONTENT,
    4: PANEL_4_CONTENT,
    5: PANEL_5_CONTENT,
    6: PANEL_6_CONTENT,
    7: PANEL_7_CONTENT,
    8: PANEL_8_CONTENT,
    9: PANEL_9_CONTENT,
    10: PANEL_10_CONTENT,
    11: PANEL_11_CONTENT
  }
  return panelMap[panelId] || null
}

export function getAllPanelSummaries() {
  return [
    { id: 1, name: "Overview", figure: "Fig 1A", topic: "Introduction & Rayleigh-Plateau instability" },
    { id: 2, name: "Cell Types", figure: "Fig 1B-G", topic: "Pearling in 9 cell types, kinetics" },
    { id: 3, name: "Two Classes", figure: "Fig 1H-L", topic: "Class I (Ca²⁺) vs Class II (mechanical)" },
    { id: 4, name: "Osmotic", figure: "Fig 2", topic: "Chemical inducers, hypertonic rescue" },
    { id: 5, name: "Laser", figure: "Fig 3A-F", topic: "Single-mitochondrion precision" },
    { id: 6, name: "FRAP", figure: "Fig 3G-I", topic: "Matrix connectivity during pearling" },
    { id: 7, name: "ETC", figure: "Fig 3J-N", topic: "Electron transport chain dependence" },
    { id: 8, name: "Genetics", figure: "Fig 4G", topic: "MICOS, cardiolipin, fission genes" },
    { id: 9, name: "Ultrastructure", figure: "Fig 4A-F", topic: "STED & FIB-SEM imaging" },
    { id: 10, name: "Model", figure: "Fig 7", topic: "Unified biophysical mechanism" },
    { id: 11, name: "Mechanical", figure: "Fig 6", topic: "Microneedle force experiments" }
  ]
}

export default {
  PAPER_METADATA,
  ABSTRACT,
  SIGNIFICANCE_STATEMENT,
  PANEL_1_CONTENT,
  PANEL_2_CONTENT,
  PANEL_3_CONTENT,
  PANEL_4_CONTENT,
  PANEL_5_CONTENT,
  PANEL_6_CONTENT,
  PANEL_7_CONTENT,
  PANEL_8_CONTENT,
  PANEL_9_CONTENT,
  PANEL_10_CONTENT,
  PANEL_11_CONTENT,
  CONCLUSION,
  getPanelContent,
  getAllPanelSummaries
}
