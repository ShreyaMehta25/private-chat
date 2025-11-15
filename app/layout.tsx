import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "../context/AuthContext";
import Navbar from "../components/Navbar";
export const metadata: Metadata = {
  title: "Private Chat App",
  description: "Anonymous group chat using Firebase + Next.js",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Navbar />
          <div className="page-wrapper">{children}</div>
        </AuthProvider>
      </body>
    </html>
  );
}
