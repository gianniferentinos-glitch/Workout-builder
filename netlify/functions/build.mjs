// TTW workout builder — routes through Netlify AI Gateway (no API key needed).
// The Gateway auto-injects ANTHROPIC_API_KEY and ANTHROPIC_BASE_URL at runtime.
export default async (req) => {
  try {
    const { prompt } = await req.json();
    if (!prompt) return json({ error: "No prompt provided." }, 400);
    const base = process.env.ANTHROPIC_BASE_URL || "https://api.anthropic.com";
    const key  = process.env.ANTHROPIC_API_KEY  || "";
    const r = await fetch(base.replace(/\/$/, "") + "/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1500,
        messages: [{ role: "user", content: prompt }]
      })
    });
    const data = await r.json();
    if (data?.error) return json({ error: data.error.message || "Model error" }, 502);
    const text = (data.content || []).filter(b => b.type === "text").map(b => b.text).join("\n").trim();
    return json({ text });
  } catch (e) {
    return json({ error: String(e && e.message || e) }, 500);
  }
};
const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json" } });
