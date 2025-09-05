// BEGIN MIRA BLOCK
import Stripe from "stripe";

// Sök-hjälpare
async function findPriceByLookupKey(stripe, lookup_key) {
  const res = await stripe.prices.list({ lookup_keys: [lookup_key], limit: 1, expand: ["data.product"] });
  return res.data[0] || null;
}
async function findCouponByKey(stripe, key) {
  const res = await stripe.coupons.list({ limit: 100 });
  return res.data.find(c => c.metadata?.key === key) || null;
}
async function findProductByTier(stripe, tier) {
  const res = await stripe.products.search({
    query: `active:'true' AND metadata['segment']:'mira' AND metadata['tier']:'${tier}'`,
    limit: 1
  });
  return res.data[0] || null;
}

export async function ensureStripeSetup(stripe) {
  const productsWanted = [
    { name: "Mira Plus", tier: "plus" },
    { name: "Mira Pro",  tier: "pro"  },
  ];
  const productIds = {};
  for (const p of productsWanted) {
    let prod = await findProductByTier(stripe, p.tier);
    if (!prod) {
      prod = await stripe.products.create({ name: p.name, metadata: { segment: "mira", tier: p.tier } });
      console.log("Created product", p.tier, prod.id);
    } else {
      console.log("Found product", p.tier, prod.id);
    }
    productIds[p.tier] = prod.id;
  }

  const prices = [
    { lookup_key: "mira_plus_monthly_sek", tier: "plus", amount: 15900, interval: "month" },
    { lookup_key: "mira_pro_monthly_sek",  tier: "pro",  amount: 24900, interval: "month" },
    { lookup_key: "mira_plus_yearly_sek",  tier: "plus", amount: 159000, interval: "year" },
    { lookup_key: "mira_pro_yearly_sek",   tier: "pro",  amount: 249000, interval: "year" },
  ];
  for (const spec of prices) {
    const found = await findPriceByLookupKey(stripe, spec.lookup_key);
    if (!found) {
      const p = await stripe.prices.create({
        currency: "sek",
        unit_amount: spec.amount,
        recurring: { interval: spec.interval },
        product: productIds[spec.tier],
        lookup_key: spec.lookup_key,
        metadata: { segment: "mira", tier: spec.tier, interval: spec.interval, price_type: "standard" },
      });
      console.log("Created price", spec.lookup_key, p.id);
    } else {
      console.log("Found price", spec.lookup_key, found.id);
    }
  }

  const coupons = [
    { key: "MONTHLY_PLUS_INTRO", amountOff: 3000, duration: "repeating", months: 3, description: "Plus monthly intro 3 months" },
    { key: "MONTHLY_PRO_INTRO",  amountOff: 5000, duration: "repeating", months: 3, description: "Pro monthly intro 3 months"  },
    { key: "YEARLY_PLUS_INTRO",  amountOff: 30000, duration: "once",     months: 0, description: "Plus yearly intro first year" },
    { key: "YEARLY_PRO_INTRO",   amountOff: 50000, duration: "once",     months: 0, description: "Pro yearly intro first year"  },
  ];
  for (const c of coupons) {
    const exists = await findCouponByKey(stripe, c.key);
    if (!exists) {
      const payload = {
        name: c.key, currency: "sek", amount_off: c.amountOff, duration: c.duration,
        metadata: { segment: "mira", key: c.key, description: c.description }
      };
      if (c.duration === "repeating") payload.duration_in_months = c.months;
      const created = await stripe.coupons.create(payload);
      console.log("Created coupon", c.key, created.id);
    } else {
      console.log("Found coupon", c.key, exists.id);
    }
  }
}

export async function getPriceId(stripe, lookup_key) {
  const price = await findPriceByLookupKey(stripe, lookup_key);
  return price?.id || null;
}
export async function getCouponId(stripe, key) {
  const coupon = await findCouponByKey(stripe, key);
  return coupon?.id || null;
}
// END MIRA BLOCK