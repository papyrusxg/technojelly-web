import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TechnoJelly, tools and games",
  description:
    "TechnoJelly is a small studio making useful software tools and video games, with a little give.",
  appleWebApp: {
    title: "TechnoJelly",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
