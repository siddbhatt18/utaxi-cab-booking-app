"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import toast from "react-hot-toast";

const FreeMap = dynamic(() => import("./Map"), { 
  ssr: false, 
  loading: () => <div className="flex items-center justify-center h-full text-gray-400 text-sm font-medium">Loading map...</div> 
});

export default function BookRide() {
  const router = useRouter();
  const [pickup, setPickup] = useState("");
  const [dropoff, setDropoff] = useState("");
  const [rideType, setRideType] = useState("Economy");
  const [loading, setLoading] = useState(false);

  const handleRequestRide = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const bookingToast = toast.loading("Processing request...");

    try {
      const res = await fetch("/api/rides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pickup_location: pickup, dropoff_location: dropoff }),
      });
      const data = await res.json();
      
      if (data.success) {
        toast.success("Ride requested successfully.", { id: bookingToast });
        setTimeout(() => router.push("/dashboard"), 1500);
      } else {
        toast.error(data.error || "Failed to request ride.", { id: bookingToast });
      }
    } catch (error: any) {
      toast.error("An error occurred.", { id: bookingToast });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans text-gray-900">
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <h1 className="text-xl font-bold tracking-tight">uTaxi Booking</h1>
        <Link href="/dashboard" className="text-sm font-medium text-gray-500 hover:text-black transition-colors">Cancel</Link>
      </nav>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        
        <div className="bg-white p-6 sm:p-8 rounded-2xl border border-gray-200 shadow-sm">
          <h2 className="text-lg font-semibold tracking-tight mb-6">Trip Details</h2>
          
          <form onSubmit={handleRequestRide} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Pickup</label>
              <input 
                type="text" 
                value={pickup}
                onChange={(e) => setPickup(e.target.value)}
                placeholder="Where are you right now?" 
                className="w-full bg-gray-50 border border-gray-200 p-3.5 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:bg-white focus:ring-1 focus:ring-black focus:border-black outline-none transition-all"
                required
              />
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Drop-off</label>
              <input 
                type="text" 
                value={dropoff}
                onChange={(e) => setDropoff(e.target.value)}
                placeholder="Where are you going?" 
                className="w-full bg-gray-50 border border-gray-200 p-3.5 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:bg-white focus:ring-1 focus:ring-black focus:border-black outline-none transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Vehicle Class</label>
              <select 
                value={rideType}
                onChange={(e) => setRideType(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 p-3.5 rounded-lg text-sm text-gray-900 focus:bg-white focus:ring-1 focus:ring-black focus:border-black outline-none transition-all"
              >
                <option value="Economy">Economy (Up to 4 seats)</option>
                <option value="Premium">Premium (Luxury sedans)</option>
                <option value="XL">XL (Up to 6 seats)</option>
              </select>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-black text-white py-4 rounded-lg font-medium text-sm hover:bg-gray-800 transition-colors disabled:bg-gray-300 mt-4"
            >
              {loading ? "Processing..." : "Confirm Request"}
            </button>
          </form>
        </div>

        <div className="bg-gray-100 rounded-2xl overflow-hidden h-[400px] lg:h-[600px] border border-gray-200 shadow-sm sticky top-24">
          <FreeMap />
        </div>
      </main>
    </div>
  );
}