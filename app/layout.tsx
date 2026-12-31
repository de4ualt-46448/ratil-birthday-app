import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "For Ratil — A Birthday Surprise", description: "A little corner of the internet for big wishes, sweet memories, and letters worth keeping." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
