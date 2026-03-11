// app/api/rides/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { auth, currentUser } from '@clerk/nextjs/server';

export async function POST(req: Request) {
  try {
    const user = await currentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { pickup_location, dropoff_location } = body;

    // SECURITY: Strict Input Validation
    if (!pickup_location || typeof pickup_location !== 'string' || pickup_location.trim() === '') {
      return NextResponse.json({ error: 'Valid pickup location is required' }, { status: 400 });
    }
    if (!dropoff_location || typeof dropoff_location !== 'string' || dropoff_location.trim() === '') {
      return NextResponse.json({ error: 'Valid dropoff location is required' }, { status: 400 });
    }

    const { error: userError } = await supabase.from('users').upsert({
      id: user.id,
      name: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
      email: user.emailAddresses[0]?.emailAddress || '',
    });
    if (userError) throw userError;

    const { data, error } = await supabase.from('rides').insert([
      { 
        user_id: user.id, 
        pickup_location: pickup_location.trim(), 
        dropoff_location: dropoff_location.trim(), 
        status: 'requested' 
      }
    ]).select();

    if (error) throw error;
    return NextResponse.json({ success: true, ride: data[0] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const role = searchParams.get('role');

    if (role === 'driver') {
      const { data, error } = await supabase
        .from('rides')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100); // PERFORMANCE: Prevent fetching massive payloads

      if (error) throw error;
      return NextResponse.json({ success: true, rides: data });
    } else {
      const { data, error } = await supabase
        .from('rides')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50); // PERFORMANCE: Limit user history fetching

      if (error) throw error;
      return NextResponse.json({ success: true, rides: data });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { rideId, status, rating, review } = body;

    if (!rideId) return NextResponse.json({ error: 'Ride ID is required' }, { status: 400 });

    const updateData: any = {};
    
    // SECURITY: Validate status manipulation
    const allowedStatuses = ['requested', 'accepted', 'paid', 'completed'];
    if (status) {
      if (!allowedStatuses.includes(status)) {
        return NextResponse.json({ error: 'Invalid status update attempt' }, { status: 400 });
      }
      updateData.status = status;
    }
    
    // SECURITY: Validate rating bounds
    if (rating !== undefined) {
      if (typeof rating !== 'number' || rating < 1 || rating > 5) {
        return NextResponse.json({ error: 'Rating must be a number between 1 and 5' }, { status: 400 });
      }
      updateData.rating = rating;
    }

    // SECURITY: Validate review length to prevent database bloat
    if (review !== undefined) {
      updateData.review = String(review).trim().substring(0, 500);
    }

    const { data, error } = await supabase
      .from('rides')
      .update(updateData)
      .eq('id', rideId)
      .select();

    if (error) throw error;
    return NextResponse.json({ success: true, ride: data[0] });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}