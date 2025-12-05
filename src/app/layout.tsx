import type { Metadata } from "next";
import "./globals.css";
import LoadingSpinner from "./components/LoadingSpinner";
import Navigation from "./components/Navigation";

export const metadata: Metadata = {
  title: "Pitchtalks - Word Games",
  description: "Play fun word games with friends! Letter games and rhyming challenges.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <LoadingSpinner />
        <Navigation />
        {children}
      </body>
    </html>
  );
}

