export const HERO_SLIDES = [
  {
    id: "detox",
    headline: ["Natural", "Oral Detox"],
    cta: "Shop Now",
    href: "#formulas-showcase",
    image: "/images/home/hero-laung-shakti.jpg",
    productSlug: "laung-shakti",
  },
  {
    id: "fresh-breath",
    headline: ["Fresh", "Herbal Breath"],
    cta: "Explore Formula",
    href: "#formulas-showcase",
    image: "/images/home/product-fresh-breath.jpg",
    productSlug: "fresh-breath",
  },
  {
    id: "gum-care",
    headline: ["Stronger", "Healthy Gums"],
    cta: "Discover Care",
    href: "#formulas-showcase",
    image: "/images/home/product-masuda-care.jpg",
    productSlug: "masuda-care",
  },
];

export const BENEFIT_TILES = [
  { id: "detox", label: "Detox", productSlug: "laung-shakti", categoryQuery: "Oral Care" },
  { id: "fresh-breath", label: "Fresh Breath", productSlug: "fresh-breath", categoryQuery: "Fresh Breath" },
  { id: "gum-care", label: "Gum Care", productSlug: "masuda-care", categoryQuery: "Gum Care" },
  { id: "stain-removal", label: "Stain Removal", productSlug: "laung-shakti", categoryQuery: "Stain Removal" },
];

export const AYURVEDIC_FORMULAS = [
  {
    id: "laung-shakti",
    slug: "laung-shakti",
    title: "Laung Shakti",
    subtitle: "Oral Detox Powder",
    description:
      "A powerful Ayurvedic blend of clove and herbs for natural oral detox and fresh breath.",
    price: 399,
    oldPrice: 499,
    image: "/images/home/product-laung-square.jpg",
    categoryTag: "Oral Care",
    keywords: ["detox", "oral detox", "clove", "laung", "stain removal"],
    details: {
      description: {
        title: "Description",
        subtitle: "Key benefits & what it does",
        body: "Formulated using cold-ground clove buds (Laung), neem bark, and rock salt to gently pull impurities, soothe sensitive gums, and lift daily tea or coffee stains without harsh abrasives.",
      },
      ingredients: {
        title: "Ingredients",
        subtitle: "Natural herbs & Ayurvedic actives",
        body: "Syzygium aromaticum (Clove), Azadirachta indica (Neem), Terminalia chebula (Haritaki), Saindhava Lavana (Rock Salt), Peppermint Oil, and Camphor.",
      },
      howToUse: {
        title: "How to Use",
        subtitle: "Recommended method & dosage",
        body: "Take 1/2 teaspoon of Laung Shakti on a moist soft toothbrush or clean fingertip. Massage gently across teeth and gums for 2 minutes, then rinse thoroughly with lukewarm water twice daily.",
      },
      shipping: {
        title: "Shipping & Returns",
        subtitle: "Delivery, replacement & refund policy",
        body: "Free Pan-India delivery & Cash on Delivery available. Dispatched within 24–48 hours with 7-day easy replacement for any transit damage.",
      },
    },
  },
  {
    id: "fresh-breath",
    slug: "fresh-breath",
    title: "Fresh Breath",
    subtitle: "Mouth Freshener Powder",
    description:
      "Cooling mint, cardamom, and fennel Ayurvedic formulation crafted for all-day crisp breath and oral balance.",
    price: 379,
    oldPrice: 479,
    image: "/images/home/product-fresh-breath.jpg",
    categoryTag: "Fresh Breath",
    keywords: ["detox", "fresh breath", "mint", "mouth freshener", "cooling"],
    details: {
      description: {
        title: "Description",
        subtitle: "Key benefits & what it does",
        body: "Targets odor-causing bacteria naturally with cooling botanicals while preserving healthy oral flora—leaving lasting herbal freshness without synthetic menthol burn.",
      },
      ingredients: {
        title: "Ingredients",
        subtitle: "Natural herbs & Ayurvedic actives",
        body: "Mentha spicata (Spearmint), Elettaria cardamomum (Green Cardamom), Foeniculum vulgare (Saunf), Clove oil, and Mulethi.",
      },
      howToUse: {
        title: "How to Use",
        subtitle: "Recommended method & dosage",
        body: "Brush gently morning and night with a pea-sized scoop on a wet brush, focusing along the tongue and gumline before rinsing.",
      },
      shipping: {
        title: "Shipping & Returns",
        subtitle: "Delivery, replacement & refund policy",
        body: "Free shipping & COD across India. Delivered in sealed apothecary glass bottles within 3–5 business days.",
      },
    },
  },
  {
    id: "masuda-care",
    slug: "masuda-care",
    title: "Masuda Care",
    subtitle: "Herbal Gum Powder",
    description:
      "Restorative turmeric, babool bark, and triphala tooth powder designed to strengthen gums and calm sensitivity.",
    price: 429,
    oldPrice: 549,
    image: "/images/home/product-masuda-care.jpg",
    categoryTag: "Gum Care",
    keywords: ["detox", "gum care", "masuda", "turmeric", "sensitivity"],
    details: {
      description: {
        title: "Description",
        subtitle: "Key benefits & what it does",
        body: "Calms tender, bleeding gums and fortifies tooth roots using astringent Ayurvedic barks and anti-inflammatory wild turmeric.",
      },
      ingredients: {
        title: "Ingredients",
        subtitle: "Natural herbs & Ayurvedic actives",
        body: "Vachellia nilotica (Babool Bark), Curcuma longa (Wild Turmeric), Triphala, Bakul Chhal, and Sendha Namak.",
      },
      howToUse: {
        title: "How to Use",
        subtitle: "Recommended method & dosage",
        body: "Massage softly onto gums with your index finger for 1–2 minutes after brushing, let sit briefly, and rinse with water.",
      },
      shipping: {
        title: "Shipping & Returns",
        subtitle: "Delivery, replacement & refund policy",
        body: "AYUSH-certified formulation shipped free nationwide with Cash on Delivery support.",
      },
    },
  },
];

export const CUSTOMER_VIDEO_REVIEWS = [
  {
    id: "rev-1",
    handle: "@the_ayurveda_guy",
    duration: "0:34",
    image: "/images/home/review-1.jpg",
    reviewerName: "Arjun Verma",
    location: "Jaipur, Rajasthan",
    productTitle: "Laung Shakti",
    quote:
      "Switched to Doctor Noon Laung Shakti 3 weeks ago—morning breath is completely clean and my coffee stains faded noticeably without sensitivity.",
  },
  {
    id: "rev-2",
    handle: "@smita_wellness",
    duration: "0:28",
    image: "/images/home/review-2.jpg",
    reviewerName: "Smita Deshmukh",
    location: "Pune, Maharashtra",
    productTitle: "Fresh Breath",
    quote:
      "Pure herbal taste, zero chemical foam, and my gums feel firmer than ever. It genuinely feels like a calming morning ritual.",
  },
  {
    id: "rev-3",
    handle: "@ayurved_life",
    duration: "0:31",
    image: "/images/home/review-3.jpg",
    reviewerName: "Dr. Rajeshwar Rao",
    location: "Hyderabad, Telangana",
    productTitle: "Masuda Care",
    quote:
      "Authentic Ayurvedic bark and clove ratios. Gentle enough for daily gum massage and effective for keeping teeth naturally bright.",
  },
];
