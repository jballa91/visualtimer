import "./globals.css";
import type {ReactNode} from "react";

export const metadata = {
  title: "Visual Timer",
  description: "Cross-platform visual timer",
};

export default function RootLayout({children}: {children: ReactNode}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
