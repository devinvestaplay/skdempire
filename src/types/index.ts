export type ProjectStatus =
  | "Delivered"
  | "Ongoing"
  | "Open for Enquiry"
  | "Launched — SKD Top Pick"
  | "Upcoming Project";

export type ProjectCategory =
  | "Residential"
  | "Commercial"
  | "Mixed-Use"
  | "Township"
  | "Plotted Development";

export interface ProjectGalleryItem {
  src: string;
  alt: string;
}

export type SectorInfoIcon =
  | "ruler"
  | "rupee"
  | "plane"
  | "route"
  | "zap"
  | "building2";

export interface ProjectSectorInfoCard {
  label: string;
  value: string;
  icon: SectorInfoIcon;
}

export interface ProjectSectorHighlight {
  text: string;
  note?: string;
}

export interface ProjectSectorDetails {
  eyebrow: string;
  heading: string;
  description: string;
  infoCards: ProjectSectorInfoCard[];
  keyHighlightsHeading: string;
  keyHighlights: ProjectSectorHighlight[];
  verificationNote?: string;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  location: string;
  category: ProjectCategory;
  status: ProjectStatus;
  description: string;
  overview: string;
  coverImage: string;
  gallery: ProjectGalleryItem[];
  completionYear?: string;
  highlights: string[];
  sectorDetails?: ProjectSectorDetails;
  featured: boolean;
  flagship: boolean;
  isHeroAlias?: boolean;
  hasDetailPage?: boolean;
  aspectRatio?: "portrait" | "landscape" | "square" | "wide";
}

export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  photo: string;
  biography: string;
  experience?: string;
  foundedSince?: string;
  founderQuote?: string;
}

export interface Testimonial {
  id: string;
  customerName: string;
  customerPhoto: string;
  projectName: string;
  testimonial: string;
  designation?: string;
}

export interface NavItem {
  label: string;
  href: string;
  sectionId?: string;
}
