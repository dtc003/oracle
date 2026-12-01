import Stripe from 'stripe';
import { adminDb, requireUid } from './_lib/firebaseAdmin.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2025-09-30.clover' });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const uid = await requireUid(req);
    const snap = await adminDb().collection('users').doc(uid).get();
    const customer = snap.data()?.subscription?.stripeCustomerId;
    if (!customer) return res.status(400).json({ error: 'No subscription found for this account.' });

    const session = await stripe.billingPortal.sessions.create({
      customer,
      return_url: `${req.headers.origin || 'http://localhost:5173'}/`,
    });
    return res.status(200).json({ url: session.url });
  } catch (error: unknown) {
    const status = (error as { status?: number }).status || 500;
    console.error('Error creating portal session:', error);
    return res.status(status).json({ error: error instanceof Error ? error.message : 'Failed to create portal session' });
  }
}
