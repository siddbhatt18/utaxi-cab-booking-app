"use client";

import { UserProfile } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import toast from "react-hot-toast";

const SkeletonCard = () => (
  <div className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm animate-pulse">
    <div className="flex justify-between mb-4">
      <div className="h-4 bg-gray-200 rounded w-20"></div>
      <div className="h-3 bg-gray-100 rounded w-24"></div>
    </div>
    <div className="space-y-3">
      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
    </div>
  </div>
);

export default function Dashboard() {
  const [rides, setRides] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [reviewingRideId, setReviewingRideId] = useState<string | null>(null);
  const [rating, setRating] = useState<number>(5);
  const [review, setReview] = useState<string>("");

  const fetchRides = async () => {
    try {
      const res = await fetch("/api/rides");
      const data = await res.json();
      if (data.success) setRides(data.rides);
    } catch (error) {
      toast.error("Failed to fetch rides.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRides();
    const channel = supabase
      .channel('realtime-rider')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'rides' }, () => {
        fetchRides();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handlePayment = async (rideId: string) => {
    const paymentToast = toast.loading("Redirecting to checkout...");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rideId, fareAmount: 250 }), 
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url; 
      } else {
        toast.error(data.error || "Failed to initiate payment", { id: paymentToast });
      }
    } catch (error) {
      toast.error("An error occurred.", { id: paymentToast });
    }
  };

  const submitReview = async (rideId: string) => {
    const reviewToast = toast.loading("Submitting...");
    try {
      const res = await fetch("/api/rides", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rideId, rating, review }),
      });
      const data = await res.json();
      if (data.success) {
        setReviewingRideId(null);
        setReview("");
        setRating(5);
        fetchRides();
        toast.success("Feedback submitted.", { id: reviewToast });
      }
    } catch (error) {
      toast.error("Failed to submit.", { id: reviewToast });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12 font-sans text-gray-900">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center mb-8 sticky top-0 z-50">
        <h1 className="text-xl font-bold tracking-tight">uTaxi</h1>
        <Link href="/" className="text-sm font-medium text-gray-500 hover:text-black transition-colors">Home</Link>
      </nav>

      <main className="max-w-4xl mx-auto px-4 space-y-8">
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <h2 className="text-lg font-semibold tracking-tight">Recent Rides</h2>
            <Link href="/book" className="w-full sm:w-auto text-center bg-black text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
              Book a Ride
            </Link>
          </div>

          {loading ? (
            <div className="space-y-4"><SkeletonCard /><SkeletonCard /></div>
          ) : rides.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
              <p className="text-gray-500 text-sm">No rides requested yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {rides.map((ride) => (
                <div key={ride.id} className="p-6 bg-white border border-gray-200 rounded-xl hover:border-gray-300 transition-colors">
                  <div className="flex justify-between items-center mb-5 pb-4 border-b border-gray-100">
                    <span className={`text-[10px] sm:text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-widest border
                      ${ride.status === 'paid' ? 'bg-gray-50 text-gray-900 border-gray-300' : 
                        ride.status === 'accepted' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-500 border-gray-200'}`}>
                      {ride.status}
                    </span>
                    <span className="text-xs text-gray-400 font-medium">{new Date(ride.created_at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-6">
                    <div className="space-y-2">
                      <p className="text-sm text-gray-600"><span className="font-semibold text-gray-900 w-12 inline-block">From:</span> {ride.pickup_location}</p>
                      <p className="text-sm text-gray-600"><span className="font-semibold text-gray-900 w-12 inline-block">To:</span> {ride.dropoff_location}</p>
                    </div>
                    
                    <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                      {ride.status === 'accepted' && (
                        <button onClick={() => handlePayment(ride.id)} className="flex-1 sm:flex-none bg-black text-white px-5 py-2 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
                          Pay ₹250
                        </button>
                      )}
                      {ride.status === 'paid' && (
                        <Link href={`/receipt/${ride.id}`} className="flex-1 sm:flex-none text-center bg-white text-gray-900 border border-gray-300 px-5 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
                          Receipt
                        </Link>
                      )}
                      {ride.status === 'paid' && !ride.rating && reviewingRideId !== ride.id && (
                        <button onClick={() => setReviewingRideId(ride.id)} className="flex-1 sm:flex-none bg-gray-100 text-gray-900 px-5 py-2 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors">
                          Rate
                        </button>
                      )}
                    </div>
                  </div>

                  {ride.rating && (
                    <div className="mt-5 pt-4 border-t border-gray-100">
                      <div className="flex items-center gap-2 mb-1">
                         <p className="text-sm tracking-widest">{"⭐".repeat(ride.rating)}</p>
                         <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Rating</span>
                      </div>
                      {ride.review && <p className="text-sm text-gray-600">"{ride.review}"</p>}
                    </div>
                  )}

                  {reviewingRideId === ride.id && (
                    <div className="mt-5 pt-5 border-t border-gray-100 animate-in fade-in slide-in-from-top-2">
                      <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full border border-gray-200 p-3 rounded-lg mb-3 bg-white text-sm focus:ring-1 focus:ring-black outline-none transition">
                        <option value="5">5 Stars - Excellent</option>
                        <option value="4">4 Stars - Good</option>
                        <option value="3">3 Stars - Okay</option>
                        <option value="2">2 Stars - Poor</option>
                        <option value="1">1 Star - Terrible</option>
                      </select>
                      <textarea placeholder="Add a note... (optional)" value={review} onChange={(e) => setReview(e.target.value)} className="w-full border border-gray-200 p-3 rounded-lg mb-4 text-sm h-20 focus:ring-1 focus:ring-black outline-none transition resize-none placeholder-gray-400" />
                      <div className="flex gap-2">
                        <button onClick={() => submitReview(ride.id)} className="flex-1 bg-black text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-800 transition">Submit</button>
                        <button onClick={() => setReviewingRideId(null)} className="flex-1 bg-white border border-gray-300 text-gray-700 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition">Cancel</button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-200 flex justify-center overflow-hidden">
          <UserProfile routing="hash" />
        </div>
      </main>
    </div>
  );
}