export function generateOrganizationSchema() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rawdeodrive.com';
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'RAWdeoDRIVE™',
    url: siteUrl,
    logo: `${siteUrl}/assets/images/gold-logo.png`,
    description: 'Creative health culture, caffeine-free Cophee elixirs, and avant-garde botanical luxury.',
    address: {
      '@type': 'PostalAddress',
      addressCountry: 'US',
    },
    sameAs: [
      'https://instagram.com/rawdeodrive',
      'https://twitter.com/rawdeodrive',
    ],
  };
}

export function generateProductSchema(product: {
  name: string;
  sku: string;
  description: string;
  price: number;
  images: string[];
  slug: string;
  inStock?: boolean;
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rawdeodrive.com';
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: product.images.map((img) => (img.startsWith('http') ? img : `${siteUrl}${img}`)),
    description: product.description,
    sku: product.sku,
    brand: {
      '@type': 'Brand',
      name: 'RAWdeoDRIVE™',
    },
    offers: {
      '@type': 'Offer',
      url: `${siteUrl}/products/${product.slug}`,
      priceCurrency: 'USD',
      price: product.price.toFixed(2),
      availability: product.inStock !== false ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'Organization',
        name: 'RAWdeoDRIVE™',
      },
    },
  };
}

export function generateBreadcrumbSchema(items: { name: string; url: string }[]) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://rawdeodrive.com';
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url.startsWith('http') ? item.url : `${siteUrl}${item.url}`,
    })),
  };
}
