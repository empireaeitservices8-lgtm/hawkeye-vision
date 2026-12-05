import type { Metadata } from "next";
import ProductsContent from "@/components/ProductsContent";

export const metadata: Metadata = {
  title: "CCTV Cameras & Surveillance Equipment | Wholesale Kochi",
  description:
    "Explore genuine CCTV cameras, DVR, NVR, surveillance hard disks, biometric attendance systems and switches from Hikvision, CP Plus, Dahua, TP-Link, and eSSL. Best wholesale prices in Kochi, Kerala.",
  alternates: {
    canonical: "https://www.hawkeyevision1.in/products",
  },
  openGraph: {
    title: "CCTV Cameras & Surveillance Equipment | Hawkeye Vision",
    description:
      "Wholesale security cameras, DVR, NVR, biometric systems, and accessories in Kochi, Kerala. Genuine products with warranty.",
    url: "https://www.hawkeyevision1.in/products",
    siteName: "Hawkeye Vision",
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Hawkeye Vision Products",
      },
    ],
  },
};

export default function ProductsPage() {
  return <ProductsContent />;
}
