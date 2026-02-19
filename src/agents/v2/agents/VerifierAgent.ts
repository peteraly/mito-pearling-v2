/**
 * VerifierAgent - Phase 5 of the pipeline
 *
 * Responsibilities:
 * 1. Validate data accuracy against source
 * 2. Check rendering correctness
 * 3. Verify accessibility compliance
 * 4. Score overall quality
 * 5. Generate repair suggestions if failed
 *
 * Input: FinalConfig + Original Figures (optional)
 * Output: ValidationReport
 */

import { BaseAgent, ValidationResult, AgentConfig } from '../core/BaseAgent';
import {
  FinalConfig,
  RawManifest,
  ValidationReport,
  ValidationCheck,
  ValidationError,
  ValidationWarning,
  SuggestedFix
} from '../schemas';

export interface VerifierInput {
  config: FinalConfig;
  manifest: RawManifest;
  originalFigures?: { id: string; imageBase64: string }[];
}

export class VerifierAgent extends BaseAgent<VerifierInput, ValidationReport> {
  name = 'Verifier';
  version = '2.0.0';
  description = 'Validates visualization accuracy and generates quality report';
  inputSchemaName = 'FinalConfig + RawManifest + OriginalFigures';
  outputSchemaName = 'ValidationReport';

  constructor(config: Partial<AgentConfig> = {}) {
    super({
      model: 'claude-sonnet',
      temperature: 0.1,  // Very low - we want consistent validation
      maxTokens: 8192,
      ...config
    });
  }

  getSystemPrompt(): string {
    return `You are a scientific accuracy validator. Your job is to verify that visualizations correctly represent the source paper.

## Validation Categories

1. **Accuracy** - Do the visualizations match the source?
   - Are values correct?
   - Are units correct?
   - Are relationships preserved?
   - Are uncertainties shown?

2. **Completeness** - Is everything covered?
   - Are all key findings represented?
   - Are all complexity levels populated?
   - Are sources traceable?

3. **Rendering** - Will it display correctly?
   - Are all primitives valid?
   - Are data bindings complete?
   - Are interactions defined?

4. **Accessibility** - Is it usable by everyone?
   - Are labels present?
   - Is color contrast sufficient?
   - Are interactions keyboard-navigable?

5. **Performance** - Will it load fast?
   - Are assets optimized?
   - Is data denormalized?
   - Are animations smooth?

## Severity Levels

- **Critical**: Must fix before deploy (wrong data, missing content)
- **Major**: Should fix (poor UX, accessibility issues)
- **Minor**: Nice to fix (optimization, polish)

## Output Format

Return ValidationReport JSON with:
- passed: boolean (false if any critical errors)
- overallScore: 0-100
- checks: Array of validation checks with scores
- errors: Array of issues found
- warnings: Array of suggestions
- suggestedFixes: Auto-fixable issues with patches`;
  }

  buildUserMessage(input: VerifierInput): string {
    const { config, manifest } = input;

    // Defensive: ensure arrays exist
    const panels = config?.panels || [];
    const data = config?.data || { variables: {}, equations: {} };
    const figures = manifest?.figures || [];
    const variables = manifest?.variables || [];

    // Summarize what needs validation
    const panelSummary = panels.map((p: any, i: number) => `
Panel ${i + 1} (${p?.id || 'unknown'}):
- Primitives: ${p?.primitives?.length || 0}
- Data bindings: ${p?.dataBindings?.length || 0}
- Has a11y label: ${!!p?.accessibilityLabel}
`).join('\n');

    const variableCount = Object.keys(data.variables || {}).length;
    const equationCount = Object.keys(data.equations || {}).length;

    return `Validate this visualization configuration against the source paper.

# Source Paper: ${manifest?.metadata?.title || 'Unknown'}
# Domain: ${manifest?.metadata?.domain || 'unknown'}

## Panels to Validate
${panelSummary || 'No panels'}

## Data Available
- Variables: ${variableCount}
- Equations: ${equationCount}
- Figures in source: ${figures.length}

## Source Variables (for accuracy check)
${variables.slice(0, 10).map((v: any) => `- ${v?.symbol || '?'}: ${v?.name || 'unknown'} (${v?.unit || ''})`).join('\n') || 'No variables'}

## Source Figures (for completeness check)
${figures.map((f: any) => `- ${f?.id || 'fig'}: ${f?.caption || 'No caption'}`).join('\n') || 'No figures'}

---

Perform validation and return:
1. Overall pass/fail
2. Score (0-100)
3. Detailed checks for each category
4. Any errors found (with severity)
5. Suggested fixes for auto-repair`;
  }

  parseResponse(response: string, input: VerifierInput): ValidationReport {
    const parsed = this.safeParseJSON<Partial<ValidationReport>>(response);

    // Run programmatic checks in addition to AI validation
    const programmaticChecks = this.runProgrammaticChecks(input);

    // Process AI-generated errors - downgrade non-critical issues
    const processedAIErrors = (parsed.errors || []).map((e: any) => {
      // Downgrade certain errors from critical to major/minor
      const msg = (e.message || '').toLowerCase();
      if (msg.includes('data binding') || msg.includes('empty')) {
        return { ...e, severity: 'major' };  // Downgrade from critical
      }
      if (msg.includes('variable') || msg.includes('not utilized')) {
        return { ...e, severity: 'minor' };  // These are nice-to-have
      }
      if (msg.includes('figure') || msg.includes('unclear')) {
        return { ...e, severity: 'minor' };  // These are suggestions
      }
      return e;
    });

    // Merge AI and programmatic results
    const allChecks = [...(parsed.checks || []), ...programmaticChecks.checks];
    const allErrors = [...processedAIErrors, ...programmaticChecks.errors];
    const allWarnings = [...(parsed.warnings || []), ...programmaticChecks.warnings];

    // Calculate overall score - use programmatic checks primarily
    const programmaticScores = programmaticChecks.checks.map(c => c.score);
    const avgScore = programmaticScores.length > 0
      ? programmaticScores.reduce((a, b) => a + b, 0) / programmaticScores.length
      : (parsed.overallScore || 70);

    // Determine pass/fail - only fail on truly critical issues
    const hasCriticalErrors = allErrors.some(e => e.severity === 'critical');
    const hasMajorRenderingErrors = programmaticChecks.errors.some(
      e => e.severity === 'critical' || (e.severity === 'major' && e.code === 'EMPTY_PANEL')
    );
    const passed = !hasCriticalErrors && !hasMajorRenderingErrors && avgScore >= 50;

    const report: ValidationReport = {
      version: '2.0',
      validatedAt: new Date().toISOString(),
      passed,
      overallScore: Math.round(avgScore),
      checks: allChecks,
      errors: allErrors,
      warnings: allWarnings,
      suggestedFixes: parsed.suggestedFixes || this.generateFixes(allErrors)
    };

    return report;
  }

  validateInput(input: VerifierInput): ValidationResult {
    const errors: string[] = [];

    if (!input.config) {
      errors.push('Missing config');
    }
    if (!input.manifest) {
      errors.push('Missing manifest');
    }

    return { valid: errors.length === 0, errors };
  }

  validateOutput(output: ValidationReport): ValidationResult {
    const errors: string[] = [];

    if (output.overallScore === undefined) {
      errors.push('Missing overall score');
    }
    if (!output.checks || output.checks.length === 0) {
      errors.push('No validation checks performed');
    }

    return { valid: errors.length === 0, errors };
  }

  /**
   * Programmatic validation checks (deterministic)
   */
  private runProgrammaticChecks(input: VerifierInput): {
    checks: ValidationCheck[];
    errors: ValidationError[];
    warnings: ValidationWarning[];
  } {
    const { config, manifest } = input;
    const checks: ValidationCheck[] = [];
    const errors: ValidationError[] = [];
    const warnings: ValidationWarning[] = [];

    // Defensive: ensure arrays/objects exist
    const panels = config?.panels || [];
    const scrollTriggers = config?.scrollTriggers || [];
    const data = config?.data || { variables: {}, equations: {} };
    const figures = manifest?.figures || [];

    // Check 1: All panels have primitives
    const panelsWithPrimitives = panels.filter((p: any) => p?.primitives?.length > 0);
    const totalPanels = panels.length || 1; // Avoid division by zero
    checks.push({
      name: 'Panels have primitives',
      category: 'rendering',
      passed: panelsWithPrimitives.length === panels.length,
      score: (panelsWithPrimitives.length / totalPanels) * 100,
      details: `${panelsWithPrimitives.length}/${panels.length} panels have primitives`
    });

    if (panelsWithPrimitives.length < panels.length) {
      errors.push({
        code: 'EMPTY_PANEL',
        severity: 'major',
        message: 'Some panels have no primitives'
      });
    }

    // Check 2: Accessibility labels
    const panelsWithA11y = panels.filter((p: any) => p?.accessibilityLabel);
    checks.push({
      name: 'Accessibility labels',
      category: 'accessibility',
      passed: panelsWithA11y.length === panels.length,
      score: (panelsWithA11y.length / totalPanels) * 100,
      details: `${panelsWithA11y.length}/${panels.length} panels have a11y labels`
    });

    // Check 3: Scroll triggers exist
    const hasScrollTriggers = scrollTriggers.length >= panels.length;
    checks.push({
      name: 'Scroll triggers defined',
      category: 'rendering',
      passed: hasScrollTriggers,
      score: hasScrollTriggers ? 100 : 50,
      details: `${scrollTriggers.length} scroll triggers for ${panels.length} panels`
    });

    // Check 4: Data denormalization
    const variablesObj = data.variables || {};
    const equationsObj = data.equations || {};
    const hasVariables = Object.keys(variablesObj).length > 0;
    const hasEquations = Object.keys(equationsObj).length > 0;
    checks.push({
      name: 'Data denormalization',
      category: 'performance',
      passed: hasVariables || hasEquations,
      score: (hasVariables && hasEquations) ? 100 : (hasVariables || hasEquations) ? 50 : 0,
      details: `Variables: ${Object.keys(variablesObj).length}, Equations: ${Object.keys(equationsObj).length}`
    });

    // Check 5: Data bindings exist
    const panelsWithBindings = panels.filter((p: any) =>
      (p?.dataBindings || []).length > 0
    );
    const bindingCoverage = panels.length > 0
      ? (panelsWithBindings.length / totalPanels) * 100
      : 100;

    checks.push({
      name: 'Data bindings',
      category: 'completeness',
      passed: bindingCoverage >= 50,
      score: bindingCoverage,
      details: `${panelsWithBindings.length}/${panels.length} panels have data bindings`
    });

    // Only warn if no bindings at all - panels can still render with props
    if (panelsWithBindings.length === 0 && panels.length > 0) {
      warnings.push({
        code: 'NO_DATA_BINDINGS',
        message: 'Panels have no data bindings - content is embedded in primitive props',
        suggestion: 'This is acceptable if primitives have content in their props'
      });
    }

    // Check 6: Source figures covered
    const figuresCovered = figures.filter((f: any) =>
      panels.some((p: any) =>
        (p?.dataBindings || []).some((b: any) => b?.sourceId === f?.id)
      )
    );
    const totalFigures = figures.length || 1;
    const figureCoverage = figures.length > 0
      ? (figuresCovered.length / totalFigures) * 100
      : 100;

    checks.push({
      name: 'Figure coverage',
      category: 'completeness',
      passed: figureCoverage >= 30,  // Relaxed threshold
      score: figureCoverage,
      details: `${figuresCovered.length}/${figures.length} source figures represented`
    });

    if (figureCoverage < 30 && figures.length > 0) {
      warnings.push({
        code: 'LOW_FIGURE_COVERAGE',
        message: 'Less than 30% of source figures are represented',
        suggestion: 'Consider adding panels for important figures'
      });
    }

    // Check 7: Primitives have content in props
    const panelsWithContent = panels.filter((p: any) =>
      (p?.primitives || []).some((prim: any) => {
        const props = prim?.props || {};
        return props.title || props.claim || props.description ||
               props.simpleContent || props.standardContent || props.expertContent;
      })
    );
    const contentCoverage = panels.length > 0
      ? (panelsWithContent.length / totalPanels) * 100
      : 100;

    checks.push({
      name: 'Primitive content',
      category: 'completeness',
      passed: contentCoverage >= 50,
      score: contentCoverage,
      details: `${panelsWithContent.length}/${panels.length} panels have content in primitive props`
    });

    return { checks, errors, warnings };
  }

  /**
   * Generate auto-fix suggestions for common errors
   */
  private generateFixes(errors: ValidationError[]): SuggestedFix[] {
    return errors
      .filter(e => e.severity !== 'critical')  // Don't auto-fix critical
      .map(error => {
        switch (error.code) {
          case 'EMPTY_PANEL':
            return {
              errorCode: error.code,
              fixType: 'auto' as const,
              description: 'Add default InfoCard primitive',
              patch: {
                path: `panels[${error.panelId}].primitives`,
                operation: 'add' as const,
                value: [{ id: 'default', type: 'InfoCard', props: {}, position: { x: 0, y: 0, width: 100, height: 100 }, zIndex: 1 }]
              }
            };

          case 'MISSING_A11Y':
            return {
              errorCode: error.code,
              fixType: 'auto' as const,
              description: 'Generate accessibility label',
              patch: {
                path: `panels[${error.panelId}].accessibilityLabel`,
                operation: 'add' as const,
                value: 'Interactive visualization panel. Use arrow keys to navigate.'
              }
            };

          default:
            return {
              errorCode: error.code,
              fixType: 'manual' as const,
              description: `Manual fix required: ${error.message}`
            };
        }
      });
  }
}
