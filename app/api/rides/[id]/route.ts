// app/api/rides/[id]/route.ts
import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { auth } from '@clerk/nextjs/server';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Await the params object (Next.js 15 requirement)
    const resolvedParams = await params;

    const { data, error } = await supabase
      .from('rides')
      .select('*')
      .eq('id', resolvedParams.id)
      .single();

    if (error) throw error;
    return NextResponse.json({ success: true, ride: data });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}