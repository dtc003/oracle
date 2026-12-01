import Stripe from 'stripe';
import { adminDb, serverTimestamp } from '../_lib/firebaseAdmin.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2025-09-30.clover' });

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';

// Stripe signature verification needs the exact raw request body.
export const config = { api: { bodyParser: false } };

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function readRawBody(req: any): Promise<Buffer> {
  if (Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return Buffer.from(req.body);
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  return Buffer.concat(chunks);
}

export default async function handler(req: any, res: any) {
  console.log('Webhook received:', {
    method: req.method,
    hasSignature: !!req.headers['stripe-signature'],
    hasWebhookSecret: !!webhookSecret,
    hasFirebaseConfig: !!(process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY)
  });

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const sig = req.headers['stripe-signature'];

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(await readRawBody(req), sig, webhookSecret);
    console.log('Webhook event verified:', event.type);
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  const db = adminDb();
  // Handle the event
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const tier = session.metadata?.tier;

        console.log('checkout.session.completed:', {
          userId,
          tier,
          customerId: session.customer,
          hasMetadata: !!session.metadata,
          metadata: session.metadata
        });

        if (userId && userId !== 'anonymous' && session.customer && tier) {
          try {
            await db.collection('users').doc(userId).update({
              'subscription.stripeCustomerId': session.customer,
              'subscription.stripeSubscriptionId': session.subscription || null,
              'subscription.tier': tier,
              'subscription.status': 'ACTIVE',
              'subscription.updatedAt': serverTimestamp()
            });

            console.log(`✅ Subscription updated for user ${userId} to tier ${tier}`);
          } catch (dbError: any) {
            console.error('❌ Firebase update failed:', dbError.message);
            throw dbError;
          }
        } else {
          // Anonymous checkout: the new account claims it via /api/claim-checkout-session.
          console.log('Checkout without a signed-in user; awaiting claim:', session.id);
        }
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        // Find user by stripeCustomerId and update subscription status
        const usersSnapshot = await db.collection('users')
          .where('subscription.stripeCustomerId', '==', customerId)
          .limit(1)
          .get();

        if (!usersSnapshot.empty) {
          const userDoc = usersSnapshot.docs[0];
          await userDoc.ref.update({
            'subscription.status': subscription.status === 'active' ? 'ACTIVE' : 'INACTIVE',
            'subscription.updatedAt': serverTimestamp()
          });
          console.log(`Subscription updated for customer ${customerId}`);
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = subscription.customer as string;

        // Find user and set subscription to CANCELED
        const usersSnapshot = await db.collection('users')
          .where('subscription.stripeCustomerId', '==', customerId)
          .limit(1)
          .get();

        if (!usersSnapshot.empty) {
          const userDoc = usersSnapshot.docs[0];
          await userDoc.ref.update({
            'subscription.tier': 'FREE',
            'subscription.status': 'CANCELED',
            'subscription.cancelAtPeriodEnd': false,
            'subscription.updatedAt': serverTimestamp()
          });
          console.log(`Subscription canceled for customer ${customerId}`);
        }
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object as Stripe.Invoice;
        const customerId = invoice.customer as string;

        // Find user and set subscription to PAST_DUE
        const usersSnapshot = await db.collection('users')
          .where('subscription.stripeCustomerId', '==', customerId)
          .limit(1)
          .get();

        if (!usersSnapshot.empty) {
          const userDoc = usersSnapshot.docs[0];
          await userDoc.ref.update({
            'subscription.status': 'PAST_DUE',
            'subscription.updatedAt': serverTimestamp()
          });
          console.log(`Payment failed for customer ${customerId}`);
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.status(200).json({ received: true });
  } catch (error: any) {
    console.error('Error processing webhook:', error);
    res.status(500).json({ error: error.message });
  }
}
