import type { Metadata } from "next";
import SingleProductClient from "@/components/SingleProductClient";
import { API_BASE_URL, getImageUrl, Product } from "@/lib/api";

const SITE_URL = "https://www.hawkeyevision1.in";

async function fetchProductData(id: string): Promise<Product | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/product/${id}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProductData(id);

  if (!product) {
    return {
      title: "Product Details | Hawkeye Vision",
      description:
        "Explore CCTV cameras, DVR, NVR, biometric access control and security equipment from Hawkeye Vision, Kochi.",
    };
  }

  const title = `${product.name} (${product.model}) - ${product.brand}`;
  const description =
    product.description?.slice(0, 155) ||
    `Buy ${product.name} ${product.brand} ${product.category} in Kochi at wholesale price. Model: ${product.model}. Contact Hawkeye Vision.`;
  const productImageUrl = getImageUrl(product.image);

  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/products/${product.id}`,
    },
    openGraph: {
      title: `${title} | Hawkeye Vision`,
      description,
      url: `${SITE_URL}/products/${product.id}`,
      siteName: "Hawkeye Vision",
      type: "website",
      images: [
        {
          url: productImageUrl,
          alt: `${product.brand} ${product.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${title} | Hawkeye Vision`,
      description,
      images: [productImageUrl],
    },
  };
}

export default async function SingleProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await fetchProductData(id);

  // Schema.org Product JSON-LD
  const productSchema = product
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        image: getImageUrl(product.image),
        description: product.description,
        sku: product.model,
        mpn: product.model,
        brand: {
          "@type": "Brand",
          name: product.brand,
        },
        category: product.category,
        offers: {
          "@type": "Offer",
          url: `${SITE_URL}/products/${product.id}`,
          priceCurrency: "INR",
          price: product.price,
          priceValidUntil: "2030-12-31",
          itemCondition: "https://schema.org/NewCondition",
          availability: "https://schema.org/InStock",
          seller: {
            "@type": "Organization",
            name: "Hawkeye Vision",
          },
        },
        ...(product.avgRating && Number(product.avgRating) > 0
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: product.avgRating,
                reviewCount: product.reviewCount || 1,
              },
            }
          : {}),
      }
    : null;

  return (
    <>
      {productSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(productSchema),
          }}
        />
      )}
      <SingleProductClient id={id} initialProduct={product} />
    </>
  );
}
