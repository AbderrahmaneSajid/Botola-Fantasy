import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Botola Fantasy",
  description: "Fantasy football for Morocco's Botola Pro league.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
