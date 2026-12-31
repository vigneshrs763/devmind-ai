// Honest client-side heuristic scanner used until the Gemini API backend is connected.
// Runs deterministic pattern checks locally in the browser and labels output as preview heuristics.

export function runLocalCodeHeuristics(code, language, analysisType) {
  const lines = code.split('\n');
  const lineCount = lines.length;
  const nonEmptyLines = lines.filter((l) => l.trim().length > 0).length;
  const commentLines = lines.filter((l) => {
    const t = l.trim();
    return t.startsWith('//') || t.startsWith('#') || t.startsWith('/*') || t.startsWith('*');
  }).length;
  const longLines = lines
    .map((text, idx) => ({ line: idx + 1, length: text.length }))
    .filter((item) => item.length > 100);

  const findings = [];

  if (/eval\s*\(/.test(code)) {
    findings.push({
      severity: 'high',
      category: 'Security',
      title: 'Dynamic code execution detected (`eval`)',
      description: 'Avoid `eval()` because it introduces injection risks and hurts runtime optimization.',
      line: lines.findIndex((l) => /eval\s*\(/.test(l)) + 1,
      suggestion: 'Replace with explicit parsing (`JSON.parse`), a safe lookup map, or structured logic.',
    });
  }

  if (/innerHTML\s*=/.test(code) || /dangerouslySetInnerHTML/.test(code)) {
    findings.push({
      severity: 'high',
      category: 'Security',
      title: 'Raw HTML injection surface',
      description: 'Directly assigning HTML strings can expose the app to XSS if untrusted input is rendered.',
      line: lines.findIndex((l) => /innerHTML|dangerouslySetInnerHTML/.test(l)) + 1,
      suggestion: 'Sanitize inputs using DOMPurify or render safe declarative templates.',
    });
  }

  if (/console\.log\s*\(/.test(code)) {
    findings.push({
      severity: 'low',
      category: 'Code Quality',
      title: 'Debug `console.log` statement present',
      description: 'Leftover debug logs clutter production logs and can leak sensitive payload details.',
      line: lines.findIndex((l) => /console\.log\s*\(/.test(l)) + 1,
      suggestion: 'Use a structured logger with configurable log levels or remove before merging.',
    });
  }

  if (/TODO|FIXME|HACK/.test(code)) {
    findings.push({
      severity: 'info',
      category: 'Code Quality',
      title: 'Unresolved code marker found',
      description: 'Found a TODO/FIXME/HACK comment indicating pending follow-up work.',
      line: lines.findIndex((l) => /TODO|FIXME|HACK/.test(l)) + 1,
      suggestion: 'Convert into a tracked engineering task or resolve prior to release.',
    });
  }

  if (/catch\s*\([^)]*\)\s*\{\s*\}/.test(code)) {
    findings.push({
      severity: 'medium',
      category: 'Bug Detection',
      title: 'Empty `catch` block swallows errors',
      description: 'Silent exception handling makes runtime failures difficult to diagnose.',
      line: lines.findIndex((l) => /catch\s*\(/.test(l)) + 1,
      suggestion: 'Log the error context, surface a fallback state, or rethrow where appropriate.',
    });
  }

  if (/==[^=]/.test(code) && (language === 'JavaScript' || language === 'TypeScript')) {
    findings.push({
      severity: 'medium',
      category: 'Bug Detection',
      title: 'Loose equality (`==`) comparison',
      description: 'Loose equality triggers implicit type coercion and subtle edge-case bugs.',
      line: lines.findIndex((l) => /==[^=]/.test(l)) + 1,
      suggestion: 'Prefer strict equality (`===` and `!==`).',
    });
  }

  if (/for\s*\([\s\S]*?for\s*\(/.test(code) || /\.map\([\s\S]*?\.filter\(/.test(code)) {
    findings.push({
      severity: 'medium',
      category: 'Performance',
      title: 'Nested iteration or chained array pass',
      description: 'Multiple passes or nested loops may degrade on large datasets.',
      line: lines.findIndex((l) => /for\s*\(|\.map\(/.test(l)) + 1,
      suggestion: 'Consider indexing with a `Map`/`Set` or combining passes with `reduce`.',
    });
  }

  if (/(api_key|secret|password|token)\s*[:=]\s*['"][^'"]+['"]/i.test(code)) {
    findings.push({
      severity: 'high',
      category: 'Security',
      title: 'Possible hardcoded credential literal',
      description: 'Secrets committed in source code can be exposed in version control or client bundles.',
      line: lines.findIndex((l) => /(api_key|secret|password|token)\s*[:=]\s*['"]/i.test(l)) + 1,
      suggestion: 'Move credentials to server-side environment variables and rotate any exposed key.',
    });
  }

  if (longLines.length > 0) {
    findings.push({
      severity: 'low',
      category: 'Code Quality',
      title: `${longLines.length} line(s) exceed 100 characters`,
      description: 'Long lines reduce diff readability during code reviews.',
      line: longLines[0].line,
      suggestion: 'Wrap long expressions or extract well-named helper constants.',
    });
  }

  const highCount = findings.filter((f) => f.severity === 'high').length;
  const medCount = findings.filter((f) => f.severity === 'medium').length;
  const score = Math.max(48, Math.min(98, 96 - highCount * 16 - medCount * 8 - Math.max(0, findings.length - highCount - medCount) * 3));

  const complexityEstimate =
    (code.match(/\b(if|else if|for|while|switch|catch|&&|\|\|)\b/g) || []).length + 1;

  const summaryByType = {
    'Code quality': `Local structural scan completed on ${nonEmptyLines} active lines of ${language}. Found ${findings.length} style/maintainability note(s) and ${commentLines} comment line(s).`,
    'Bug detection': `Heuristic bug scan inspected branching paths (cyclomatic proxy: ${complexityEstimate}) and surfaced ${findings.filter((f) => f.category === 'Bug Detection').length} direct risk pattern(s).`,
    Performance: `Performance pass checked iteration patterns and line complexity. Estimated branch complexity is ${complexityEstimate} across ${nonEmptyLines} executable/non-empty lines.`,
    Security: `Static security scan flagged ${findings.filter((f) => f.category === 'Security').length} high-attention sink(s) or secret pattern(s). Full taint analysis requires the backend Gemini pipeline.`,
    'Code explanation': `This ${language} snippet spans ${lineCount} lines (${nonEmptyLines} non-empty, ${commentLines} comments) with an estimated branch complexity of ${complexityEstimate}. Connect the backend AI service for natural-language line-by-line walkthroughs.`,
  };

  return {
    source: 'local-heuristic-preview',
    score,
    metrics: {
      lines: lineCount,
      activeLines: nonEmptyLines,
      commentRatio: nonEmptyLines ? `${Math.round((commentLines / nonEmptyLines) * 100)}%` : '0%',
      complexity: complexityEstimate <= 4 ? 'Low' : complexityEstimate <= 9 ? 'Moderate' : 'Elevated',
      complexityValue: complexityEstimate,
    },
    summary: summaryByType[analysisType] || summaryByType['Code quality'],
    findings,
  };
}
