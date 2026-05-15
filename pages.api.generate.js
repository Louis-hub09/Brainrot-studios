import Anthropic from "@anthropic-ai/sdk";
import { supabaseAdmin } from "../../lib/supabase";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const LIMITS = { broke: 3, viral: 999, sigma: 9999 };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { prompt, type, userId } = req.body;
  if (!prompt || !userId) return res.status(400).json({ error: "Missing prompt or userId" });

  const db = supabaseAdmin();

  const { data: profile, error: profileError } = await db
    .from("profiles")
    .select("tier, scripts_used, scripts_reset_at")
    .eq("id", userId)
    .single();

  if (profileError || !profile) return res.status(404).json({ error: "User not found" });

  const lastReset = new Date(profile.scripts_reset_at);
  const startOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  if (lastReset < startOfMonth) {
    await db.from("profiles").update({ scripts_used: 0, scripts_reset_at: new Date() }).eq("id", userId);
    profile.scripts_used = 0;
  }

  const limit = LIMITS[profile.tier] || 3;
  if (profile.scripts_used >= limit) {
    return res.status(429).json({ error: "Monthly limit reached", tier: profile.tier, limit });
  }

  try {
    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    const text = message.content[0]?.text || "";

    await Promise.all([
      db.from("profiles").update({ scripts_used: profile.scripts_used + 1 }).eq("id", userId),
      db.from("usage_logs").insert({ user_id: userId, action: type }),
    ]);

    return res.status(200).json({ text, remaining: limit - profile.scripts_used - 1 });
  } catch (err) {
    console.error("Anthropic error:", err);
    return res.status(500).json({ error: "AI generation failed" });
  }
}
