// Server-side Gemini API service (keeps GEMINI_API_KEY strictly off the client).

function getGeminiConfig() {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const model = (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim();
  return { apiKey, model, enabled: Boolean(apiKey) };
}

export function isGeminiConfigured() {
  return getGeminiConfig().enabled;
}

export async function callGemini({ contents, systemInstruction, jsonMode = false }) {
  const { apiKey, model, enabled } = getGeminiConfig();
  if (!enabled) {
    throw new Error('GEMINI_API_KEY is not configured in server/.env');
  }

  const body = {
    contents,
    ...(systemInstruction
      ? { systemInstruction: { parts: [{ text: systemInstruction }] } }
      : {}),
    generationConfig: {
      temperature: jsonMode ? 0.3 : 0.6,
      ...(jsonMode ? { responseMimeType: 'application/json' } : {}),
    },
  };

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API HTTP ${response.status}: ${errText.slice(0, 220)}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini API returned an empty response.');
  }
  return text;
}

export function splitTextAndFirstCodeBlock(rawText) {
  const match = rawText.match(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/);
  if (!match) {
    return { content: rawText.trim(), codeBlock: undefined };
  }
  const language = (match[1] || 'text').toLowerCase();
  const code = match[2].trim();
  const content = rawText.replace(match[0], '').replace(/\n{3,}/g, '\n\n').trim() || 'Here is the suggested snippet:';
  return { content, codeBlock: { language, code } };
}

export async function chatWithGemini({ prompt, history = [] }) {
  const contents = [];
  for (const msg of history.slice(-8)) {
    contents.push({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(msg.content || '') }],
    });
  }
  contents.push({ role: 'user', parts: [{ text: String(prompt) }] });

  const rawText = await callGemini({
    contents,
    systemInstruction:
      'You are DevMind AI, a concise senior software engineer and coding mentor. Give practical, clear answers. When providing code, wrap it in a single fenced markdown code block with the language name.',
  });

  return {
    isSimulation: false,
    ...splitTextAndFirstCodeBlock(rawText),
  };
}

export async function analyzeCodeWithGemini({ code, language, analysisType }) {
  const prompt = `Analyze the following ${language} code specifically for "${analysisType}".
Return ONLY a valid JSON object matching this exact structure:
{
  "score": <integer 0-100>,
  "summary": "<concise 2-sentence assessment>",
  "metrics": {
    "lines": <integer>,
    "activeLines": <integer>,
    "commentRatio": "<e.g. 12%>",
    "complexity": "<Low | Moderate | Elevated>",
    "complexityValue": <integer>
  },
  "findings": [
    {
      "severity": "<high | medium | low | info>",
      "category": "<${analysisType} | Security | Performance | Bug Detection | Code Quality>",
      "title": "<short issue title>",
      "description": "<clear technical explanation>",
      "line": <integer line number or 0>,
      "suggestion": "<actionable fix>"
    }
  ]
}

Code:
\`\`\`${language}
${code.slice(0, 12000)}
\`\`\``;

  const raw = await callGemini({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    jsonMode: true,
  });

  const parsed = JSON.parse(raw);
  return {
    source: 'gemini-live',
    score: Math.min(100, Math.max(0, Number(parsed.score) || 80)),
    summary: String(parsed.summary || 'Analysis completed by Gemini AI.'),
    metrics: parsed.metrics || {
      lines: code.split('\n').length,
      activeLines: code.split('\n').filter((l) => l.trim()).length,
      commentRatio: '0%',
      complexity: 'Moderate',
      complexityValue: 4,
    },
    findings: Array.isArray(parsed.findings) ? parsed.findings : [],
  };
}

export async function generateProjectPlanWithGemini({ name, description, category, language, experience }) {
  const prompt = `Create a practical, production-minded software architecture blueprint for this project:
- Name: ${name}
- Category: ${category}
- Preferred Language: ${language}
- Developer Experience Level: ${experience}
- Description: ${description || 'Modern developer web application'}

Return ONLY a valid JSON object matching this exact structure:
{
  "architecture": [
    { "layer": "<layer name>", "detail": "<specific concise design>" }
  ],
  "techStack": ["<tech 1>", "<tech 2>", "<tech 3>", "<tech 4>", "<tech 5>"],
  "roadmap": [
    { "phase": "Phase 1 • <name>", "duration": "Week 1", "goal": "<concrete milestone>" }
  ],
  "tasks": [
    { "title": "<actionable task>", "effort": "<e.g. 4h>", "owner": "<Frontend | Backend | Full-Stack | DevOps>" }
  ],
  "challenges": [
    { "title": "<key risk>", "mitigation": "<how to solve or avoid>" }
  ]
}
Include 4 architecture items, 5-6 techStack items, 4 roadmap phases, 5 tasks, and 3 challenges.`;

  const raw = await callGemini({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    jsonMode: true,
  });

  const parsed = JSON.parse(raw);
  return {
    source: 'gemini-live',
    meta: { name, category, language, experience, summary: description },
    architecture: Array.isArray(parsed.architecture) ? parsed.architecture : [],
    techStack: Array.isArray(parsed.techStack) ? parsed.techStack : [],
    roadmap: Array.isArray(parsed.roadmap) ? parsed.roadmap : [],
    tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
    challenges: Array.isArray(parsed.challenges) ? parsed.challenges : [],
  };
}
