import { cancelSubscription } from "@lemonsqueezy/lemonsqueezy.js";
import "../../../lib/lemonsqueezy";
import { supabaseAdmin } from "../../../lib/supabase";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "Missing userId" });

  const db = supabaseAdmin();
  const { data: profile } = await db
    .from("profiles")
    .select("ls_subscription_id")
    .eq("id", userId)
    .single();

  if (!profile?.ls_subscription_id) {
    return res.status(400).json({ error: "No active subscription found" });
  }

  try {
    const { error } = await cancelSubscription(profile.ls_subscription_id);
    if (error) throw new Error(error.message);

    return res.status(200).json({
      success: true,
      message: "Subscription cancelled. Access continues until the billing period ends.",
    });
  } catch (err) {
    console.error("Cancel error:", err);
    return res.status(500).json({ error: "Failed to cancel subscription" });
  }
}
