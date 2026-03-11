import { SignInButton, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import Link from "next/link";

export default async function Home() {
  const { userId } = await auth();

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 p-6 selection:bg-black selection:text-white">
      <div className="max-w-md w-full text-center bg-white p-10 rounded-2xl border border-gray-200 shadow-sm">
        <h1 className="text-3xl font-extrabold mb-3 text-gray-900 tracking-tight">
          uTaxi
        </h1>
        <p className="mb-8 text-sm text-gray-500 font-medium">
          Premium ride-hailing experience.
        </p>
        
        {!userId ? (
          <SignInButton mode="modal">
            <button className="w-full bg-black text-white py-3.5 rounded-lg font-semibold text-sm hover:bg-gray-800 transition-colors">
              Sign In to Continue
            </button>
          </SignInButton>
        ) : (
          <div className="space-y-4">
            <Link 
              href="/dashboard" 
              className="block w-full bg-black text-white py-3.5 rounded-lg font-semibold text-sm hover:bg-gray-800 transition-colors"
            >
              Rider Dashboard
            </Link>

            <Link 
              href="/driver" 
              className="block w-full bg-white text-gray-900 border border-gray-300 py-3.5 rounded-lg font-semibold text-sm hover:bg-gray-50 transition-colors"
            >
              Driver Dashboard
            </Link>

            <div className="flex items-center justify-between border border-gray-200 p-4 rounded-lg bg-gray-50 mt-6">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Account Profile</span>
              <UserButton />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}