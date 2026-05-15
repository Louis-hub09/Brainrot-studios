import crypto from "crypto";
import { supabaseAdmin } from "../../../lib/supabase";
import { WEBHOOK_SECRET } from "../../../lib/lemonsqueezy";

export const config = { api: { bodyParser: false } };

async function getRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", chunk => chunks.push(chunk));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

function verifySignature(rawBody, signature) {
  const hash = crypto
    .createHmac("sha256", WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");
  return hash === signature;
}

const TIER_BY_VARIANT = {
  [process.env.LEMONSQUEEZY_VIRAL_VARIANT_ID]: "viral",
  [process.env.LEMONSQUEEZY_SIGMA_VARIANT_ID]: "sigma",
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const rawBody = await getRawBody(req);
  const signature = req.headers["x-signature"];

  if (!verifySignature(rawBody, signature)) {
    console.error("Invalid webhook signature");
    return res.status(401).json({ error: "Invalid signature" });
  }

  const event = JSON.parse(rawBody.toString());
  const eventName = event.meta?.event_name;
  const customData = event.meta?.custom_data || {};
  const userId = customData.user_id;
  const data = event.data?.attributes;

  const db = supabaseAdmin();

  switch (eventName) {
    case "order_created":
    case "subscription_created": {
      const variantId = String(data?.variant_id || data?.first_subscription_item?.variant_id);
      const tier = TIER_BY_VARIANT[variantId] || "viral";
      const subscriptionId = String(event.data?.id || "");
      if (userId) {
        await db.from("profiles").update({
          tier,
          ls_subscription_id: subscriptionId,
          updated_at: new Date(),
        }).eq("id", userId);
      }
      break;
    }

    case "subscription_updated": {
      const status = data?.status;
      if (!userId) break;
      if (status === "active") {
        const variantId = String(data?.first_subscription_item?.variant_id);
        const tier = TIER_BY_VARIANT[variantId] || "viral";
        await db.from("profiles").update({ tier, updated_at: new Date() }).eq("id", userId);
      } else if (status === "cancelled" || status === "expired") {
        await db.from("profiles").update({ tier: "broke", ls_subscription_id: null, updated_at: new Date() }).eq("id", userId);
      }
      break;
    }

    case "subscription_cancelled":
    case "subscription_expired": {
      if (userId) {
        await db.from("profiles").update({
          tier: "broke",
          ls_subscription_id: null,
          updated_at: new Date(),
        }).eq("id", userId);
      }
      break;
    }

    case "subscription_payment_failed": {
      console.warn("Payment failed for user:", userId);
      break;
    }

    default:
      break;
  }

  return res.status(200).json({ received: true });
}
