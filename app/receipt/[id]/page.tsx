"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function ReceiptPage() {
  const params = useParams();
  const router = useRouter();
  const [ride, setRide] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRide = async () => {
      if (!params?.id) return;
      try {
        const res = await fetch(`/api/rides/${params.id}`);
        const data = await res.json();
        if (data.success) setRide(data.ride);
      } catch (error) {
        console.error("Failed to fetch ride:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRide();
  }, [params]);

  const handlePrint = () => window.print();

  const handleEmail = () => {
    if (!ride) return;
    const subject = encodeURIComponent(`uTaxi Receipt - ${ride.id.slice(0, 8)}`);
    const body = encodeURIComponent(
      `Here is your uTaxi receipt.\n\nDate: ${new Date(ride.created_at).toLocaleString()}\nPickup: ${ride.pickup_location}\nDropoff: ${ride.dropoff_location}\nTotal Fare: ₹250\n\nThank you for riding with us.`
    );
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center font-sans text-sm text-gray-500">Loading receipt...</div>;
  if (!ride) return <div className="min-h-screen flex items-center justify-center font-sans text-sm text-gray-500">Ride not found.</div>;

  if (ride.status !== 'paid') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 font-sans p-4 text-center">
        <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm max-w-sm w-full">
          <div className="w-12 h-12 bg-gray-100 text-gray-900 rounded-full flex items-center justify-center mx-auto mb-4 font-bold text-xl">!</div>
          <h2 className="text-lg font-bold text-gray-900 mb-2">Receipt Unavailable</h2>
          <p className="text-sm text-gray-500 mb-6">This ride has not been paid for yet. Please complete the payment to view your invoice.</p>
          <button onClick={() => router.back()} className="w-full bg-black text-white px-4 py-3 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 font-sans text-gray-900">
      <div className="max-w-xl mx-auto">
        
        <div className="flex flex-col sm:flex-row justify-between items-center mb-8 print:hidden gap-4">
          <button onClick={() => router.back()} className="text-sm font-medium text-gray-500 hover:text-black transition-colors">
            &larr; Dashboard
          </button>
          <div className="flex gap-3 w-full sm:w-auto">
            <button onClick={handleEmail} className="flex-1 sm:flex-none bg-white border border-gray-300 text-gray-900 px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
              Email Receipt
            </button>
            <button onClick={handlePrint} className="flex-1 sm:flex-none bg-black text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors">
              Print / PDF
            </button>
          </div>
        </div>

        <div className="bg-white p-8 sm:p-12 rounded-2xl border border-gray-200 shadow-sm print:shadow-none print:border-none print:p-0">
          <div className="text-center mb-10 border-b border-gray-200 pb-8 print:border-b-2 print:border-black">
            <h1 className="text-2xl font-bold text-gray-900 mb-2 tracking-tight">uTaxi</h1>
            <p className="text-gray-400 uppercase tracking-widest text-xs font-semibold print:text-gray-600">Official Receipt</p>
          </div>

          <div className="space-y-6">
            <div className="flex justify-between items-center bg-gray-50 p-4 rounded-lg print:bg-transparent print:p-0 border border-gray-100 print:border-none">
              <span className="text-gray-500 text-sm font-medium print:text-gray-800">Receipt ID</span>
              <span className="font-mono text-sm font-medium text-gray-900">{ride.id.split('-')[0].toUpperCase()}</span>
            </div>

            <div className="flex justify-between items-center bg-gray-50 p-4 rounded-lg print:bg-transparent print:p-0 border border-gray-100 print:border-none">
              <span className="text-gray-500 text-sm font-medium print:text-gray-800">Date & Time</span>
              <span className="text-sm font-medium text-gray-900">{new Date(ride.created_at).toLocaleString()}</span>
            </div>

            <div className="py-6 border-t border-b border-gray-100 print:border-gray-300 space-y-5">
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold tracking-wider mb-1.5 print:text-gray-600">Pickup Location</p>
                <p className="text-gray-900 text-sm font-medium">{ride.pickup_location}</p>
              </div>
              <div>
                <p className="text-xs text-gray-400 uppercase font-semibold tracking-wider mb-1.5 print:text-gray-600">Dropoff Location</p>
                <p className="text-gray-900 text-sm font-medium">{ride.dropoff_location}</p>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4">
              <span className="text-base text-gray-500 font-medium tracking-tight print:text-gray-800">Total Fare</span>
              <span className="text-2xl font-bold text-gray-900 tracking-tight">₹250</span>
            </div>
            
            <div className="text-center mt-12 pt-8 text-xs text-gray-400 font-medium print:mt-24 uppercase tracking-widest border-t border-gray-100 print:border-gray-300 print:text-gray-600">
              Thank you for riding with us
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}