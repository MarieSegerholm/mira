import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import Stripe from 'stripe';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize Stripe
const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// Middleware
app.use(cors());
app.use(bodyParser.json());

// For webhook endpoint, we need raw body
app.use('/webhook', bodyParser.raw({ type: 'application/json' }));

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    status: "ok",
    service: "Mira Subscriptions API"
  });
});

// Create checkout session endpoint
app.post('/create-checkout-session', async (req, res) => {
  try {
    const { plan, interval, intro = false } = req.body;

    // Validate input
    if (!plan || !interval) {
      return res.status(400).json({ 
        error: 'Missing required fields: plan and interval' 
      });
    }

    if (!['plus', 'pro'].includes(plan)) {
      return res.status(400).json({ 
        error: 'Invalid plan. Must be "plus" or "pro"' 
      });
    }

    if (!['month', 'year'].includes(interval)) {
      return res.status(400).json({ 
        error: 'Invalid interval. Must be "month" or "year"' 
      });
    }

    // Create lookup key for the price
    const lookupKey = `mira_${plan}_${interval}ly_sek`;

    // Find price by lookup key
    const prices = await stripe.prices.list({
      lookup_keys: [lookupKey],
      expand: ['data.product']
    });

    if (prices.data.length === 0) {
      return res.status(404).json({ 
        error: `Price not found for lookup key: ${lookupKey}` 
      });
    }

    const priceId = prices.data[0].id;
    const priceAmount = prices.data[0].unit_amount;

    // Define intro coupons mapping
    const introCoupons = {
      'plus-month': 'MONTHLY_PLUS_INTRO',    // 30 kr rabatt, 3 månader
      'pro-month': 'MONTHLY_PRO_INTRO',      // 50 kr rabatt, 3 månader
      'plus-year': 'YEARLY_PLUS_INTRO',      // 300 kr rabatt, engångs
      'pro-year': 'YEARLY_PRO_INTRO'         // 500 kr rabatt, engångs
    };

    // Determine coupon if intro pricing is requested
    let couponId = null;
    if (intro) {
      const couponKey = `${plan}-${interval}`;
      couponId = introCoupons[couponKey];
    }

    // Build session configuration
    const sessionConfig = {
      mode: 'subscription',
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: process.env.FRONTEND_SUCCESS_URL || 'http://localhost:3000/success',
      cancel_url: process.env.FRONTEND_CANCEL_URL || 'http://localhost:3000/cancel',
      subscription_data: {
        metadata: {
          intro: intro ? "true" : "false",
          plan: plan,
          interval: interval
        }
      }
    };

    // Add coupon if intro pricing is enabled
    if (couponId) {
      sessionConfig.discounts = [
        {
          coupon: couponId
        }
      ];
    }

    // Create checkout session
    const session = await stripe.checkout.sessions.create(sessionConfig);

    // Log checkout session creation details
    console.log('🛒 Checkout session created:', {
      sessionId: session.id,
      lookupKey: lookupKey,
      priceId: priceId,
      priceAmount: `${priceAmount/100} SEK`,
      plan: plan,
      interval: interval,
      intro: intro,
      couponId: couponId || 'none',
      url: session.url
    });

    res.json({ url: session.url });

  } catch (error) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ 
      error: 'Failed to create checkout session',
      details: error.message 
    });
  }
});

// Webhook endpoint
app.post('/webhook', (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  console.log('Received webhook event:', event.type);

  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object;
      console.log('Checkout session completed:', {
        sessionId: session.id,
        customerId: session.customer,
        subscriptionId: session.subscription,
        customerEmail: session.customer_email
      });
      break;

    case 'invoice.paid':
      const invoice = event.data.object;
      console.log('Invoice paid:', {
        invoiceId: invoice.id,
        customerId: invoice.customer,
        subscriptionId: invoice.subscription,
        amountPaid: invoice.amount_paid,
        currency: invoice.currency
      });
      break;

    case 'customer.subscription.updated':
      const updatedSubscription = event.data.object;
      console.log('Subscription updated:', {
        subscriptionId: updatedSubscription.id,
        customerId: updatedSubscription.customer,
        status: updatedSubscription.status,
        currentPeriodStart: new Date(updatedSubscription.current_period_start * 1000),
        currentPeriodEnd: new Date(updatedSubscription.current_period_end * 1000)
      });
      break;

    case 'customer.subscription.deleted':
      const deletedSubscription = event.data.object;
      console.log('Subscription deleted:', {
        subscriptionId: deletedSubscription.id,
        customerId: deletedSubscription.customer,
        canceledAt: new Date(deletedSubscription.canceled_at * 1000)
      });
      break;

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  // Return a 200 response to acknowledge receipt of the event
  res.json({ received: true });
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Mira Subscriptions API running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/`);
  
  // Log environment status
  console.log('\n📋 Environment Status:');
  console.log(`✅ STRIPE_SECRET_KEY: ${process.env.STRIPE_SECRET_KEY ? 'configured' : '❌ missing'}`);
  console.log(`✅ STRIPE_WEBHOOK_SECRET: ${process.env.STRIPE_WEBHOOK_SECRET ? 'configured' : '❌ missing'}`);
  console.log(`✅ FRONTEND_SUCCESS_URL: ${process.env.FRONTEND_SUCCESS_URL || 'using default'}`);
  console.log(`✅ FRONTEND_CANCEL_URL: ${process.env.FRONTEND_CANCEL_URL || 'using default'}`);
});