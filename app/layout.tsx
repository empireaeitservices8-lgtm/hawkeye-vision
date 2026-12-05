import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL = "https://www.hawkeyevision1.in";
const SITE_NAME = "Hawkeye Vision";
const DESCRIPTION =
  "Hawkeye Vision is a CCTV wholesale distributor in Kochi, supplying Hikvision, CP Plus, TP-Link, Dahua, Panasonic, Toshiba, Western Digital, D-Link, Hi Focus and eSSL. Cameras, DVR, NVR, hard disks, biometric attendance, access control and service.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Hawkeye Vision",
    template: "%s | Hawkeye Vision",
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "CCTV wholesale Kochi",
    "CCTV distributor Ernakulam",
    "Hikvision distributor Kerala",
    "CP Plus dealer Kochi",
    "DVR NVR wholesale",
    "surveillance hard disk",
    "biometric attendance",
    "security cameras Kochi",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Hawkeye Vision | CCTV Wholesale Distributor in Kochi",
    description: DESCRIPTION,
    images: [
      {
        url: "/logo.png",
        width: 1200,
        height: 630,
        alt: "Hawkeye Vision CCTV Wholesale Distributor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hawkeye Vision | CCTV Wholesale Distributor in Kochi",
    description: DESCRIPTION,
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#081F4D",
};

const LOCAL_BUSINESS_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "Hawkeye Vision",
  alternateName: "Hawkeye Vision CCTV Wholesale Distributor",
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  image: `${SITE_URL}/logo.png`,
  description: DESCRIPTION,
  telephone: "+918891457889",
  email: "hawkeyevisioncok@gmail.com",
  priceRange: "₹₹",
  address: {
    "@type": "PostalAddress",
    streetAddress: "DD Trade Centre, MG Road, Jos Junction",
    addressLocality: "Ernakulam",
    addressRegion: "Kerala",
    postalCode: "682016",
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: 9.9674,
    longitude: 76.2848,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ],
      opens: "09:30",
      closes: "19:00",
    },
  ],
  sameAs: ["https://wa.me/918891457889"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(LOCAL_BUSINESS_JSON_LD),
          }}
        />
      </head>
      <body className={`${inter.className} antialiased`}>
        <AuthProvider>
          <Header />
          <main>{children}</main>
          <WhatsAppButton />
          <Footer />
          <Toaster
            position="top-right"
            richColors
            closeButton
            duration={3500}
            toastOptions={{
              style: {
                borderRadius: "1rem",
                fontSize: "0.875rem",
                padding: "1rem",
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
