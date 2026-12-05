import type { Metadata } from "next";
import AboutContent from "@/components/AboutContent";

export const metadata: Metadata = {
  title: "About Us | Leading CCTV Distributor in Kochi",
  description:
    "Hawkeye Vision is a premier CCTV wholesale distributor and security hardware partner in Kochi, Kerala. Delivering genuine equipment from Hikvision, CP Plus, Dahua, and more.",
  alternates: {
    canonical: "https://www.hawkeyevision1.in/about",
  },
  openGraph: {
    title: "About Us | Hawkeye Vision Kochi",
    description:
      "Premier CCTV wholesale distributor in Kochi, supplying genuine security hardware with expert technical support.",
    url: "https://www.hawkeyevision1.in/about",
    siteName: "Hawkeye Vision",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "About Hawkeye Vision",
      },
    ],
  },
};

export default function AboutPage() {
  return <AboutContent />;
}
