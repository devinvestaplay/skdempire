import { NavItem } from "@/types";

export const NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/#hero", sectionId: "hero" },
  { label: "Projects", href: "/#projects", sectionId: "projects" },
  { label: "Dholera", href: "/projects/skd-dholera-smart-enclave" },
  { label: "Team", href: "/#team", sectionId: "team" },
  { label: "Upcoming", href: "/upcoming-projects" },
  { label: "Contact", href: "/#footer", sectionId: "footer" },
];

export const FOOTER_QUICK_LINKS: NavItem[] = [
  { label: "Home", href: "/#hero" },
  { label: "Flagship Residence", href: "/#flagship" },
  { label: "Dholera Vision", href: "/#dholera" },
  { label: "Delivered Portfolio", href: "/#projects" },
  { label: "Leadership", href: "/#team" },
  { label: "Client Stories", href: "/#testimonials" },
];

export const SITE_CONTACT = {
  companyName: "SKD Empire",
  tagline: "Creating remarkable spaces and meaningful developments for generations to come.",
  address: "Placeholder Corporate Address, Ahmedabad, Gujarat, India",
  email: "enquiries@skdempire.example",
  phone: "+91 00000 00000",
  socials: [
    { label: "Instagram", href: "#" },
    { label: "LinkedIn", href: "#" },
    { label: "YouTube", href: "#" },
  ],
};
