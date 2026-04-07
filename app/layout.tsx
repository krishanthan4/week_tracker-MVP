import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import Sidebar from "@/components/Navbar";
import BottomNav from "@/components/BottomNav";
import { AuthProvider } from "@/contexts/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Week Tracker",
  description: "Track your week the right way",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#191919] text-[#e6e6e6]">
        <AuthProvider>
          <div className="flex flex-col h-screen overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-y-auto relative w-full">
              {children}
            </main>
            <BottomNav />
          </div>
        </AuthProvider>
        <Toaster theme="dark" richColors={true}
          duration={500}
          toastOptions={{
            style: {
              fontSize: '12px',
              width: '250px',
              height: '50px',
            },
          }}
        />
      </body>
    </html>
  );
}
