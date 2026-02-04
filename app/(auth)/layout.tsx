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
        <div className="bg-gray-50 py-8 px-10 shadow-sm border border-gray-100 rounded-2xl">
          {children}
        </div>
  );
}