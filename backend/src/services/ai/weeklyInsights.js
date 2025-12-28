import { getAiProvider, getOpenAIClient, getClaudeClient } from "./aiClient.js";

function buildPrompt({ tenantName, weekStartISO, weekEndISO, metrics, topRoutes, topPages }) {
  return `
You are an analytics assistant for a B2B SaaS platform.

Tenant: ${tenantName}
Week: ${weekStartISO} to ${weekEndISO}

Metrics JSON:
${JSON.stringify(metrics, null, 2)}

Top API routes:
${topRoutes.map(r => `- ${r.route} (${r.count})`).join("\n")}

Top pages:
${topPages.map(p => `- ${p.page} (${p.count})`).join("\n")}

Write a concise weekly insight report in Markdown with:
1) Executive summary (3-5 bullets)
2) Notable trends & anomalies (short)
3) Recommendations (actionable, 3-6 bullets)
4) Risks / security notes (if any)
Avoid fluff. Be specific.
`.trim();
}

export async function generateWeeklyInsightsLLM(payload) {
  const provider = getAiProvider();
  const prompt = buildPrompt(payload);

  if (provider === "claude") {
    const client = getClaudeClient();
    const resp = await client.messages.create({
      model: "claude-3-5-sonnet-latest",
      max_tokens: 800,
      temperature: 0.2,
      messages: [{ role: "user", content: prompt }]
    });
    return resp.content?.[0]?.text || "";
  }

  // default OpenAI
  const client = getOpenAIClient();
  const resp = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.2,
    max_tokens: 900,
    messages: [
      { role: "system", content: "You generate weekly usage insights for a SaaS platform." },
      { role: "user", content: prompt }
    ]
  });
  return resp.choices?.[0]?.message?.content || "";
}
