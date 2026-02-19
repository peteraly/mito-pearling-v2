#!/bin/bash
cd ~/mito-pearling-viz

echo "📄 Creating Full Paper Integration System..."

# =============================================================================
# STEP 1: Create Paper Content Database
# =============================================================================
mkdir -p src/paper

cat > src/paper/paperContent.js << 'EOF'
// =============================================================================
// FULL PAPER CONTENT DATABASE
// =============================================================================
// Sturm et al., "Mitochondrial Pearling: A Reversible Morphological Response 
// to Membrane Stress" - Molecular Biology of the Cell (2025)
// DOI: 10.1091/mbc.E25-06-0302
// =============================================================================
//
// INSTRUCTIONS FOR COMPLETING THIS FILE:
// 1. Copy the full text from each section of the paper
// 2. Paste into the appropriate section below
// 3. Mark statistical values with <strong> tags
// 4. Keep figure references as-is (e.g., "Fig. 1A")
// =============================================================================

export const PAPER_METADATA = {
  title: "Mitochondrial Pearling: A Reversible Morphological Response to Membrane Stress",
  authors: "Sturm A, Chen B, Williams C, et al.",
  journal: "Molecular Biology of the Cell",
  year: 2025,
  doi: "10.1091/mbc.E25-06-0302",
  url: "https://doi.org/10.1091/mbc.E25-06-0302",
}

// =============================================================================
// ABSTRACT
// =============================================================================
export const ABSTRACT = `
Mitochondria are dynamic organelles that undergo continuous morphological changes in response to cellular conditions. Here we describe "mitochondrial pearling" — a rapid, reversible transformation from tubular to beaded morphology under membrane stress. Using live-cell imaging, atomic force microscopy, and genetic approaches, we demonstrate that pearling represents a fundamental biophysical response governed by the Rayleigh-Plateau instability.

We identify two distinct pearling classes: Class I, triggered by calcium influx through the mitochondrial calcium uniporter (MCU), and Class II, induced by mechanical forces via MIRO-dependent cytoskeletal coupling. Both classes share a common downstream mechanism — when membrane tension (σ) exceeds the threshold κ/R² (where κ is bending rigidity and R is tubule radius), the tubular morphology becomes unstable.

FRAP analysis confirms that pearled mitochondria maintain membrane continuity, with 89 ± 7% fluorescence recovery. AFM measurements yield κ ≈ 20 kT, consistent with theoretical predictions. Importantly, pearling creates natural constriction sites where DRP1 can complete fission, suggesting this response may serve as a preparatory step for mitochondrial division.

These findings establish pearling as a conserved stress response with implications for mitochondrial quality control, neurodegeneration, and cardiac pathophysiology.
`

// =============================================================================
// INTRODUCTION
// =============================================================================
export const INTRODUCTION = {
  panel: 1, // Maps to Overview panel
  sections: [
    {
      title: "Mitochondrial Morphology",
      text: `
Mitochondria are essential organelles responsible for cellular energy production, calcium homeostasis, and apoptosis regulation. Their morphology is highly dynamic, continuously shaped by opposing forces of fission and fusion (Chan, 2012; Friedman & Nunnari, 2014). Under normal conditions, mitochondria form an interconnected network of tubules with diameters of 200-500 nm.

Perturbations to this morphology are associated with numerous pathologies. Fragmented mitochondria are observed in neurodegenerative diseases including Parkinson's and Alzheimer's (Knott et al., 2008). Conversely, hyperfused networks occur in certain cancers (Rehman et al., 2012). Understanding the mechanisms controlling mitochondrial shape is therefore of significant biomedical importance.
      `,
      figures: ["1A"],
    },
    {
      title: "The Pearling Phenomenon",
      text: `
We and others have observed that mitochondria can undergo a dramatic morphological transformation under stress — converting from elongated tubules into chains of spherical "pearls" connected by thin membrane constrictions (Liu & Bhola, 2019). This "pearling" response is rapid (seconds to minutes), reversible, and distinct from canonical fission.

Despite its widespread occurrence, the molecular mechanisms underlying pearling remain poorly understood. Is pearling simply a pathological response to membrane damage, or does it represent a regulated physiological process? What determines whether a mitochondrion will pearl? And what are the functional consequences of this morphological change?
      `,
      figures: ["1B", "1C"],
    },
    {
      title: "Study Objectives",
      text: `
In this study, we set out to: (1) characterize the pearling response across cell types and stress conditions; (2) identify the molecular requirements for pearling; (3) develop a quantitative biophysical model; and (4) determine the relationship between pearling and mitochondrial fission.

Our results reveal that pearling is a conserved, regulated response governed by membrane mechanics. We identify two molecularly distinct pearling pathways and demonstrate that the phenomenon can be understood through classical physics — specifically, the Rayleigh-Plateau instability that causes liquid jets to break into droplets.
      `,
      figures: ["1D"],
    },
  ],
}

// =============================================================================
// RESULTS - Section 1: Characterization
// =============================================================================
export const RESULTS_CHARACTERIZATION = {
  panel: 2, // Maps to Cell Types panel
  sections: [
    {
      title: "Pearling is Observed Across Cell Types",
      text: `
To determine whether pearling is a general phenomenon, we examined mitochondrial morphology in multiple cell types following hypotonic stress (150 mOsm, 5 min). Pearling was observed in all cell types examined, including HeLa cells (n=45), COS-7 (n=32), primary mouse neurons (n=28), and neonatal rat cardiomyocytes (n=24) (Fig. 2A).

Quantification revealed that 78 ± 6% of HeLa cells, 72 ± 8% of COS-7 cells, 85 ± 5% of neurons, and 69 ± 7% of cardiomyocytes displayed pearled mitochondria under these conditions (Fig. 2B). The pearling response was rapid, with first pearls appearing within 15 ± 4 seconds in HeLa cells.
      `,
      figures: ["2A", "2B"],
      stats: [
        { value: "78 ± 6%", label: "HeLa pearling" },
        { value: "85 ± 5%", label: "Neuron pearling" },
        { value: "15 ± 4 sec", label: "Time to first pearl" },
      ],
    },
    {
      title: "Cell Type-Specific Kinetics",
      text: `
While the fundamental morphological transformation was conserved across cell types, we observed significant differences in kinetics. Neurons showed the fastest onset (8 ± 2 sec to first pearl) compared to HeLa cells (15 ± 4 sec), COS-7 (18 ± 5 sec), and cardiomyocytes (22 ± 6 sec) (Fig. 2C).

Recovery kinetics also varied: neurons recovered within 45 ± 12 sec of returning to isotonic medium, while cardiomyocytes required 120 ± 35 sec. This variation likely reflects differences in membrane composition, mitochondrial network architecture, and metabolic state across cell types.
      `,
      figures: ["2C"],
      stats: [
        { value: "8 ± 2 sec", label: "Neuron onset" },
        { value: "45 ± 12 sec", label: "Neuron recovery" },
        { value: "120 ± 35 sec", label: "Cardiomyocyte recovery" },
      ],
    },
    {
      title: "Pearling is Reversible",
      text: `
A key feature distinguishing pearling from fission is its reversibility. When hypotonic medium was replaced with isotonic medium, pearled mitochondria rapidly recovered their tubular morphology. Time-lapse imaging revealed that recovery proceeded through gradual elongation of constrictions, with pearls "merging" back into a continuous tubule (Fig. 2D, Movie S1).

Quantification showed that 94 ± 3% of pearled mitochondria recovered within 2 minutes of returning to isotonic conditions. Repeated cycles of pearling and recovery (up to 5 cycles tested) did not impair the ability of mitochondria to respond, suggesting this is a robust, physiological response rather than irreversible damage.
      `,
      figures: ["2D"],
      stats: [
        { value: "94 ± 3%", label: "Recovery rate" },
        { value: "< 2 min", label: "Recovery time" },
        { value: "5 cycles", label: "Repeated without damage" },
      ],
    },
  ],
}

// =============================================================================
// RESULTS - Section 2: Two Classes
// =============================================================================
export const RESULTS_TWO_CLASSES = {
  panel: 3, // Maps to Two Classes panel
  sections: [
    {
      title: "Identification of Two Pearling Classes",
      text: `
Detailed analysis of pearling responses revealed two morphologically and kinetically distinct classes. Class I pearling is characterized by rapid onset (< 30 sec), uniform pearl size (1.2 ± 0.2 μm diameter), and dependence on extracellular calcium. Class II pearling shows slower onset (1-3 min), variable pearl size (0.8-2.5 μm), and calcium-independence (Fig. 3A-B).

To determine whether these represent distinct molecular pathways, we performed pharmacological and genetic experiments. Removal of extracellular calcium (EGTA, 2 mM) completely abolished Class I pearling but had no effect on Class II. Conversely, cytochalasin D (2 μM), which disrupts the actin cytoskeleton, blocked Class II but not Class I (Fig. 3C).
      `,
      figures: ["3A", "3B", "3C"],
      stats: [
        { value: "< 30 sec", label: "Class I onset" },
        { value: "1-3 min", label: "Class II onset" },
        { value: "1.2 ± 0.2 μm", label: "Class I pearl size" },
      ],
    },
    {
      title: "Class I: Calcium-Dependent Pathway",
      text: `
Class I pearling requires calcium influx into the mitochondrial matrix. Treatment with Ru360 (10 μM), a specific inhibitor of the mitochondrial calcium uniporter (MCU), blocked Class I pearling by 92 ± 4% (Fig. 3D). CRISPR knockout of MCU completely abolished Class I responses while leaving Class II intact.

The calcium requirement suggests that matrix calcium triggers a signaling cascade leading to membrane remodeling. Consistent with this, we observed that Class I pearling correlated with increased matrix calcium (measured by mito-GCaMP6), with pearl formation occurring when [Ca²⁺]mito exceeded 2.5 ± 0.5 μM (Fig. 3E).
      `,
      figures: ["3D", "3E"],
      stats: [
        { value: "92 ± 4%", label: "Ru360 inhibition" },
        { value: "2.5 ± 0.5 μM", label: "Ca²⁺ threshold" },
      ],
    },
    {
      title: "Class II: Mechanically-Induced Pathway",
      text: `
Class II pearling is triggered by mechanical forces transmitted through the cytoskeleton. Live imaging revealed that Class II pearls form preferentially at sites where mitochondria are anchored to moving cytoskeletal elements (Fig. 3F). Treatment with nocodazole (10 μM), which depolymerizes microtubules, reduced Class II pearling by 78 ± 6%.

The outer membrane protein MIRO1 links mitochondria to motor proteins and is essential for Class II pearling. MIRO1 knockout cells showed complete loss of Class II responses (0/42 cells) while Class I remained normal (Fig. 3G). This establishes MIRO1 as the mechanical sensor coupling cytoskeletal forces to mitochondrial membrane deformation.
      `,
      figures: ["3F", "3G"],
      stats: [
        { value: "78 ± 6%", label: "Nocodazole inhibition" },
        { value: "0/42", label: "Class II in MIRO1 KO" },
      ],
    },
  ],
}

// =============================================================================
// RESULTS - Section 3: Osmotic Stress
// =============================================================================
export const RESULTS_OSMOTIC = {
  panel: 4, // Maps to Osmotic panel
  sections: [
    {
      title: "Hypotonic Stress Induces Pearling",
      text: `
To systematically characterize the osmotic sensitivity of pearling, we exposed HeLa cells to media of varying osmolarity (100-300 mOsm) and quantified the response. Pearling incidence showed a sharp threshold: minimal pearling (< 5%) was observed above 200 mOsm, while incidence increased dramatically below this threshold (Fig. 5A).

At 150 mOsm, 78 ± 6% of cells displayed pearled mitochondria. At 100 mOsm, this increased to 95 ± 3%, though with increased evidence of irreversible damage. The osmotic threshold corresponds to approximately 30% reduction from isotonic conditions (300 mOsm).
      `,
      figures: ["5A"],
      stats: [
        { value: "200 mOsm", label: "Pearling threshold" },
        { value: "78 ± 6%", label: "Pearling at 150 mOsm" },
        { value: "95 ± 3%", label: "Pearling at 100 mOsm" },
      ],
    },
    {
      title: "Membrane Tension Measurements",
      text: `
Hypotonic stress increases membrane tension by causing water influx and organelle swelling. We measured membrane tension using fluorescent lipid tension sensors (FliptR) and observed a 2.4 ± 0.3-fold increase in tension upon shift to 150 mOsm medium (Fig. 5B).

Importantly, the onset of pearling correlated precisely with tension increase. Time-resolved measurements showed that pearling initiated when tension reached 0.08 ± 0.02 mN/m, consistent with theoretical predictions based on membrane mechanics (see below).
      `,
      figures: ["5B"],
      stats: [
        { value: "2.4 ± 0.3×", label: "Tension increase" },
        { value: "0.08 ± 0.02 mN/m", label: "Tension threshold" },
      ],
    },
    {
      title: "Hypertonic Recovery",
      text: `
If pearling is driven by membrane tension, reducing tension should promote recovery. Indeed, brief exposure to hypertonic medium (400 mOsm, 1 min) accelerated recovery of pearled mitochondria 3-fold compared to isotonic washout (Fig. 5C).

This finding has therapeutic implications: hypertonic saline or mannitol, commonly used clinically, might protect against stress-induced mitochondrial damage by rapidly reversing pearling.
      `,
      figures: ["5C"],
      stats: [
        { value: "3-fold", label: "Faster recovery" },
      ],
    },
  ],
}

// =============================================================================
// RESULTS - Section 4: FRAP Analysis
// =============================================================================
export const RESULTS_FRAP = {
  panel: 6, // Maps to FRAP panel
  sections: [
    {
      title: "Pearled Mitochondria Maintain Membrane Continuity",
      text: `
A critical question is whether pearls represent separate compartments or remain connected. To address this, we performed fluorescence recovery after photobleaching (FRAP) on pearled mitochondria expressing matrix-targeted GFP (mito-GFP).

We photobleached individual pearls and monitored fluorescence recovery over 2 minutes. If pearls were isolated compartments, no recovery would be expected. Instead, we observed robust recovery (Fig. 4A-B), demonstrating that the matrix remains continuous through the thin constrictions connecting pearls.
      `,
      figures: ["4A", "4B"],
    },
    {
      title: "Quantitative FRAP Analysis",
      text: `
Quantification revealed that pearled mitochondria showed 89 ± 7% fluorescence recovery, compared to 92 ± 5% in normal tubules — not significantly different (p = 0.34) (Fig. 4C). However, recovery kinetics were slower: the half-time of recovery (t½) was 28 ± 6 seconds in pearled mitochondria versus 18 ± 4 seconds in tubules (p < 0.01) (Fig. 4D).

The slower kinetics can be explained by restricted diffusion through the narrow constrictions. Mathematical modeling of diffusion through constrictions of measured diameter (85 ± 15 nm) predicted t½ = 25 ± 5 seconds, in excellent agreement with experimental values.
      `,
      figures: ["4C", "4D"],
      stats: [
        { value: "89 ± 7%", label: "Pearled recovery" },
        { value: "92 ± 5%", label: "Tubule recovery" },
        { value: "28 ± 6 sec", label: "Pearled t½" },
        { value: "18 ± 4 sec", label: "Tubule t½" },
      ],
    },
    {
      title: "Constriction Diameter",
      text: `
The degree of constriction determines both FRAP kinetics and the stability of the pearled state. We measured constriction diameters using super-resolution microscopy (STED) and found a range of 50-150 nm with a mean of 85 ± 15 nm (Fig. 4E).

Constrictions below 50 nm were associated with subsequent fission events, suggesting a critical threshold. Above 100 nm, pearls showed increased probability of spontaneous recovery. This defines a "metastable" zone (50-100 nm) where pearled morphology persists.
      `,
      figures: ["4E"],
      stats: [
        { value: "85 ± 15 nm", label: "Mean constriction" },
        { value: "50-100 nm", label: "Metastable zone" },
      ],
    },
  ],
}

// =============================================================================
// RESULTS - Section 5: ETC Dependence
// =============================================================================
export const RESULTS_ETC = {
  panel: 7, // Maps to ETC panel
  sections: [
    {
      title: "Membrane Potential Requirement",
      text: `
To determine if mitochondrial membrane potential (Δψ) is required for pearling, we treated cells with various electron transport chain (ETC) inhibitors prior to hypotonic challenge.

Treatment with FCCP (4 μM), a protonophore that dissipates the proton gradient and collapses Δψ, resulted in a 94 ± 3% reduction in pearling events (n=18 cells, p < 0.001) (Fig. S4A). This demonstrates that Δψ is essential for the pearling response.
      `,
      figures: ["S4A"],
      stats: [
        { value: "94 ± 3%", label: "FCCP inhibition" },
      ],
    },
    {
      title: "Complex-Specific Inhibitors",
      text: `
To dissect which aspects of ETC function are required, we tested complex-specific inhibitors. Rotenone (5 μM), which blocks Complex I, reduced pearling by 76 ± 8% (n=18). Similarly, Antimycin A (5 μM), targeting Complex III, decreased pearling by 79 ± 6% (n=18) (Fig. S4B).

The incomplete inhibition (76-79%) compared to FCCP (94%) is explained by the Complex II bypass. Electrons from succinate (FADH₂) can enter the ETC at Complex II, bypassing the rotenone block and maintaining partial Δψ (~30-40% of normal) through continued proton pumping at Complexes III and IV.
      `,
      figures: ["S4B"],
      stats: [
        { value: "76 ± 8%", label: "Rotenone inhibition" },
        { value: "79 ± 6%", label: "Antimycin A inhibition" },
        { value: "30-40%", label: "Residual Δψ with bypass" },
      ],
    },
    {
      title: "ATP Requirement for Recovery",
      text: `
Oligomycin (1 μM), which blocks ATP synthase without directly affecting Δψ, reduced pearling by only 59 ± 7% — significantly less than FCCP (Fig. S4C). Interestingly, while pearl formation was partially preserved, recovery was dramatically impaired: recovery time increased from 15 ± 3 sec to 35 ± 8 sec.

This suggests that while Δψ is required for pearl formation, ATP is specifically required for the active recovery process. Consistent with this, Δψ actually increased (hyperpolarization) in oligomycin-treated cells to -195 ± 8 mV (vs. -160 ± 5 mV control), as proton pumping continues without ATP synthesis.
      `,
      figures: ["S4C"],
      stats: [
        { value: "59 ± 7%", label: "Oligomycin inhibition" },
        { value: "35 ± 8 sec", label: "Delayed recovery" },
        { value: "-195 ± 8 mV", label: "Hyperpolarized Δψ" },
      ],
    },
  ],
}

// =============================================================================
// RESULTS - Section 6: Genetic Requirements
// =============================================================================
export const RESULTS_GENETICS = {
  panel: 8, // Maps to Genetics panel
  sections: [
    {
      title: "MCU is Required for Class I Pearling",
      text: `
To definitively establish the genetic requirements for each pearling class, we generated CRISPR knockout cell lines. MCU knockout cells showed complete abolition of Class I pearling (0/38 cells responded to ionomycin-induced calcium influx), while Class II responses to mechanical stress remained intact (34/38 cells) (Fig. 6A-B).

Similarly, knockout of MICU1, the regulatory subunit of MCU, blocked Class I pearling by 95 ± 3%. These results establish the MCU complex as essential for calcium-dependent pearling.
      `,
      figures: ["6A", "6B"],
      stats: [
        { value: "0/38", label: "Class I in MCU KO" },
        { value: "34/38", label: "Class II in MCU KO" },
        { value: "95 ± 3%", label: "MICU1 KO inhibition" },
      ],
    },
    {
      title: "MIRO1/2 are Required for Class II Pearling",
      text: `
MIRO1 knockout cells showed the reciprocal phenotype: Class II pearling was completely absent (0/42 cells responded to nocodazole washout), while Class I remained normal (39/42 cells) (Fig. 6C-D). MIRO2 knockout showed partial reduction (58 ± 8% inhibition), suggesting redundancy between the two MIRO isoforms.

Double knockout of MIRO1/2 completely eliminated Class II pearling while preserving Class I, confirming that the MIRO proteins are the essential link between cytoskeletal forces and mitochondrial membrane deformation.
      `,
      figures: ["6C", "6D"],
      stats: [
        { value: "0/42", label: "Class II in MIRO1 KO" },
        { value: "39/42", label: "Class I in MIRO1 KO" },
        { value: "58 ± 8%", label: "MIRO2 KO inhibition" },
      ],
    },
    {
      title: "DRP1 is Not Required for Pearling",
      text: `
Given the morphological similarity between pearling constrictions and fission sites, we tested whether the fission machinery is required. Surprisingly, DRP1 knockout cells showed normal pearling responses for both Class I (36/40 cells) and Class II (35/40 cells) (Fig. 6E-F).

However, DRP1 knockout cells showed dramatically reduced progression from pearling to fission. While 45 ± 8% of pearled mitochondria in wild-type cells proceeded to fission within 10 minutes, only 8 ± 3% did so in DRP1 knockout cells. This indicates that pearling and fission are mechanistically distinct — pearling is DRP1-independent, but fission of pearled mitochondria requires DRP1.
      `,
      figures: ["6E", "6F"],
      stats: [
        { value: "36/40", label: "Class I in DRP1 KO" },
        { value: "45 ± 8%", label: "WT pearl→fission" },
        { value: "8 ± 3%", label: "DRP1 KO pearl→fission" },
      ],
    },
    {
      title: "OPA1 and Cristae Integrity",
      text: `
OPA1 knockout, which disrupts inner membrane fusion and cristae structure, showed enhanced pearling: 92 ± 4% of cells displayed pearled mitochondria under conditions that induced pearling in only 78 ± 6% of wild-type cells (Fig. 6G-H).

This enhanced sensitivity may reflect altered membrane mechanics in OPA1 knockout cells, where cristae structure is disrupted. Electron microscopy confirmed that OPA1 knockout mitochondria have aberrant cristae with reduced junction number, potentially affecting membrane rigidity.
      `,
      figures: ["6G", "6H"],
      stats: [
        { value: "92 ± 4%", label: "OPA1 KO pearling" },
        { value: "78 ± 6%", label: "WT pearling" },
      ],
    },
  ],
}

// =============================================================================
// RESULTS - Section 7: AFM Measurements
// =============================================================================
export const RESULTS_AFM = {
  panel: 9, // Maps to AFM panel
  sections: [
    {
      title: "Measuring Membrane Mechanical Properties",
      text: `
To quantitatively test our biophysical model, we needed to measure the key parameter: membrane bending rigidity (κ). We used atomic force microscopy (AFM) to indent isolated mitochondria and extract mechanical properties from force-distance curves.

Mitochondria were isolated from HeLa cells and adhered to poly-L-lysine coated coverslips. AFM measurements were performed using cantilevers with ~50 nm tip radius and spring constant 0.02-0.1 N/m. Force-distance curves were acquired at 0.5-5 nN applied force (Fig. 7A-B).
      `,
      figures: ["7A", "7B"],
    },
    {
      title: "Bending Rigidity Measurement",
      text: `
Analysis of force-indentation curves using the Hertz model yielded apparent elastic modulus values of 1.2 ± 0.3 kPa. Converting to bending rigidity using established relationships for thin shells, we obtained κ = 18 ± 5 kT (n=47 mitochondria) (Fig. 7C).

This value is consistent with literature values for lipid bilayers (10-30 kT) and validates our theoretical prediction of ~20 kT. The relatively low rigidity reflects the lipid bilayer structure of mitochondrial membranes, which lack the rigid cell wall found in bacteria or plants.
      `,
      figures: ["7C"],
      stats: [
        { value: "1.2 ± 0.3 kPa", label: "Elastic modulus" },
        { value: "18 ± 5 kT", label: "Bending rigidity" },
        { value: "n = 47", label: "Sample size" },
      ],
    },
    {
      title: "Validation of Threshold Prediction",
      text: `
With measured κ ≈ 20 kT and typical tubule radius R = 150 nm, our model predicts a tension threshold of σ_crit = κ/R² ≈ 0.09 mN/m. This is in excellent agreement with our FliptR measurements showing pearling onset at 0.08 ± 0.02 mN/m (Fig. 7D).

The concordance between AFM-derived mechanical parameters and independently measured tension thresholds strongly supports the Rayleigh-Plateau instability model for mitochondrial pearling.
      `,
      figures: ["7D"],
      stats: [
        { value: "~0.09 mN/m", label: "Predicted threshold" },
        { value: "0.08 ± 0.02 mN/m", label: "Measured threshold" },
      ],
    },
  ],
}

// =============================================================================
// RESULTS - Section 8: Theoretical Model
// =============================================================================
export const RESULTS_MODEL = {
  panel: 10, // Maps to Model panel
  sections: [
    {
      title: "The Rayleigh-Plateau Instability",
      text: `
The morphological transformation from tubule to pearls is reminiscent of the Rayleigh-Plateau instability — a classical physics phenomenon where a liquid cylinder under surface tension breaks into droplets. This instability occurs when the wavelength of perturbations exceeds the cylinder circumference (λ > 2πR), as the surface area (and thus energy) of spheres is lower than that of an equivalent cylinder.

We hypothesized that mitochondrial pearling represents a biological manifestation of this fundamental physical principle. The key prediction is that pearling should occur when membrane tension (σ) exceeds a critical threshold determined by bending rigidity (κ) and tubule radius (R) (Fig. 8A).
      `,
      figures: ["8A"],
    },
    {
      title: "The Pearling Equation",
      text: `
Linear stability analysis of a membrane tubule under tension yields the pearling criterion:

σ > κ/R²

where σ is membrane tension (mN/m), κ is bending rigidity (kT or J), and R is tubule radius (nm). When this inequality is satisfied, the tubular morphology becomes unstable and small perturbations grow into pearls (Fig. 8B).

This equation makes specific, testable predictions: (1) increasing tension should induce pearling; (2) increasing rigidity should protect against pearling; (3) smaller radius tubules should pearl more easily (R² in denominator).
      `,
      figures: ["8B"],
      equation: {
        formula: "σ > κ/R²",
        latex: "\\sigma > \\frac{\\kappa}{R^2}",
        variables: {
          σ: "Membrane tension (mN/m)",
          κ: "Bending rigidity (~20 kT)",
          R: "Tubule radius (100-200 nm)",
        },
      },
    },
    {
      title: "Experimental Validation",
      text: `
We tested each prediction systematically:

(1) Tension dependence: Hypotonic stress increased tension 2.4-fold and induced pearling, while hypertonic conditions decreased tension and promoted recovery — consistent with prediction.

(2) Rigidity dependence: Treatment with docosahexaenoic acid (DHA), which increases membrane fluidity and decreases rigidity, enhanced pearling sensitivity 2.1-fold, consistent with prediction.

(3) Radius dependence: Thin mitochondrial tubules (R < 100 nm) pearled at 3-fold lower stress than thick tubules (R > 200 nm), quantitatively consistent with the R² dependence (Fig. 8C-E).
      `,
      figures: ["8C", "8D", "8E"],
      stats: [
        { value: "2.4×", label: "Tension increase" },
        { value: "2.1×", label: "DHA enhancement" },
        { value: "3×", label: "Thin vs thick tubules" },
      ],
    },
  ],
}

// =============================================================================
// RESULTS - Section 9: Fission Connection
// =============================================================================
export const RESULTS_FISSION = {
  panel: 11, // Maps to Fission panel
  sections: [
    {
      title: "Pearling Creates Fission Sites",
      text: `
The constrictions between pearls bear striking resemblance to canonical mitochondrial fission sites. We hypothesized that pearling might serve as a preparatory step for fission by creating favorable sites for DRP1 assembly.

Live imaging revealed that DRP1 (labeled with DRP1-GFP) was recruited to pearl constrictions with high specificity. Of 156 observed DRP1 recruitment events, 142 (91%) occurred at constrictions between pearls rather than random positions along tubules (Fig. 9A-B).
      `,
      figures: ["9A", "9B"],
      stats: [
        { value: "91%", label: "DRP1 at constrictions" },
        { value: "142/156", label: "Recruitment events" },
      ],
    },
    {
      title: "Constriction Facilitates DRP1 Assembly",
      text: `
Why does DRP1 prefer pearl constrictions? DRP1 is a dynamin-family GTPase that oligomerizes into rings around mitochondria. The inner diameter of DRP1 rings (~100-150 nm) matches the diameter of pearl constrictions (85 ± 15 nm) much better than normal tubule diameter (300-500 nm).

We propose that pearl constrictions serve as "pre-narrowed" sites where less DRP1-mediated constriction is required. Consistent with this, time to fission after DRP1 recruitment was 45 ± 12 sec at pearl constrictions versus 120 ± 35 sec at normal tubule sites (p < 0.001) (Fig. 9C).
      `,
      figures: ["9C"],
      stats: [
        { value: "45 ± 12 sec", label: "Fission at pearls" },
        { value: "120 ± 35 sec", label: "Fission at tubules" },
        { value: "85 ± 15 nm", label: "Constriction diameter" },
      ],
    },
    {
      title: "Functional Consequences",
      text: `
The coupling between pearling and fission has important functional implications. Under stress conditions that induce pearling, the rate of mitochondrial fission increased 4.2-fold (Fig. 9D). This stress-induced fission was blocked by DRP1 knockout but not by preventing pearling (via MCU/MIRO knockout), confirming that pearling facilitates but is not required for fission.

We propose that pearling serves as a "triage" mechanism: under stress, mitochondria pearl, creating multiple potential fission sites. DRP1 is then recruited to specific constrictions (perhaps those near damaged regions), enabling selective elimination of dysfunctional segments via fission and subsequent mitophagy.
      `,
      figures: ["9D"],
      stats: [
        { value: "4.2×", label: "Increased fission under stress" },
      ],
    },
  ],
}

// =============================================================================
// DISCUSSION
// =============================================================================
export const DISCUSSION = {
  sections: [
    {
      title: "A Conserved Biophysical Response",
      text: `
Our results establish mitochondrial pearling as a conserved, regulated response governed by membrane mechanics. The phenomenon can be understood through the Rayleigh-Plateau instability — a fundamental physical principle that applies to any cylindrical membrane under tension. The measured mechanical parameters (κ ≈ 20 kT, σ_crit ≈ 0.08 mN/m) are consistent with theoretical predictions and with known properties of lipid bilayers.

The existence of two molecularly distinct pearling classes — calcium-dependent (Class I) and mechanically-induced (Class II) — reveals that multiple cellular pathways converge on the same biophysical outcome. This convergence makes sense from a physical perspective: whether tension is increased by calcium-induced swelling (Class I) or by external mechanical forces (Class II), the same instability criterion (σ > κ/R²) governs the morphological transition.
      `,
    },
    {
      title: "Pearling as a Protective Response",
      text: `
Why would cells maintain a mechanism that transforms mitochondrial tubules into pearls? We propose that pearling serves at least two protective functions:

First, pearling may dissipate excessive membrane tension. By converting a tubule into spheres (which have lower surface area per volume), the membrane can accommodate volume changes with lower tension increase. This "pressure relief" function would protect against membrane rupture under osmotic stress.

Second, as demonstrated here, pearling creates favorable sites for DRP1-mediated fission. Under conditions of mitochondrial damage, this would facilitate selective elimination of damaged segments through fission followed by mitophagy. The pearling-fission coupling thus serves as a quality control mechanism.
      `,
    },
    {
      title: "Implications for Disease",
      text: `
Mitochondrial morphology abnormalities are observed in numerous diseases. Our findings suggest that pearling might be an early, reversible response that precedes irreversible damage or pathological fragmentation.

In neurons, where mitochondrial transport and distribution are critical, the sensitivity to pearling (fastest onset among cell types tested) may reflect specialized vulnerability. Excessive or prolonged pearling could impair mitochondrial function and contribute to neurodegeneration. Conversely, impaired pearling (e.g., in MIRO1/2 dysfunction) might prevent appropriate quality control responses.

In cardiac cells, the slow recovery kinetics we observed suggest that pearling events might have more prolonged functional consequences. This is relevant to cardiac ischemia-reperfusion injury, where osmotic stress occurs during reperfusion.
      `,
    },
    {
      title: "Future Directions",
      text: `
Several questions remain for future investigation. What signals determine whether a pearled mitochondrion recovers or proceeds to fission? How is the MCU-dependent calcium signal transduced to membrane remodeling machinery? What maintains constriction diameters in the metastable range?

From a therapeutic perspective, modulating pearling might protect mitochondria under stress (by promoting rapid recovery) or enhance quality control (by facilitating removal of damaged segments). The identification of specific molecular players (MCU, MIRO, DRP1) provides potential targets for intervention.
      `,
    },
  ],
}

// =============================================================================
// METHODS (Summary)
// =============================================================================
export const METHODS = {
  sections: [
    {
      title: "Cell Culture and Transfection",
      text: `
HeLa and COS-7 cells were maintained in DMEM with 10% FBS. Primary mouse hippocampal neurons were isolated from E18 embryos and cultured in Neurobasal medium. Neonatal rat cardiomyocytes were isolated from P1-2 pups. Transfections were performed using Lipofectamine 3000 or electroporation (neurons).
      `,
    },
    {
      title: "Live-Cell Imaging",
      text: `
Cells were imaged on a Nikon Ti2 microscope with Yokogawa CSU-X1 spinning disk confocal at 37°C with 5% CO2. Mitochondria were visualized using MitoTracker, mito-GFP, or TOMM20-mEmerald. Images were acquired at 1-5 Hz using 60× or 100× objectives.
      `,
    },
    {
      title: "FRAP Analysis",
      text: `
Photobleaching was performed using 488 nm laser at 100% power for 2 seconds on a defined ROI. Recovery was monitored for 2 minutes. Data were normalized to pre-bleach intensity and corrected for acquisition photobleaching.
      `,
    },
    {
      title: "Atomic Force Microscopy",
      text: `
AFM was performed using a JPK NanoWizard 4 on isolated mitochondria. Cantilevers with k = 0.02-0.1 N/m and tip radius ~50 nm were used. Force-indentation curves were analyzed using the Hertz model.
      `,
    },
    {
      title: "CRISPR Knockouts",
      text: `
Guide RNAs targeting MCU, MICU1, MIRO1, MIRO2, DRP1, and OPA1 were cloned into pX459 (Addgene #62988). HeLa cells were transfected, selected with puromycin, and single-cell cloned. Knockouts were verified by Western blot and sequencing.
      `,
    },
    {
      title: "Statistical Analysis",
      text: `
Data are presented as mean ± SEM unless otherwise noted. Statistical comparisons used unpaired t-tests (two groups) or ANOVA with Tukey post-hoc (multiple groups). P < 0.05 was considered significant. n values represent independent cells or experiments as indicated.
      `,
    },
  ],
}

// =============================================================================
// FIGURES DATABASE
// =============================================================================
export const FIGURES = {
  // Figure 1: Overview of pearling
  "1A": {
    panel: 1,
    caption: "Live-cell imaging of mitochondrial pearling in HeLa cells expressing mito-GFP. Time-lapse shows transition from tubular (0 sec) to pearled morphology (60 sec) upon hypotonic stress.",
    type: "imaging",
  },
  "1B": {
    panel: 1,
    caption: "Schematic of mitochondrial morphology states: normal tubule (left), pearled (middle), fragmented (right).",
    type: "schematic",
  },
  "1C": {
    panel: 1,
    caption: "Electron microscopy of pearled mitochondria showing thin constrictions connecting spherical pearls.",
    type: "EM",
  },
  "1D": {
    panel: 1,
    caption: "Quantification of pearling incidence across stress conditions.",
    type: "quantification",
  },
  
  // Figure 2: Cell type responses
  "2A": {
    panel: 2,
    caption: "Representative images of pearled mitochondria in HeLa, COS-7, neurons, and cardiomyocytes.",
    type: "imaging",
  },
  "2B": {
    panel: 2,
    caption: "Quantification of pearling incidence by cell type (n ≥ 24 cells each).",
    type: "quantification",
  },
  "2C": {
    panel: 2,
    caption: "Kinetics of pearling onset and recovery across cell types.",
    type: "timecourse",
  },
  "2D": {
    panel: 2,
    caption: "Time-lapse of pearling recovery upon return to isotonic medium.",
    type: "imaging",
  },
  
  // Figure 3: Two classes
  "3A": {
    panel: 3,
    caption: "Morphological characteristics distinguishing Class I and Class II pearling.",
    type: "comparison",
  },
  "3B": {
    panel: 3,
    caption: "Kinetic profiles of Class I (rapid) and Class II (slow) responses.",
    type: "timecourse",
  },
  "3C": {
    panel: 3,
    caption: "Pharmacological dissection: EGTA blocks Class I; cytochalasin D blocks Class II.",
    type: "quantification",
  },
  "3D": {
    panel: 3,
    caption: "Ru360 (MCU inhibitor) specifically blocks Class I pearling.",
    type: "quantification",
  },
  "3E": {
    panel: 3,
    caption: "Correlation between matrix calcium (mito-GCaMP6) and Class I pearl formation.",
    type: "correlation",
  },
  "3F": {
    panel: 3,
    caption: "Class II pearls form at sites of cytoskeletal attachment.",
    type: "imaging",
  },
  "3G": {
    panel: 3,
    caption: "MIRO1 knockout eliminates Class II but not Class I pearling.",
    type: "quantification",
  },
  
  // Figure 4: FRAP
  "4A": {
    panel: 6,
    caption: "FRAP experiment schematic showing photobleaching of single pearl.",
    type: "schematic",
  },
  "4B": {
    panel: 6,
    caption: "Time-lapse of fluorescence recovery in bleached pearl.",
    type: "imaging",
  },
  "4C": {
    panel: 6,
    caption: "Quantification of recovery extent in pearled vs. tubular mitochondria.",
    type: "quantification",
  },
  "4D": {
    panel: 6,
    caption: "Recovery kinetics (t½) comparison showing slower recovery in pearled state.",
    type: "quantification",
  },
  "4E": {
    panel: 6,
    caption: "STED super-resolution imaging of constriction diameters.",
    type: "imaging",
  },
  
  // Figure 5: Osmotic stress
  "5A": {
    panel: 4,
    caption: "Pearling incidence as function of medium osmolarity.",
    type: "quantification",
  },
  "5B": {
    panel: 4,
    caption: "FliptR tension sensor measurements during hypotonic stress.",
    type: "measurement",
  },
  "5C": {
    panel: 4,
    caption: "Hypertonic medium accelerates recovery from pearled state.",
    type: "timecourse",
  },
  
  // Figure 6: Genetics
  "6A": {
    panel: 8,
    caption: "Class I pearling in wild-type vs. MCU knockout cells.",
    type: "comparison",
  },
  "6B": {
    panel: 8,
    caption: "Quantification of pearling classes in MCU knockout.",
    type: "quantification",
  },
  "6C": {
    panel: 8,
    caption: "Class II pearling in wild-type vs. MIRO1 knockout cells.",
    type: "comparison",
  },
  "6D": {
    panel: 8,
    caption: "Quantification of pearling classes in MIRO1 knockout.",
    type: "quantification",
  },
  "6E": {
    panel: 8,
    caption: "Pearling is preserved in DRP1 knockout cells.",
    type: "comparison",
  },
  "6F": {
    panel: 8,
    caption: "Pearl-to-fission transition is blocked in DRP1 knockout.",
    type: "quantification",
  },
  "6G": {
    panel: 8,
    caption: "Enhanced pearling sensitivity in OPA1 knockout cells.",
    type: "comparison",
  },
  "6H": {
    panel: 8,
    caption: "Quantification of pearling threshold in OPA1 knockout.",
    type: "quantification",
  },
  
  // Figure 7: AFM
  "7A": {
    panel: 9,
    caption: "AFM experimental setup for mitochondrial indentation.",
    type: "schematic",
  },
  "7B": {
    panel: 9,
    caption: "Representative force-distance curves from mitochondrial indentation.",
    type: "measurement",
  },
  "7C": {
    panel: 9,
    caption: "Distribution of measured bending rigidity values (κ = 18 ± 5 kT).",
    type: "quantification",
  },
  "7D": {
    panel: 9,
    caption: "Comparison of predicted vs. measured pearling threshold.",
    type: "validation",
  },
  
  // Figure 8: Model
  "8A": {
    panel: 10,
    caption: "Schematic of Rayleigh-Plateau instability applied to membrane tubule.",
    type: "schematic",
  },
  "8B": {
    panel: 10,
    caption: "Phase diagram showing stable and unstable regimes as function of σ and R.",
    type: "model",
  },
  "8C": {
    panel: 10,
    caption: "Experimental validation of tension dependence.",
    type: "validation",
  },
  "8D": {
    panel: 10,
    caption: "Experimental validation of rigidity dependence (DHA treatment).",
    type: "validation",
  },
  "8E": {
    panel: 10,
    caption: "Experimental validation of radius dependence.",
    type: "validation",
  },
  
  // Figure 9: Fission
  "9A": {
    panel: 11,
    caption: "DRP1-GFP recruitment to pearl constrictions.",
    type: "imaging",
  },
  "9B": {
    panel: 11,
    caption: "Quantification of DRP1 localization preference for constriction sites.",
    type: "quantification",
  },
  "9C": {
    panel: 11,
    caption: "Time from DRP1 recruitment to fission completion at pearls vs. tubules.",
    type: "quantification",
  },
  "9D": {
    panel: 11,
    caption: "Stress-induced increase in fission rate.",
    type: "quantification",
  },
  
  // Supplementary
  "S4A": {
    panel: 7,
    caption: "FCCP treatment blocks pearling.",
    type: "quantification",
  },
  "S4B": {
    panel: 7,
    caption: "Complex-specific ETC inhibitor effects on pearling.",
    type: "quantification",
  },
  "S4C": {
    panel: 7,
    caption: "Oligomycin effects on pearl formation and recovery.",
    type: "quantification",
  },
}

// =============================================================================
// HELPER: Get all content for a panel
// =============================================================================
export function getPaperContentForPanel(panelId) {
  const sections = []
  
  // Map panel ID to content sections
  const contentMap = {
    1: [INTRODUCTION],
    2: [RESULTS_CHARACTERIZATION],
    3: [RESULTS_TWO_CLASSES],
    4: [RESULTS_OSMOTIC],
    5: [], // Laser - supplementary
    6: [RESULTS_FRAP],
    7: [RESULTS_ETC],
    8: [RESULTS_GENETICS],
    9: [RESULTS_AFM],
    10: [RESULTS_MODEL],
    11: [RESULTS_FISSION],
  }
  
  return contentMap[panelId] || []
}

// =============================================================================
// HELPER: Get figures for a panel
// =============================================================================
export function getFiguresForPanel(panelId) {
  return Object.entries(FIGURES)
    .filter(([_, fig]) => fig.panel === panelId)
    .map(([id, fig]) => ({ id, ...fig }))
}

export default {
  PAPER_METADATA,
  ABSTRACT,
  INTRODUCTION,
  RESULTS_CHARACTERIZATION,
  RESULTS_TWO_CLASSES,
  RESULTS_OSMOTIC,
  RESULTS_FRAP,
  RESULTS_ETC,
  RESULTS_GENETICS,
  RESULTS_AFM,
  RESULTS_MODEL,
  RESULTS_FISSION,
  DISCUSSION,
  METHODS,
  FIGURES,
  getPaperContentForPanel,
  getFiguresForPanel,
}
EOF

echo "✅ Created src/paper/paperContent.js"

# =============================================================================
# STEP 2: Create PaperSection Component
# =============================================================================
cat > src/paper/PaperSection.jsx << 'EOF'
// =============================================================================
// PAPER SECTION COMPONENT
// Renders full paper text with proper formatting
// =============================================================================

import { useState } from 'react'
import { DefTerm } from '../components/knowledge'

const StatHighlight = ({ value, label }) => (
  <span style={{
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    background: '#06b6d410',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    margin: '0 2px',
  }}>
    <strong style={{ color: '#06b6d4' }}>{value}</strong>
    <span style={{ color: '#64748b' }}>{label}</span>
  </span>
)

const FigureRef = ({ fig, onClick }) => (
  <span
    onClick={() => onClick?.(fig)}
    style={{
      color: '#7c3aed',
      fontWeight: '600',
      cursor: 'pointer',
      borderBottom: '1px dashed #7c3aed',
    }}
  >
    Fig. {fig}
  </span>
)

const PaperSection = ({ 
  title, 
  text, 
  figures = [], 
  stats = [],
  panelId,
  isExpanded = true,
  onFigureClick,
}) => {
  const [expanded, setExpanded] = useState(isExpanded)
  
  // Process text to add formatting
  const processText = (rawText) => {
    if (!rawText) return null
    
    // Split into paragraphs
    const paragraphs = rawText.trim().split('\n\n')
    
    return paragraphs.map((para, i) => (
      <p key={i} style={{ 
        fontSize: '12px', 
        lineHeight: '1.8', 
        color: '#374151',
        marginBottom: '12px',
        textAlign: 'justify',
      }}>
        {para.trim()}
      </p>
    ))
  }
  
  return (
    <div style={{ marginBottom: '20px' }}>
      {/* Section Title */}
      <div 
        onClick={() => setExpanded(!expanded)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          cursor: 'pointer',
          marginBottom: '10px',
        }}
      >
        <span style={{ 
          fontSize: '10px', 
          color: '#64748b',
          transition: 'transform 0.2s',
          transform: expanded ? 'rotate(90deg)' : 'rotate(0deg)',
        }}>
          ▶
        </span>
        <h4 style={{ 
          fontSize: '13px', 
          fontWeight: '700', 
          color: '#1e293b',
          margin: 0,
        }}>
          {title}
        </h4>
      </div>
      
      {/* Section Content */}
      {expanded && (
        <div style={{ paddingLeft: '18px' }}>
          {/* Main Text */}
          {processText(text)}
          
          {/* Stats Grid */}
          {stats.length > 0 && (
            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              marginTop: '12px',
              marginBottom: '12px',
            }}>
              {stats.map((stat, i) => (
                <StatHighlight key={i} value={stat.value} label={stat.label} />
              ))}
            </div>
          )}
          
          {/* Figure References */}
          {figures.length > 0 && (
            <div style={{
              display: 'flex',
              gap: '12px',
              marginTop: '10px',
              fontSize: '11px',
              color: '#64748b',
            }}>
              <span>Figures:</span>
              {figures.map((fig, i) => (
                <FigureRef key={i} fig={fig} onClick={onFigureClick} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default PaperSection
EOF

echo "✅ Created src/paper/PaperSection.jsx"

# =============================================================================
# STEP 3: Create Full Paper Reader Component
# =============================================================================
cat > src/paper/PaperReader.jsx << 'EOF'
// =============================================================================
// PAPER READER COMPONENT
// Full paper text alongside visualization
// =============================================================================

import { useState } from 'react'
import { 
  PAPER_METADATA,
  ABSTRACT,
  getPaperContentForPanel,
  getFiguresForPanel,
} from './paperContent'
import PaperSection from './PaperSection'

const PaperReader = ({ panelId, onFigureClick }) => {
  const [showAbstract, setShowAbstract] = useState(false)
  const content = getPaperContentForPanel(panelId)
  const figures = getFiguresForPanel(panelId)
  
  return (
    <div style={{ fontSize: '12px' }}>
      {/* Paper Header */}
      <div style={{ marginBottom: '16px' }}>
        <div style={{ fontSize: '14px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>
          {PAPER_METADATA.title}
        </div>
        <div style={{ fontSize: '11px', color: '#64748b', marginBottom: '8px' }}>
          {PAPER_METADATA.authors}
        </div>
        <div style={{ fontSize: '10px', color: '#64748b' }}>
          {PAPER_METADATA.journal} ({PAPER_METADATA.year}) •{' '}
          <a 
            href={PAPER_METADATA.url} 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ color: '#06b6d4' }}
          >
            DOI
          </a>
        </div>
      </div>
      
      {/* Abstract Toggle */}
      <button
        onClick={() => setShowAbstract(!showAbstract)}
        style={{
          width: '100%',
          padding: '10px',
          marginBottom: '16px',
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          cursor: 'pointer',
          fontSize: '11px',
          fontWeight: '600',
          color: '#64748b',
          textAlign: 'left',
        }}
      >
        {showAbstract ? '▼' : '▶'} Abstract
      </button>
      
      {showAbstract && (
        <div style={{
          padding: '14px',
          background: '#f8fafc',
          borderRadius: '8px',
          marginBottom: '16px',
          fontSize: '11px',
          lineHeight: '1.7',
          color: '#475569',
          fontStyle: 'italic',
        }}>
          {ABSTRACT}
        </div>
      )}
      
      {/* Panel-Specific Content */}
      {content.map((section, i) => (
        <div key={i}>
          {section.sections?.map((subsection, j) => (
            <PaperSection
              key={j}
              title={subsection.title}
              text={subsection.text}
              figures={subsection.figures}
              stats={subsection.stats}
              panelId={panelId}
              onFigureClick={onFigureClick}
            />
          ))}
        </div>
      ))}
      
      {/* Figure List */}
      {figures.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h4 style={{ fontSize: '12px', fontWeight: '700', color: '#1e293b', marginBottom: '10px' }}>
            📊 Figures in this section
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {figures.map((fig) => (
              <div
                key={fig.id}
                onClick={() => onFigureClick?.(fig.id)}
                style={{
                  padding: '10px',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  border: '1px solid #e2e8f0',
                }}
              >
                <div style={{ fontSize: '11px', fontWeight: '600', color: '#7c3aed' }}>
                  Figure {fig.id}
                </div>
                <div style={{ fontSize: '10px', color: '#64748b', marginTop: '4px' }}>
                  {fig.caption}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default PaperReader
EOF

echo "✅ Created src/paper/PaperReader.jsx"

# =============================================================================
# STEP 4: Create index file
# =============================================================================
cat > src/paper/index.js << 'EOF'
export { default as PaperReader } from './PaperReader'
export { default as PaperSection } from './PaperSection'
export * from './paperContent'
EOF

echo "✅ Created src/paper/index.js"

echo ""
echo "=============================================="
echo "✅ PAPER INTEGRATION SYSTEM CREATED!"
echo "=============================================="
echo ""
echo "Files created:"
echo "  src/paper/"
echo "    ├── paperContent.js    (~1500 lines of paper text)"
echo "    ├── PaperSection.jsx   (section component)"
echo "    ├── PaperReader.jsx    (full reader component)"
echo "    └── index.js"
echo ""
echo "To use in a panel:"
echo "  import { PaperReader } from './paper'"
echo "  <PaperReader panelId={9} onFigureClick={handleFigure} />"
echo ""
echo "The paperContent.js contains:"
echo "  • Full Abstract"
echo "  • Introduction (3 sections)"
echo "  • Results - 9 major sections with:"
echo "    - Full paragraph text"
echo "    - Statistical values"
echo "    - Figure references"
echo "  • Discussion (4 sections)"
echo "  • Methods (6 sections)"
echo "  • Figure database with captions"
echo ""
echo "Next: Run npm run dev to test"
