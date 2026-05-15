import { createCheckout } from "@lemonsqueezy/lemonsqueezy.js";
import "../../../lib/lemonsqueezy";
import { VARIANT_IDS, STORE_ID } from "../../../lib/lemonsqueezy";
import { supabaseAdmin } from "../../../lib/supabase";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { tierId, userId, userEmail, userName } = req.body;
  if (!tierId || !userId || !userEmail) return res.status(400).json({ error: "Missing fields" });

  const variantId = VARIANT_IDS[tierId];
  if (!variantId) return res.status(400).json({ error: "Invalid plan" });

  try {
    const { data, error } = await createCheckout(STORE_ID, variantId, {
      checkoutOptions: {
        embed: false,
        media: false,
        logo: true,
      },
      checkoutData: {
        email: userEmail,
        name: userName || userEmail.split("@")[0],
        custom: {
          user_id: userId,
          tier: tierId,
        },
      },
      productOptions: {
        name: tierId === "viral" ? "Brainrot Studio -- Viral Plan" : "Brainrot Studio -- Sigma Plan",
        description: tierId === "viral"
          ? "Unlimited scripts, hooks, captions & trend tracker"
          : "Everything in Viral + bulk generation, analytics & Discord",
        redirectUrl: `${process.env.NEXT_PUBLIC_APP_URL}/?success=true&tier=${tierId}`,
        receiptButtonText: "Back to Brainrot Studio",
        receiptThankYouNote: "You're now a content machine 🧠🔥",
      },
    });

    if (error) throw new Error(error.message);

    return res.status(200).json({ url: data.attributes.url });
  } catch (err) {
    console.error("LS checkout error:", err);
    return res.status(500).json({ error: "Failed to create checkout" });
  }
}
