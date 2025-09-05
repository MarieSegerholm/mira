// BEGIN MIRA BLOCK
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import bodyParser from "body-parser";
import Stripe from "stripe";
import path from "path";
import { fileURLToPath } from "url";
import fetch from "node-fetch";
import { ensureStripeSetup, getPriceId, getCouponId } from "./stripeSetup.js";

dotenv.config();

const app = express();
const ORIGIN = process.env.CORS_ORIGIN;
app.use(cors({ origin: ORIGIN, methods: ["GET","POST"], credentials: false }));

// RAW body for webhook BEFORE global JSON parser
app.use((req, res, next) => {
  if (req.originalUrl === "/webhook") {
    return express.raw({ type: "application/json" })(req, res, next);
  }
  return bodyParser.json()(req, res, next);
});

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2024-06-20" });

await ensureStripeSetup(stripe);

// static + views
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use("/public", express.static(path.join(__dirname, "public")));
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.get("/", (_req, res) => res.json({ status: "ok", service: "Mira Subscriptions API" }));

app.get("/subscribe", async (req, res) => {
  const plan = (req.query.plan === "pro") ? "pro" : "plus";
  const interval = (req.query.interval === "year") ? "year" : "month";
  const intro = String(req.query.intro) === "true";
  const lookup = `mira_${plan}_${interval === "month" ? "monthly" : "yearly"}_sek`;
  const priceId = await getPriceId(stripe, lookup);
  if (!priceId) return res.status(500).send("Price not found");
  const price = await stripe.prices.retrieve(priceId);
  const product = typeof price.product === "string" ? await stripe.products.retrieve(price.product) : price.product;
  const couponKey =
    intro ? (interval==="month"
      ? (plan==="plus" ? "MONTHLY_PLUS_INTRO" : "MONTHLY_PRO_INTRO")
      : (plan==="plus" ? "YEARLY_PLUS_INTRO" : "YEARLY_PRO_INTRO")) : null;

  res.render("subscribe", {
    plan, interval,
    productName: product?.name || `Mira ${plan}`,
    unit_amount: price.unit_amount,
    couponKey,
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
  });
});

app.post("/create-subscription", async (req, res) => {
  try {
    const { plan, interval, intro, email, payment_method_id } = req.body || {};
    if (!email || !payment_method_id) return res.status(400).json({ error: "Missing email or payment_method_id" });

    const lookup = `mira_${plan==="pro"?"pro":"plus"}_${interval==="year"?"yearly":"monthly"}_sek`;
    const priceId = await getPriceId(stripe, lookup);
    if (!priceId) return res.status(400).json({ error: "Invalid plan/interval" });

    // find or create customer by email
    let customer = (await stripe.customers.list({ email, limit: 1 })).data[0];
    if (!customer) customer = await stripe.customers.create({ email });

    // attach payment method
    await stripe.paymentMethods.attach(payment_method_id, { customer: customer.id });
    await stripe.customers.update(customer.id, { invoice_settings: { default_payment_method: payment_method_id } });

    // coupon?
    let discounts;
    if (intro === true) {
      const couponKey =
        interval==="month"
          ? (plan==="plus" ? "MONTHLY_PLUS_INTRO" : "MONTHLY_PRO_INTRO")
          : (plan==="plus" ? "YEARLY_PLUS_INTRO" : "YEARLY_PRO_INTRO");
      const couponId = await getCouponId(stripe, couponKey);
      discounts = couponId ? [{ coupon: couponId }] : undefined;
    }

    const sub = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: priceId }],
      discounts,
      payment_behavior: "default_incomplete",
      expand: ["latest_invoice.payment_intent", "items.data.price.product"],
      metadata: { app: "mira", plan, interval, intro: String(!!intro) }
    });

    const client_secret = sub.latest_invoice?.payment_intent?.client_secret;
    res.json({ client_secret, sub_id: sub.id, plan, interval });

  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Failed to create subscription" });
  }
});

// Webhook endpoint (RAW body handled by middleware above)
app.post("/webhook", async (req, res) => {
  let event;
  try {
    const sig = req.headers["stripe-signature"];
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("Webhook verification failed:", err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    if (["invoice.payment_succeeded","customer.subscription.created","customer.subscription.updated","customer.subscription.deleted"].includes(event.type)) {
      const obj = event.data.object;
      // Derive email + status + plan + interval
      let email = obj.customer_email || obj.customer_details?.email || null;
      let status = obj.status || obj.subscription?.status || obj.object;
      let plan=null, interval=null;

      if (event.type.startsWith("customer.subscription")) {
        const price = obj.items?.data?.[0]?.price;
        plan = price?.metadata?.tier || (price?.lookup_key?.includes("_pro_") ? "pro":"plus");
        interval = price?.recurring?.interval || (price?.lookup_key?.includes("_yearly_") ? "year":"month");
        if (!email && obj.customer) {
          const cust = await stripe.customers.retrieve(obj.customer);
          email = cust?.email || null;
        }
      }

      // POST to WP sync if we have email
      if (email && process.env.WP_SYNC_URL && process.env.MIRA_WEBHOOK_SHARED_SECRET) {
        const r = await fetch(process.env.WP_SYNC_URL, {
          method: "POST",
          headers: {
            "Content-Type":"application/json",
            "X-Mira-Secret": process.env.MIRA_WEBHOOK_SHARED_SECRET
          },
          body: JSON.stringify({ email, status, plan, interval })
        });
        console.log("WP sync status", r.status);
      }
    }
  } catch (e) {
    console.error("Webhook handler error:", e);
    // do not throw
  }

  res.json({ received: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Mira Subscriptions API on ${PORT}`));
// END MIRA BLOCK