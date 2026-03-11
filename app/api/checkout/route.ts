// app/api/checkout/route.ts
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { auth } from '@clerk/nextjs/server';
import { supabase } from '@/lib/supabase';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { rideId, fareAmount } = await req.json();

    // SECURITY: Validate payload
    if (!rideId || !fareAmount || fareAmount <= 0) {
       return NextResponse.json({ error: 'Invalid checkout request' }, { status: 400 });
    }

    // SECURITY (IDOR): Verify the ride belongs to the user requesting payment
    const { data: ride, error } = await supabase
      .from('rides')
      .select('user_id, status')
      .eq('id', rideId)
      .single();

    if (error || !ride) {
      return NextResponse.json({ error: 'Ride not found' }, { status: 404 });
    }

    if (ride.user_id !== userId) {
      return NextResponse.json({ error: 'Forbidden: You cannot pay for a ride you did not request' }, { status: 403 });
    }

    if (ride.status === 'paid') {
      return NextResponse.json({ error: 'This ride has already been paid for' }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'inr',
            product_data: {
              name: `Ride Fare (ID: ${rideId.slice(0, 8)})`,
              description: 'Payment for your recent cab ride.',
            },
            unit_amount: fareAmount * 100, 
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${process.env.NEXT_PUBLIC_BASE_URL}/success?rideId=${rideId}`,
      cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL}/dashboard`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}