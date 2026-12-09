import type { Metadata } from "next";
import { ViewportNotice } from "@/components/ViewportNotice";
import { ADOBE_FONTS_PROJECT_ID } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Crossing Atlas",
  description: "Wildlife crossings mapped in OpenStreetMap, and the stories behind famous ones.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full">
      <head>
        {ADOBE_FONTS_PROJECT_ID ? (
          <>
            <link rel="preconnect" href="https://use.typekit.net" crossOrigin="" />
            <link rel="stylesheet" href={`https://use.typekit.net/${ADOBE_FONTS_PROJECT_ID}.css`} />
          </>
        ) : null}
      </head>
      <body className="min-h-full">
        <ViewportNotice />
        {children}
      </body>
    </html>
  );
}
