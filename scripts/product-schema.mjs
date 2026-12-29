// Only the shop's existing "available" state permits an offer. Announcements
// have no inventory status, preorder date or transaction in structured data.
export function productSchema(product, seo) {
  const { name, manufacturer, specifications, availability } = product;
  const url = seo.canonical;
  const absolute = path => new URL(path, url).href;
  const organization = {
    "@type": "Organization", "@id": absolute("#organization"),
    name: manufacturer, url,
  };
  const manual = absolute("/weltgeist-manual.html");
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": absolute("#" + product.id),
    name, url,
    category: product.category,
    description: seo.description,
    image: [product.image, ...Object.values(product.photos)].map(absolute),
    brand: { "@type": "Brand", "@id": absolute("#brand"), name: manufacturer },
    manufacturer: organization,
    weight: { "@type": "QuantitativeValue", value: specifications.weight.grams, unitCode: "GRM", unitText: "g" },
    // The specification doesn't assign axes to the three measurements.
    additionalProperty: Object.values(specifications)
      .filter(spec => spec.label && spec !== specifications.weight)
      .map(({ label, value }) => ({ "@type": "PropertyValue", name: label, value })),
    subjectOf: {
      "@type": "TechArticle", "@id": manual + "#manual", url: manual,
      headline: name + " Manual", inLanguage: "en", publisher: { "@id": organization["@id"] },
    },
    ...(availability.available === true && {
      offers: {
        "@type": "Offer", "@id": absolute("#weltgeist-offer"),
        url: absolute("#pedal"), priceCurrency: product.currency, price: product.price,
        availability: "https://schema.org/InStock",
      },
    }),
  };
}
