"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import toast from "react-hot-toast";

const SkeletonCard = () => (
  <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm animate-pulse">
    <div className="flex justify-between mb-4">
      <div className="h-4 bg-gray-200 rounded w-24"></div>
      <div className="h-3 bg-gray-100 rounded w-16"></div>
    </div>
    <div className="space-y-3">
      <div className="h-4 bg-gray-200 rounded w-full"></div>
      <div className="h-4 bg-gray-200 rounded w-2/3"></div>
    </div>
  </div>
);

export default function DriverDashboard() {
  const [rides, setRides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRides = async () => {
    try {
      const res = await fetch("/api/rides?role=driver");
      const data = await res.json();
      if (data.success) setRides(data.rides);
    } catch (error) {
      toast.error("Failed to fetch requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRides();
    const channel = supabase
      .channel('realtime-driver')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rides' }, () => {
        fetchRides();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const acceptRide = async (rideId: string) => {
    const acceptToast = toast.loading("Accepting...");
    try {
      const res = await fetch("/api/rides", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rideId, status: "accepted" }),
      });
      const data = await res.json();
      if (data.success) {
        fetchRides();
        toast.success("Ride accepted.", { id: acceptToast });
      } else {
        toast.error("Failed to accept.", { id: acceptToast });
      }
    } catch (error) {
      toast.error("An error occurred.", { id: acceptToast });
    }
  };

  const availableRides = rides.filter(r => r.status === 'requested');
  const ratedRides = rides.filter(r => r.rating);

  return (
    <div className="min-h-screen bg-gray-50 pb-12 font-sans text-gray-900">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center mb-8 sticky top-0 z-50">
        <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold tracking-tight">uTaxi Driver</h1>
            <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
        </div>
        <Link href="/" className="text-sm font-medium text-gray-500 hover:text-black transition-colors">Home</Link>
      </nav>

      <main className="max-w-4xl mx-auto px-4 space-y-8">
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-lg font-semibold tracking-tight">Available Requests</h2>
          </div>

          {loading ? (
            <div className="space-y-4"><SkeletonCard /></div>
          ) : availableRides.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              <p className="text-gray-500 text-sm">No available rides at the moment.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {availableRides.map((ride) => (
                <div key={ride.id} className="p-6 bg-white border border-gray-200 rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-5 hover:border-gray-300 transition-colors">
                  <div className="w-full">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-[10px] sm:text-xs font-semibold px-2.5 py-1 bg-gray-50 border border-gray-200 text-gray-600 rounded-full uppercase tracking-widest">{ride.status}</span>
                      <span className="text-xs text-gray-400">{new Date(ride.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm text-gray-600"><strong className="text-gray-900 font-medium w-16 inline-block">Pickup:</strong> {ride.pickup_location}</p>
                        <p className="text-sm text-gray-600"><strong className="text-gray-900 font-medium w-16 inline-block">Dropoff:</strong> {ride.dropoff_location}</p>
                    </div>
                  </div>
                  <button onClick={() => acceptRide(ride.id)} className="w-full sm:w-auto bg-black text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors whitespace-nowrap">
                    Accept Ride
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-sm">
          <h2 className="text-lg font-semibold tracking-tight mb-6">Feedback History</h2>
          {ratedRides.length === 0 ? (
            <p className="text-gray-500 text-sm">Complete trips to start receiving ratings.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ratedRides.map((ride) => (
                <div key={ride.id} className="p-6 border border-gray-200 rounded-xl bg-white hover:border-gray-300 transition-colors">
                  <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-100">
                    <span className="text-sm tracking-widest">{"⭐".repeat(ride.rating)}</span>
                    <span className="text-xs text-gray-400 font-medium">{new Date(ride.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className={`text-sm ${ride.review ? 'text-gray-700' : 'text-gray-400 italic'}`}>
                    "{ride.review || "No written review."}"
                  </p>
                  <div className="mt-4">
                    <p className="text-xs text-gray-500 line-clamp-1"><strong className="text-gray-900 font-medium">Route:</strong> {ride.pickup_location} &rarr; {ride.dropoff_location}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}