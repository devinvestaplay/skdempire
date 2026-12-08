import { Project } from "@/types";

export const PROJECTS: Project[] = [
  {
    id: "proj-flagship-aurelia",
    slug: "the-aurelia-residences",
    name: "The Aurelia Residences",
    location: "Sindhu Bhavan Road, Ahmedabad",
    category: "Residential",
    status: "Delivered",
    description:
      "Placeholder overview: A low-density architectural enclave defined by natural stone facades, double-height arrival courts, and serene landscaped terraces.",
    overview:
      "Placeholder narrative: Conceived as an enduring architectural landmark, The Aurelia Residences pairs restrained material honesty with generous spatial proportions. Every residence is oriented for natural daylight, cross-ventilation, and quiet privacy above the city.",
    coverImage: "/images/projects/flagship-aurelia.svg",
    gallery: [
      {
        src: "/images/projects/flagship-aurelia.svg",
        alt: "The Aurelia Residences architectural exterior facade",
      },
      {
        src: "/images/projects/delivered-veranda.svg",
        alt: "The Aurelia Residences landscaped courtyard and stone colonnade",
      },
      {
        src: "/images/projects/delivered-courtyard.svg",
        alt: "The Aurelia Residences interior arrival lounge",
      },
    ],
    completionYear: "Sample Year: 2023",
    highlights: [
      "Placeholder highlight: Natural limestone and warm architectural concrete palette",
      "Placeholder highlight: Low-density masterplan with landscaped central courtyard",
      "Placeholder highlight: Private elevator foyers and expansive cantilevered terraces",
      "Placeholder highlight: Dedicated wellness pavilion and residents' reading lounge",
    ],
    featured: true,
    flagship: true,
    aspectRatio: "wide",
  },
  {
    id: "proj-dholera-vision",
    slug: "skd-dholera-smart-enclave",
    name: "SKD Dholera Horizon",
    location: "Dholera Special Investment Region, Gujarat",
    category: "Township",
    status: "Ongoing",
    description:
      "Placeholder overview: A forward-looking masterplanned development positioned within India's emerging greenfield smart city corridor.",
    overview:
      "Placeholder narrative: SKD Dholera Horizon represents our long-term commitment to disciplined urban planning and infrastructure-ready growth. Designed around wide tree-lined avenues, subterranean utilities, and sustainable community greens, the development is structured for generational value.",
    coverImage: "/images/projects/dholera-sir-scale-map.webp",
    gallery: [
      {
        src: "/images/projects/dholera_image4.jpg",
        alt: "SKD Dholera Horizon masterplan aerial perspective",
      },
      {
        src: "/images/projects/delivered-horizon.svg",
        alt: "SKD Dholera Horizon boulevard and landscape concept",
      },
    ],
    highlights: [
      "Placeholder highlight: Strategically positioned in the Dholera SIR growth corridor",
      "Placeholder highlight: Masterplanned internal avenues and landscaped green belts",
      "Placeholder highlight: Infrastructure-first layout designed for long-term resilience",
      "Placeholder highlight: Transparent milestone-led development approach",
    ],
    featured: true,
    flagship: false,
    aspectRatio: "landscape",
  },
  {
    id: "proj-delivered-1",
    slug: "skd-veranda-heights",
    name: "SKD Veranda Heights",
    location: "Ambli-Bopal, Ahmedabad",
    category: "Residential",
    status: "Delivered",
    description:
      "Placeholder description: Boutique multi-storey residences articulated with deep shaded verandas and warm travertine detailing.",
    overview:
      "Placeholder narrative: Designed around the timeless Indian veranda, this delivered residential address balances climate-responsive shading with refined contemporary interiors.",
    coverImage: "/images/projects/delivered-veranda.svg",
    gallery: [
      {
        src: "/images/projects/delivered-veranda.svg",
        alt: "SKD Veranda Heights facade with deep shaded terraces",
      },
      {
        src: "/images/projects/flagship-aurelia.svg",
        alt: "SKD Veranda Heights evening elevation",
      },
    ],
    completionYear: "Sample Year: 2022",
    highlights: [
      "Placeholder highlight: Deep climate-responsive verandas",
      "Placeholder highlight: Landscaped podium gardens",
      "Placeholder highlight: Thoughtful three-side open floor plans",
    ],
    featured: false,
    flagship: false,
    aspectRatio: "portrait",
  },
  {
    id: "proj-delivered-2",
    slug: "empire-courtyard-villas",
    name: "Empire Courtyard Villas",
    location: "Shilaj, Ahmedabad",
    category: "Residential",
    status: "Delivered",
    description:
      "Placeholder description: A tranquil gated community of courtyard villas crafted for multigenerational living.",
    overview:
      "Placeholder narrative: Empire Courtyard Villas brings together private internal gardens, water courts, and natural timber accents in a quiet residential setting.",
    coverImage: "/images/projects/delivered-courtyard.svg",
    gallery: [
      {
        src: "/images/projects/delivered-courtyard.svg",
        alt: "Empire Courtyard Villas central garden court",
      },
    ],
    completionYear: "Sample Year: 2021",
    highlights: [
      "Placeholder highlight: Private landscaped courtyard in every villa",
      "Placeholder highlight: Pedestrian-friendly internal pathways",
      "Placeholder highlight: Architectural clubhouse and community lawn",
    ],
    featured: false,
    flagship: false,
    aspectRatio: "landscape",
  },
  {
    id: "proj-delivered-3",
    slug: "skd-monolith-square",
    name: "SKD Monolith Square",
    location: "SG Highway, Ahmedabad",
    category: "Commercial",
    status: "Delivered",
    description:
      "Placeholder description: A sculpted commercial headquarters offering column-free floor plates and an understated stone lobby.",
    overview:
      "Placeholder narrative: Built for discerning enterprises, SKD Monolith Square combines high-efficiency workspace planning with a calm, gallery-like arrival experience.",
    coverImage: "/images/projects/delivered-monolith.svg",
    gallery: [
      {
        src: "/images/projects/delivered-monolith.svg",
        alt: "SKD Monolith Square commercial tower exterior",
      },
    ],
    completionYear: "Sample Year: 2020",
    highlights: [
      "Placeholder highlight: Double-height stone-clad corporate atrium",
      "Placeholder highlight: High-efficiency glazed facade",
      "Placeholder highlight: Dedicated executive drop-off plaza",
    ],
    featured: false,
    flagship: false,
    aspectRatio: "landscape",
  },
  {
    id: "proj-delivered-4",
    slug: "skd-horizon-greens",
    name: "SKD Horizon Greens",
    location: "Sanand-Nalsarovar Corridor, Gujarat",
    category: "Plotted Development",
    status: "Delivered",
    description:
      "Placeholder description: A serene weekend villa and plotted enclave surrounded by mature native trees and open skies.",
    overview:
      "Placeholder narrative: Conceived as a restorative retreat from urban pace, SKD Horizon Greens preserves natural contours while delivering reliable community infrastructure.",
    coverImage: "/images/projects/delivered-horizon.svg",
    gallery: [
      {
        src: "/images/projects/delivered-horizon.svg",
        alt: "SKD Horizon Greens tree-lined avenue",
      },
    ],
    completionYear: "Sample Year: 2019",
    highlights: [
      "Placeholder highlight: Native plantation and shaded walking trails",
      "Placeholder highlight: Gated perimeter and paved internal roads",
      "Placeholder highlight: Community pavilion overlooking central greens",
    ],
    featured: false,
    flagship: false,
    aspectRatio: "portrait",
  },
  {
    id: "proj-hero-1",
    slug: "project-one",
    name: "The Aurelia Residences",
    location: "Sindhu Bhavan Road, Ahmedabad",
    category: "Residential",
    status: "Delivered",
    description:
      "A low-density architectural enclave defined by natural stone facades, double-height arrival courts, and landscaped terraces.",
    overview:
      "Placeholder narrative: Conceived as an enduring architectural landmark, The Aurelia Residences pairs restrained material honesty with generous spatial proportions.",
    coverImage: "/images/projects/flagship-aurelia.svg",
    gallery: [
      {
        src: "/images/projects/flagship-aurelia.svg",
        alt: "The Aurelia Residences architectural view",
      },
    ],
    highlights: [
      "Placeholder highlight: Architectural limestone facade",
      "Placeholder highlight: Landscaped central arrival court",
    ],
    featured: false,
    flagship: false,
    isHeroAlias: true,
  },
  {
    id: "proj-hero-2",
    slug: "project-two",
    name: "SKD Veranda Heights",
    location: "Ambli-Bopal, Ahmedabad",
    category: "Residential",
    status: "Delivered",
    description:
      "Boutique multi-storey residences articulated with deep shaded verandas and warm travertine detailing.",
    overview:
      "Placeholder narrative: Designed around the timeless Indian veranda, this delivered residential address balances climate-responsive shading with refined contemporary interiors.",
    coverImage: "/images/projects/delivered-veranda.svg",
    gallery: [
      {
        src: "/images/projects/delivered-veranda.svg",
        alt: "SKD Veranda Heights architectural view",
      },
    ],
    highlights: [
      "Placeholder highlight: Climate-responsive shaded verandas",
      "Placeholder highlight: Warm travertine stone detailing",
    ],
    featured: false,
    flagship: false,
    isHeroAlias: true,
  },
  {
    id: "proj-hero-3",
    slug: "project-three",
    name: "Empire Courtyard Villas",
    location: "Shilaj, Ahmedabad",
    category: "Residential",
    status: "Delivered",
    description:
      "A tranquil gated community of courtyard villas crafted for multigenerational architectural living.",
    overview:
      "Placeholder narrative: Empire Courtyard Villas brings together private internal gardens, water courts, and natural timber accents in a quiet residential setting.",
    coverImage: "/images/projects/delivered-courtyard.svg",
    gallery: [
      {
        src: "/images/projects/delivered-courtyard.svg",
        alt: "Empire Courtyard Villas architectural view",
      },
    ],
    highlights: [
      "Placeholder highlight: Private internal garden courts",
      "Placeholder highlight: Pedestrian-friendly community avenues",
    ],
    featured: false,
    flagship: false,
    isHeroAlias: true,
  },
];

export const FLAGSHIP_PROJECT = PROJECTS.find((p) => p.flagship) ?? PROJECTS[0];

export const FLAGSHIP_RESIDENCES: Project[] = [
  {
    id: "skd-anandvan",
    slug: "skd-anandvan",
    name: "SKD Anandvan",
    location: "Anandpur, Dholera, Gujarat",
    category: "Plotted Development",
    status: "Open for Enquiry",
    description:
      "SKD Empire presents a premium residential plotted township spanning 21.16 acres, with 150, 200 and 250 sq. yd. plots near the Dholera expressway.",
    overview:
      "SKD Anandvan is planned as a gated residential plotted township in Anandpur, Dholera. The development features a 60 ft entry road, 40 ft avenues and amenities including a clubhouse, swimming pool, gymnasium, temple, children's play area, central park, yoga and meditation areas, and 24/7 security.",
    coverImage: "/images/projects/dholera-smart-enclave-hero.webp",
    gallery: [
      {
        src: "/images/projects/dholera-smart-enclave-hero.webp",
        alt: "SKD Anandvan premium residential plotted township in Anandpur, Dholera",
      },
      {
        src: "/images/projects/dholera-activation-masterplan.webp",
        alt: "Dholera plotted township concept and road layout",
      },
    ],
    completionYear: "21.16 acres",
    highlights: [
      "Premium residential plotted township",
      "150, 200 and 250 sq. yd. plot options",
      "Located 0.9 km from the expressway",
      "60 ft entry road and 40 ft avenues",
      "Clubhouse, swimming pool and gymnasium",
      "Temple, children's play area and central park",
      "Yoga and meditation spaces",
      "Gated entrance with 24/7 security",
    ],
    featured: true,
    flagship: true,
    hasDetailPage: true,
    aspectRatio: "wide",
  },
  {
    id: "yeida-authority-residential-plots",
    slug: "yeida-authority-residential-plots",
    name: "YEIDA Authority Residential Plots",
    location: "Yamuna Expressway, YEIDA",
    category: "Plotted Development",
    status: "Launched — SKD Top Pick",
    description:
      "Authority-approved residential and industrial plots near Noida International Airport, Film City and major regional hubs.",
    overview:
      "SKD Propworld offers authority-approved residential and industrial plots along the Yamuna Expressway in YEIDA. The location provides access to Noida International Airport, Film City and major regional hubs.",
    coverImage: "/images/projects/YEIDA_image1.jpg",
    gallery: [
      {
        src: "/images/projects/YEIDA_image1.jpg",
        alt: "YEIDA authority residential plots near Yamuna Expressway",
      },
      {
        src: "/images/projects/YEIDA_image2.jpg",
        alt: "Yamuna Expressway regional development and plotted community",
      },
    ],
    completionYear: "Starting ₹1.9 crore*",
    highlights: [
      "Authority Approved",
      "Property type: Plot",
      "Registration type: Unregistered",
      "Near Noida International Airport",
      "Near Film City and major regional hubs",
      "Yamuna Expressway location",
    ],
    featured: true,
    flagship: true,
    hasDetailPage: true,
    aspectRatio: "landscape",
  },
  {
    id: "noida-commercial-tower-design",
    slug: "noida-commercial-tower-design-proposal",
    name: "Noida Commercial Tower — Design Proposal",
    location: "Noida, Uttar Pradesh",
    category: "Commercial",
    status: "Upcoming Project",
    description:
      "A commercial tower design proposal featuring a high-stature glazed façade, timber-soffit crown canopy and illuminated jali core.",
    overview:
      "This upcoming commercial design proposal for Noida is architected by Chhabra Architects. The concept includes high-stature framed glazing, a cantilevered timber-soffit crown canopy, illuminated jali core, central atrium and premium glass façade, with 30 m and 18 m road frontages.",
    coverImage: "/images/projects/delivered-monolith.jpg",
    gallery: [
      {
        src: "/images/projects/delivered-monolith.jpg",
        alt: "Noida commercial tower design proposal with framed glazing and modern façade",
      },
    ],
    completionYear: "Proposal dated 4 Nov 2026",
    highlights: [
      "Scope: Façade Design",
      "Architect: Chhabra Architects",
      "Proposal Date: 4 November 2026",
      "High-stature framed glazing",
      "Cantilevered timber-soffit crown canopy",
      "Illuminated jali core",
      "30 m / 18 m road frontage",
      "Central atrium",
      "Premium glass façade",
    ],
    featured: true,
    flagship: true,
    hasDetailPage: true,
    aspectRatio: "landscape",
  },
];

export const DHOLERA_PROJECT =
  PROJECTS.find((p) => p.slug === "skd-dholera-smart-enclave") ?? PROJECTS[1];

export const DELIVERED_GRID_PROJECTS = PROJECTS.filter(
  (p) => p.status === "Delivered" && !p.flagship && !p.isHeroAlias
);

export const DELIVERED_PORTFOLIO_PROJECTS: Project[] = [
  {
    id: "yeida-sector-18-residential-plots",
    slug: "yeida-sector-18-residential-plots",
    name: "YEIDA Sector 18 Residential Plots",
    location: "Sector 18, YEIDA, Uttar Pradesh",
    category: "Residential",
    status: "Delivered",
    description:
      "Residential plots near Jewar Airport, with clear-title and modern-infrastructure features described by SKD Propworld.",
    overview:
      "Residential plots near Jewar Airport, with clear-title and modern-infrastructure features described by SKD Propworld.",
    coverImage: "/images/projects/YEIDA_image1.jpg",
    gallery: [
      {
        src: "/images/projects/YEIDA_image1.jpg",
        alt: "YEIDA Sector 18 Residential Plots",
      },
    ],
    highlights: [
      "Located in Sector 18, YEIDA, Uttar Pradesh near Jewar Airport",
      "Clear-title residential plots",
      "Modern-infrastructure features",
    ],
    sectorDetails: {
      eyebrow: "YEIDA · SECTOR 18",
      heading: "About YEIDA Sector 18",
      description:
        "YEIDA Sector 18 is one of the sought-after residential zones in the Yamuna Expressway region. Located strategically near the upcoming Noida International Airport (Jewar Airport), this sector offers excellent connectivity and modern infrastructure.",
      infoCards: [
        {
          label: "Plot Sizes",
          value: "60 to 300 sq.m",
          icon: "ruler",
        },
        {
          label: "Price Range",
          value: "₹75 Lakh to ₹2.50 Cr",
          icon: "rupee",
        },
        {
          label: "Distance from Airport",
          value: "15 to 18 km",
          icon: "plane",
        },
        {
          label: "Connectivity",
          value: "Direct access to Yamuna Expressway",
          icon: "route",
        },
        {
          label: "Infrastructure",
          value: "Power, Water, Sewage System",
          icon: "zap",
        },
        {
          label: "Nearby Facilities",
          value: "Schools, Hospitals, Shopping Centers",
          icon: "building2",
        },
      ],
      keyHighlightsHeading: "Key Highlights",
      keyHighlights: [
        { text: "YEIDA Approved & Registered Plots" },
        { text: "Clear Land Titles with No Legal Issues" },
        { text: "Wide Roads (60–100 m)" },
        { text: "Green Belts & Parks" },
        {
          text: "High ROI Potential (15–20% annually)",
          note: "Unverified promotional projection — not a guaranteed return.",
        },
      ],
      verificationNote:
        "Note: Approval, legal-title, and return projection claims require documentary verification before public release.",
    },
    featured: false,
    flagship: false,
    aspectRatio: "landscape",
  },
  {
    id: "yeida-sector-20-residential-plots",
    slug: "yeida-sector-20-residential-plots",
    name: "YEIDA Sector 20 Residential Plots",
    location: "Sector 20, YEIDA, Uttar Pradesh",
    category: "Residential",
    status: "Delivered",
    description:
      "YEIDA-approved residential plots positioned as affordable property opportunities with long-term development potential.",
    overview:
      "YEIDA-approved residential plots positioned as affordable property opportunities with long-term development potential.",
    coverImage: "/images/projects/YEIDA_image2.jpg",
    gallery: [
      {
        src: "/images/projects/YEIDA_image2.jpg",
        alt: "YEIDA Sector 20 Residential Plots",
      },
    ],
    highlights: [
      "YEIDA-approved residential plots in Sector 20, Uttar Pradesh",
      "Positioned as affordable property opportunities",
      "Long-term development potential",
    ],
    sectorDetails: {
      eyebrow: "YEIDA · SECTOR 20",
      heading: "About YEIDA Sector 20",
      description:
        "YEIDA Sector 20 offers affordable residential plots with excellent investment potential. This sector is ideal for first-time buyers and long-term investors looking for steady appreciation.",
      infoCards: [
        {
          label: "Plot Sizes",
          value: "300 sq.m to 4000 sq.m",
          icon: "ruler",
        },
        {
          label: "Price Range",
          value: "₹60,000 per sq.m to ₹80,000 per sq.m",
          icon: "rupee",
        },
        {
          label: "Distance from Airport",
          value: "12 to 15 km",
          icon: "plane",
        },
        {
          label: "Connectivity",
          value: "Well-connected to Yamuna Expressway",
          icon: "route",
        },
        {
          label: "Infrastructure",
          value: "Developing Infrastructure",
          icon: "zap",
        },
        {
          label: "Nearby Facilities",
          value: "Upcoming Schools & Markets, Filmcity",
          icon: "building2",
        },
      ],
      keyHighlightsHeading: "Key Highlights",
      keyHighlights: [
        { text: "Most Affordable YEIDA Sector" },
        { text: "High Growth Potential" },
        { text: "Ideal for Long-term Investment" },
        { text: "Peaceful Residential Environment" },
        { text: "Easy Payment Plans Available" },
        {
          text: "Expected ROI: 18–25% annually",
          note: "Unverified promotional projection — not a guaranteed return.",
        },
      ],
      verificationNote:
        "Note: Affordability, payment-plan, and return projection claims require verification before public release.",
    },
    featured: false,
    flagship: false,
    aspectRatio: "landscape",
  },
  {
    id: "yeida-sector-22d-residential-apartments",
    slug: "yeida-sector-22d-residential-apartments",
    name: "YEIDA Sector 22D Residential Apartments",
    location: "Sector 22D, YEIDA, Uttar Pradesh",
    category: "Residential",
    status: "Delivered",
    description:
      "Mid-rise residential apartments with connectivity to the Yamuna Expressway.",
    overview:
      "Mid-rise residential apartments with connectivity to the Yamuna Expressway.",
    coverImage: "/images/projects/YEIDA_image3.jpg",
    gallery: [
      {
        src: "/images/projects/YEIDA_image3.jpg",
        alt: "YEIDA Sector 22D Residential Apartments",
      },
    ],
    highlights: [
      "Mid-rise residential apartments in Sector 22D, YEIDA",
      "Connectivity to the Yamuna Expressway",
    ],
    sectorDetails: {
      eyebrow: "YEIDA · SECTOR 22D",
      heading: "About YEIDA Sector 22D",
      description:
        "YEIDA Sector 22D is planned for modern apartment living with mid-rise buildings. Perfect for those looking for ready-to-move options with modern amenities.",
      infoCards: [
        {
          label: "Plot Sizes",
          value: "120 sq.m to 162 sq.m",
          icon: "ruler",
        },
        {
          label: "Price Range",
          value: "₹1.10 Cr to ₹1.60 Cr",
          icon: "rupee",
        },
        {
          label: "Distance from Airport",
          value: "15 km",
          icon: "plane",
        },
        {
          label: "Connectivity",
          value: "Direct Yamuna Expressway Access",
          icon: "route",
        },
        {
          label: "Infrastructure",
          value: "Modern Amenities",
          icon: "zap",
        },
        {
          label: "Nearby Facilities",
          value: "Schools, Malls, Hospitals, Formula Racing",
          icon: "building2",
        },
      ],
      keyHighlightsHeading: "Key Highlights",
      keyHighlights: [
        { text: "Modern Apartment Complex" },
        { text: "Clubhouse & Swimming Pool" },
        { text: "Kids Play Area & Parks" },
        { text: "Gym & Sports Facilities" },
        { text: "Ready-to-Move Options Available" },
      ],
      verificationNote:
        "Note: Ready-to-move availability, listed amenities, pricing, and airport distance should be verified for the specific SKD Empire development before publishing.",
    },
    featured: false,
    flagship: false,
    aspectRatio: "portrait",
  },
  {
    id: "yeida-sector-16-residential-plots",
    slug: "yeida-sector-16-residential-plots",
    name: "YEIDA Sector 16 Residential Plots",
    location: "Sector 16, YEIDA, Uttar Pradesh",
    category: "Residential",
    status: "Delivered",
    description:
      "Residential plots near emerging business developments and the Yamuna Expressway corridor.",
    overview:
      "Residential plots near emerging business developments and the Yamuna Expressway corridor.",
    coverImage: "/images/projects/YEIDA_image4.jpg",
    gallery: [
      {
        src: "/images/projects/YEIDA_image4.jpg",
        alt: "YEIDA Sector 16 Residential Plots",
      },
    ],
    highlights: [
      "Residential plots in Sector 16, YEIDA, Uttar Pradesh",
      "Near emerging business developments",
      "Close to the Yamuna Expressway corridor",
    ],
    sectorDetails: {
      eyebrow: "YEIDA · SECTOR 16",
      heading: "About YEIDA Sector 16",
      description:
        "YEIDA Sector 16 is designated for residential purposes. Good for investors who can wait long-term and are banking on big appreciation.",
      infoCards: [
        {
          label: "Plot Sizes",
          value: "120 sq.m to 300 sq.m",
          icon: "ruler",
        },
        {
          label: "Price Range",
          value: "₹1.10 Cr to ₹1.60 Cr",
          icon: "rupee",
        },
        {
          label: "Distance from Airport",
          value: "18 km",
          icon: "plane",
        },
        {
          label: "Connectivity",
          value: "Prime location on Expressway",
          icon: "route",
        },
        {
          label: "Infrastructure",
          value: "Commercial Grade Facilities",
          icon: "zap",
        },
        {
          label: "Nearby Facilities",
          value: "Business Hubs & Hotels",
          icon: "building2",
        },
      ],
      keyHighlightsHeading: "Key Highlights",
      keyHighlights: [
        { text: "Prime Residential Location" },
        { text: "High Footfall Area" },
        { text: "Near to Institutional Sector" },
        { text: "Wide Road Frontage" },
        { text: "Excellent Visibility" },
        {
          text: "High Rental Yield Potential",
          note: "Potential outcome only — not a guaranteed financial return.",
        },
      ],
      verificationNote:
        "Note: Pricing, connectivity, facilities, and potential return claims should be verified before public release.",
    },
    featured: false,
    flagship: false,
    aspectRatio: "landscape",
  },
  {
    id: "yeida-sector-17-residential-plots",
    slug: "yeida-sector-17-residential-plots",
    name: "YEIDA Sector 17 Residential Plots",
    location: "Sector 17, YEIDA, Uttar Pradesh",
    category: "Residential",
    status: "Delivered",
    description:
      "Residential property development in the YEIDA region, with access to surrounding business and infrastructure corridors.",
    overview:
      "Residential property development in the YEIDA region, with access to surrounding business and infrastructure corridors.",
    coverImage: "/images/projects/YEIDA_image5.jpg",
    gallery: [
      {
        src: "/images/projects/YEIDA_image5.jpg",
        alt: "YEIDA Sector 17 Residential Plots",
      },
    ],
    highlights: [
      "Residential property development in Sector 17, YEIDA",
      "Access to surrounding business and infrastructure corridors",
    ],
    sectorDetails: {
      eyebrow: "YEIDA · SECTOR 17",
      heading: "About YEIDA Sector 17",
      description:
        "Located along Yamuna Expressway, which is a major corridor. The land is acquired by the authority for development.",
      infoCards: [
        {
          label: "Plot Sizes",
          value: "120 sq.m to 300 sq.m",
          icon: "ruler",
        },
        {
          label: "Price Range",
          value: "₹1.10 Cr – ₹1.60 Cr",
          icon: "rupee",
        },
        {
          label: "Distance from Airport",
          value: "15–18 km",
          icon: "plane",
        },
        {
          label: "Connectivity",
          value: "Good Road Network",
          icon: "route",
        },
        {
          label: "Infrastructure",
          value: "Industrial Grade Power Supply",
          icon: "zap",
        },
        {
          label: "Nearby Facilities",
          value: "Logistics Parks & Warehouses",
          icon: "building2",
        },
      ],
      keyHighlightsHeading: "Key Highlights",
      keyHighlights: [
        {
          text: "Proximity to Jewar (Noida) International Airport could boost future value.",
          note: "Speculative outlook only — not a guaranteed financial return.",
        },
        { text: "Residential Plots Available" },
        { text: "Good for Warehouse & Logistics" },
        { text: "Growing Residential Hub" },
        { text: "Dual Investment Opportunity" },
        { text: "Long Term Investment" },
      ],
      verificationNote:
        "Note: Property prices, land acquisition status, infrastructure, connectivity, and future appreciation references should be verified before public release.",
    },
    featured: false,
    flagship: false,
    aspectRatio: "landscape",
  },
  {
    id: "yeida-sector-25-semi-residential-plots",
    slug: "yeida-sector-25-semi-residential-plots",
    name: "YEIDA Sector 25 Semi-Residential Plots",
    location: "Sector 25, YEIDA, Uttar Pradesh",
    category: "Plotted Development",
    status: "Delivered",
    description:
      "Semi-residential and mixed-use plotted development opportunities near the Yamuna Expressway.",
    overview:
      "Semi-residential and mixed-use plotted development opportunities near the Yamuna Expressway.",
    coverImage: "/images/projects/YEIDA_image6.jpg",
    gallery: [
      {
        src: "/images/projects/YEIDA_image6.jpg",
        alt: "YEIDA Sector 25 Semi-Residential Plots",
      },
    ],
    highlights: [
      "Semi-residential and mixed-use plotted development opportunities",
      "Located in Sector 25, YEIDA near the Yamuna Expressway",
    ],
    sectorDetails: {
      eyebrow: "YEIDA · SECTOR 25",
      heading: "About YEIDA Sector 25",
      description:
        "YEIDA Sector 25 offers unique semi-residential plots that combine the benefits of both residential and commercial properties. This sector is ideal for investors looking for flexible development options with high appreciation potential. Explore 7% Kisan Kota Plots in YEIDA, strategically located near the Yamuna Expressway and the upcoming Jewar Airport. These farmer-quota plots offer both residential and commercial usability, making them one of the most promising investment opportunities in India's fastest-growing region.",
      infoCards: [
        {
          label: "Plot Sizes",
          value: "60 sq.m to 1000 sq.m",
          icon: "ruler",
        },
        {
          label: "Price Range",
          value: "₹50 Lakh to ₹7 Cr",
          icon: "rupee",
        },
        {
          label: "Distance from Airport",
          value: "12 to 16 km",
          icon: "plane",
        },
        {
          label: "Connectivity",
          value: "Direct Yamuna Expressway Access",
          icon: "route",
        },
        {
          label: "Infrastructure",
          value: "Mixed-Use Development Ready",
          icon: "zap",
        },
        {
          label: "Nearby Facilities",
          value:
            "Commercial Hubs, Schools, Hospitals, Buddha International Circuit",
          icon: "building2",
        },
      ],
      keyHighlightsHeading: "Key Highlights",
      keyHighlights: [
        { text: "Semi-Residential Zoning – Flexible Usage" },
        { text: "Ideal for Home + Office/Shop Combination" },
        {
          text: "High Rental Yield Potential",
          note: "Potential outcome only — not a guaranteed financial return.",
        },
        { text: "YEIDA Approved with Clear Titles" },
        { text: "Growing Commercial Activity" },
        {
          text: "Expected ROI: 20–30% annually",
          note: "Unverified projection — not a guaranteed return.",
        },
        { text: "Perfect for Small Businesses & Startups" },
      ],
      verificationNote:
        "Note: Plot prices, availability, airport distance, 7% Kisan Kota Plots terminology and eligibility/transfer restrictions, mixed-use zoning, YEIDA approval, clear-title claims, and ROI/rental-yield projections require verification before public release.",
    },
    featured: false,
    flagship: false,
    aspectRatio: "portrait",
  },
];

export const ALL_PROJECT_ROUTES: Project[] = [
  ...PROJECTS,
  ...DELIVERED_PORTFOLIO_PROJECTS,
  ...FLAGSHIP_RESIDENCES,
];

export function getProjectBySlug(slug: string): Project | undefined {
  return ALL_PROJECT_ROUTES.find((project) => project.slug === slug);
}

export function getRelatedProjects(currentSlug: string, limit = 3): Project[] {
  const isDeliveredPortfolio = DELIVERED_PORTFOLIO_PROJECTS.some(
    (project) => project.slug === currentSlug
  );
  const pool = isDeliveredPortfolio ? DELIVERED_PORTFOLIO_PROJECTS : PROJECTS;
  return pool
    .filter((project) => project.slug !== currentSlug && !project.isHeroAlias)
    .slice(0, limit);
}
