// Sparshova server function: receives a photo from the website, asks Claude about it,
// and returns JSON. The API key lives only here, as a Netlify environment variable.
const LANGS = ["English", "Hindi", "Tamil", "Telugu", "Kannada", "Malayalam", "Marathi", "Bengali", "Gujarati", "Punjabi"];
const reply = (status, obj) => ({ statusCode: status, headers: { "content-type": "application/json" }, body: JSON.stringify(obj) });

const promptFor = (kind, lang) => ({
  read: 'You help a blind user. Read ALL printed or handwritten text visible in the image, in natural reading order, exactly as written. Reply only as JSON: {"language":"<BCP-47 tag of the text such as en-IN, hi-IN, ta-IN, te-IN>","text":"<the text>"}. If no readable text, reply {"language":"en-IN","text":"No readable text found. Move closer or add light."}',
  describe: `You help a blind user. Describe the scene in 2 to 4 short sentences: what is in front of them, where things are (left, right, ahead), people, signs, and anything hazardous. Write in ${lang}. Reply only as JSON: {"text":"<description>"}`,
  translate: `You help a blind user. Read all text visible in the image and translate it into ${lang}. Reply only as JSON: {"text":"<translation>"}. If there is no text, say so in ${lang}.`,
  walk: `You help a blind pedestrian. Look for obstacles and hazards ahead: people, vehicles, poles, steps, stairs, drops, open drains, doors, low or overhead objects, wet floor. You cannot measure distance exactly, so give relative position (ahead, left, right) and call things near or far only as estimates. Reply only as JSON: {"level":"clear" or "caution" or "danger","message":"<one short sentence under 15 words in ${lang}>"}. Use clear when nothing important is ahead.`,
})[kind];

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return reply(405, { error: "method" });
  const code = process.env.SITE_CODE;
  if (code && event.headers["x-site-code"] !== code) return reply(401, { error: "code" });
  if (!process.env.ANTHROPIC_API_KEY) return reply(500, { error: "no_key" });

  let body;
  try { body = JSON.parse(event.body || "{}"); } catch (e) { return reply(400, { error: "bad_request" }); }
  const { kind, language, image } = body;
  if (!["read", "describe", "translate", "walk"].includes(kind) || !LANGS.includes(language) || typeof image !== "string") return reply(400, { error: "bad_request" });
  if (image.length > 3000000) return reply(413, { error: "too_large" });

  let res;
  try {
    res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: kind === "walk" ? "claude-haiku-5-5" : "claude-sonnet-5-5",
        max_tokens: kind === "walk" ? 150 : 700,
        messages: [{ role: "user", content: [
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: image } },
          { type: "text", text: promptFor(kind, language) },
        ] }],
      }),
    });
  } catch (e) { return reply(502, { error: "upstream" }); }

  if (res.status === 429) return reply(429, { error: "rate_limited" });
  if (!res.ok) return reply(502, { error: "upstream" });
  const data = await res.json();
  const raw = (data.content || []).map((c) => c.text || "").join("");
  const m = raw.match(/\{[\s\S]*\}/);
  try { return reply(200, JSON.parse(m ? m[0] : raw)); } catch (e) { return reply(502, { error: "parse" }); }
};
