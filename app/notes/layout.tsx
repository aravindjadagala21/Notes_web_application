import Navbar from "@/components/navbar";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Authentication | Note App",
  description: "Secure access to your notes",
};

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
        <div className="w-full h-full">
          <Navbar/>
          {children}
        </div>
  );
}