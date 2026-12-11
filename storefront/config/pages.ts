export const pagesConfig = {
  stores: {
    eyebrow: "RETAIL",
    title: "Cimarro Studios",
    subtitle: "Visit our flagship studios and stores across 8 Indian cities.",
    searchPlaceholder: "Search by city, area, or pincode...",
    useLocationLabel: "Use my location",
    locationDeniedError:
      "Location access was denied. Use the city filter or search bar instead.",
    locationUnsupportedError:
      "Geolocation is not supported in this browser.",
    allCitiesLabel: "All Cities",
    listTabLabel: "List",
    mapTabLabel: "Map",
    openBadge: "Open Now",
    closedBadge: "Closed",
    directionsLabel: "Get Directions",
    flagshipBadge: "Flagship",
    emptyTitle: "No stores found",
    emptyDescription: "Try clearing your city filter or search query.",
  },
  about: {
    eyebrow: "OUR STORY",
    title: "About Cimarro",
    lead: "Modern menswear engineered for Indian weather, movement, and quiet confidence.",
    sections: [
      {
        heading: "Fabric First",
        body: "We partner directly with mills in Gujarat, Tamil Nadu, and Europe to weave breathable Giza cotton, 240 GSM combed jersey, and 100% European flax linen.",
      },
      {
        heading: "Architectural Tailoring",
        body: "Every silhouette is pattern-tested on Indian builds for clean shoulder lines, comfortable drape, and effortless day-to-night versatility.",
      },
    ],
  },
  contact: {
    eyebrow: "SUPPORT",
    title: "Contact Us",
    lead: "Questions about sizing, orders, or studio appointments? Reach our care team.",
    nameLabel: "Full Name",
    emailLabel: "Email Address",
    messageLabel: "Message",
    submitLabel: "Send Message",
    successToast: "Message received. Our team will reply within 24 hours.",
  },
  faq: {
    eyebrow: "HELP CENTER",
    title: "Frequently Asked Questions",
    searchPlaceholder: "Search questions (e.g. shipping, returns, linen)...",
    emptyTitle: "No matching questions",
    emptyDescription: "Try a different keyword or reach out via our Contact page.",
    items: [
      {
        id: "faq-1",
        title: "How long does delivery take?",
        content:
          "Orders are dispatched within 24 hours from our Mumbai & Bengaluru fulfillment hubs and delivered in 2–5 business days across India.",
      },
      {
        id: "faq-2",
        title: "What is your return and exchange policy?",
        content:
          "We offer hassle-free 7-day returns and complimentary size exchanges on all unworn items with original tags intact.",
      },
      {
        id: "faq-3",
        title: "Is Cash on Delivery (COD) available?",
        content:
          "Yes, COD is available across most Indian pincodes for a nominal ₹49 handling fee.",
      },
      {
        id: "faq-4",
        title: "How should I care for 100% European Linen shirts?",
        content:
          "Machine wash cold on a gentle cycle with mild detergent, line dry in shade, and steam or warm-iron while slightly damp.",
      },
    ],
  },
  shipping: {
    eyebrow: "POLICY",
    title: "Shipping Policy",
    lead: "Fast, trackable delivery across 19,000+ Indian pincodes.",
    sections: [
      {
        heading: "Shipping Rates",
        body: "Free express delivery on all orders of ₹999 or more. Orders below ₹999 carry a standard ₹99 shipping fee.",
      },
      {
        heading: "Dispatch & Tracking",
        body: "Orders placed before 2:00 PM IST ship the same business day. Tracking links are sent via SMS and available in your Orders page.",
      },
    ],
  },
  returns: {
    eyebrow: "POLICY",
    title: "Returns & Exchanges",
    lead: "7-day easy returns and complimentary size exchanges.",
    sections: [
      {
        heading: "Eligibility",
        body: "Items must be unworn, unwashed, and returned with original tags and packaging within 7 days of delivery.",
      },
      {
        heading: "Refund Timelines",
        body: "Prepaid refunds are credited to the original payment method within 3–5 business days after quality check. COD refunds are processed via UPI/bank transfer.",
      },
    ],
  },
  privacy: {
    eyebrow: "LEGAL",
    title: "Privacy Policy",
    lead: "How Cimarro Retail Pvt. Ltd. collects, uses, and protects your information.",
    sections: [
      {
        heading: "Data We Collect",
        body: "We collect only the contact, delivery address, and order details required to fulfill your purchases and improve your storefront experience.",
      },
      {
        heading: "Cookies & Local Storage",
        body: "Essential cookies and browser storage keep your shopping bag, wishlist, and session active.",
      },
    ],
  },
  terms: {
    eyebrow: "LEGAL",
    title: "Terms of Use",
    lead: "Terms governing your use of the Cimarro storefront and purchases.",
    sections: [
      {
        heading: "Pricing & Taxes",
        body: "All prices are listed in Indian Rupees (INR) and are inclusive of applicable GST.",
      },
      {
        heading: "Orders & Cancellation",
        body: "Orders may be cancelled anytime prior to dispatch from your Orders detail page.",
      },
    ],
  },
  sizeGuide: {
    eyebrow: "FIT",
    title: "Size Guide",
    lead: "Find your ideal Cimarro fit using chest, shoulder, and waist measurements in inches.",
  },
  notFound: {
    eyebrow: "404",
    title: "Page Not Found",
    description:
      "The page you are looking for may have moved or no longer exists.",
    homeLabel: "Back to Home",
    shopLabel: "Shop All",
  },
  errorPage: {
    eyebrow: "ERROR",
    title: "Something went wrong",
    description:
      "An unexpected error occurred. You can retry or return to the homepage.",
    retryLabel: "Try Again",
    homeLabel: "Go Home",
  },
  cookieBanner: {
    storageKey: "cimarro-cookie-consent",
    message:
      "We use essential cookies to keep your bag, wishlist, and checkout smooth.",
    privacyLabel: "Privacy Policy",
    acceptLabel: "Accept",
  },
} as const;
