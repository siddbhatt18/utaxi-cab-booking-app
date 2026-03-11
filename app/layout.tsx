import { ClerkProvider, ClerkLoaded, ClerkLoading } from '@clerk/nextjs'
import { Toaster } from 'react-hot-toast'
import './globals.css'

export const metadata = {
  title: 'uTaxi',
  description: 'Premium ride-hailing experience.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="bg-gray-50 text-gray-900 font-sans selection:bg-black selection:text-white">
          
          <ClerkLoading>
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
              <div className="w-8 h-8 border-4 border-gray-200 border-t-black rounded-full animate-spin mb-4"></div>
              <p className="text-xs font-semibold text-gray-500 tracking-widest uppercase">Authenticating</p>
            </div>
          </ClerkLoading>

          <ClerkLoaded>
            {children}
          </ClerkLoaded>

          <Toaster 
            position="bottom-center" 
            toastOptions={{
              duration: 3000,
              style: { 
                borderRadius: '8px', 
                background: '#111', 
                color: '#fff',
                fontSize: '14px',
                fontWeight: '500',
                border: '1px solid #333'
              },
            }} 
          />
        </body>
      </html>
    </ClerkProvider>
  )
}