"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

function SuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const rideId = searchParams.get("rideId");
  const [status, setStatus] = useState("Verifying payment...");

  useEffect(() => {
    if (rideId) {
      fetch("/api/rides", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rideId, status: "paid" }),
      })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setStatus("Payment Confirmed.");
          setTimeout(() => router.push("/dashboard"), 2500);
        } else {
          setStatus("Unable to verify payment status.");
        }
      });
    }
  }, [rideId, router]);

  return (
    <div className="bg-white p-10 rounded-2xl border border-gray-200 shadow-sm text-center max-w-sm w-full font-sans">
      <div className="w-16 h-16 border-2 border-gray-900 text-gray-900 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"></path></svg>
      </div>
      <h1 className="text-xl font-semibold text-gray-900 mb-3 tracking-tight">{status}</h1>
      <p className="text-sm text-gray-500 mb-8">You will be redirected shortly.</p>
      <Link href="/dashboard" className="text-xs font-semibold text-gray-900 uppercase tracking-wider hover:underline underline-offset-4">
        Return Manually
      </Link>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Suspense fallback={<div className="text-sm font-medium text-gray-500">Loading...</div>}>
        <SuccessContent />
      </Suspense>
    </div>
  );
}