import type { Metadata } from "next";
import GalleryBook from "@/components/GalleryBook";

export const metadata: Metadata = {
  title: "Installation Gallery | Hawkeye Vision",
  description:
    "Explore our surveillance installations, CCTV projects, and security hardware setups across Kochi and Kerala.",
  alternates: {
    canonical: "https://www.hawkeyevision1.in/gallery",
  },
  openGraph: {
    title: "Installation Gallery | Hawkeye Vision",
    description:
      "Explore our surveillance installations, CCTV projects, and security hardware setups across Kochi and Kerala.",
    url: "https://www.hawkeyevision1.in/gallery",
    siteName: "Hawkeye Vision",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Hawkeye Vision Gallery",
      },
    ],
  },
};

export default function GalleryPage() {
  return <GalleryBook />;
}
