"use client";

import { useState } from "react";
import Link from "next/link";

export default function TestingSuite() {
  const [results, setResults] = useState<any[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const addResult = (testName: string, status: "PASS" | "FAIL", details: any) => {
    setResults((prev) => [...prev, { testName, status, details }]);
  };

  const runAllTests = async () => {
    setIsRunning(true);
    setResults([]); // Clear previous results

    let createdRideId = "";

    // TEST 1: Create a Ride (POST /api/rides)
    try {
      const res = await fetch("/api/rides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pickup_location: "Unit Test Pickup",
          dropoff_location: "Unit Test Dropoff",
        }),
      });
      const data = await res.json();
      
      if (data.success && data.ride?.id) {
        createdRideId = data.ride.id;
        addResult("1. API Route: Create Ride (POST)", "PASS", data.ride);
      } else {
        addResult("1. API Route: Create Ride (POST)", "FAIL", data.error || "Unknown error");
      }
    } catch (error: any) {
      addResult("1. API Route: Create Ride (POST)", "FAIL", error.message);
    }

    // TEST 2: Fetch Rider's Rides (GET /api/rides)
    try {
      const res = await fetch("/api/rides");
      const data = await res.json();
      
      if (data.success && Array.isArray(data.rides)) {
        addResult("2. API Route: Fetch Rider Data (GET)", "PASS", `Found ${data.rides.length} rides.`);
      } else {
        addResult("2. API Route: Fetch Rider Data (GET)", "FAIL", data.error || "Failed to fetch");
      }
    } catch (error: any) {
      addResult("2. API Route: Fetch Rider Data (GET)", "FAIL", error.message);
    }

    // TEST 3: Fetch Driver's Available Rides (GET /api/rides?role=driver)
    try {
      const res = await fetch("/api/rides?role=driver");
      const data = await res.json();
      
      if (data.success && Array.isArray(data.rides)) {
        addResult("3. API Route: Fetch Driver Data (GET)", "PASS", `Found ${data.rides.length} available requests.`);
      } else {
        addResult("3. API Route: Fetch Driver Data (GET)", "FAIL", data.error || "Failed to fetch");
      }
    } catch (error: any) {
      addResult("3. API Route: Fetch Driver Data (GET)", "FAIL", error.message);
    }

    // TEST 4: Update Ride Status (PUT /api/rides)
    if (createdRideId) {
      try {
        const res = await fetch("/api/rides", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rideId: createdRideId, status: "completed" }),
        });
        const data = await res.json();
        
        if (data.success && data.ride?.status === "completed") {
          addResult("4. API Route: Update Ride Status (PUT)", "PASS", "Ride successfully marked as completed.");
        } else {
          addResult("4. API Route: Update Ride Status (PUT)", "FAIL", data.error || "Failed to update");
        }
      } catch (error: any) {
        addResult("4. API Route: Update Ride Status (PUT)", "FAIL", error.message);
      }
    } else {
      addResult("4. API Route: Update Ride Status (PUT)", "FAIL", "Skipped because Test 1 failed to create a ride.");
    }

    setIsRunning(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-200">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">Day 7: API Unit Testing Suite</h1>
          <Link href="/" className="text-sm font-medium text-blue-600 hover:underline">
            Back to Home
          </Link>
        </div>

        <p className="text-gray-600 mb-6">
          This suite will automatically test your database connection, user authentication sync, and all four API routes we built in Week 1.
        </p>

        <button 
          onClick={runAllTests}
          disabled={isRunning}
          className="w-full bg-slate-900 text-white py-3 rounded-lg font-bold hover:bg-slate-800 transition disabled:bg-slate-400 mb-8"
        >
          {isRunning ? "Running Tests..." : "Run All API Tests"}
        </button>

        <div className="space-y-4">
          {results.map((result, index) => (
            <div 
              key={index} 
              className={`p-4 border rounded-lg ${result.status === "PASS" ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}
            >
              <div className="flex justify-between items-center mb-2">
                <span className="font-bold text-gray-800">{result.testName}</span>
                <span className={`text-xs font-extrabold px-3 py-1 rounded tracking-wider ${result.status === "PASS" ? "bg-green-600 text-white" : "bg-red-600 text-white"}`}>
                  {result.status}
                </span>
              </div>
              <pre className="text-xs text-gray-600 bg-white p-2 rounded border overflow-x-auto mt-2">
                {JSON.stringify(result.details, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}