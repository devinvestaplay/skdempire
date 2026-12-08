export type HeroPanelPosition = "left" | "right" | "center";

export interface HeroProject {
  id: string;
  indexLabel: string;
  eyebrow: string;
  name: string;
  location: string;
  description: string;
  status: string;
  slug: string;
  position: HeroPanelPosition;
}

export const HERO_PROJECTS: HeroProject[] = [
  {
    id: "hero-project-01",
    indexLabel: "01 / 03",
    eyebrow: "Delivered Project",
    name: "The Aurelia Residences",
    location: "Sindhu Bhavan Road, Ahmedabad",
    description:
      "A low-density architectural enclave defined by natural stone facades, double-height arrival courts, and landscaped terraces.",
    status: "Delivered",
    slug: "project-one",
    position: "left",
  },
  {
    id: "hero-project-02",
    indexLabel: "02 / 03",
    eyebrow: "Delivered Project",
    name: "SKD Veranda Heights",
    location: "Ambli-Bopal, Ahmedabad",
    description:
      "Boutique multi-storey residences articulated with deep shaded verandas and warm travertine detailing.",
    status: "Delivered",
    slug: "project-two",
    position: "center",
  },
  {
    id: "hero-project-03",
    indexLabel: "03 / 03",
    eyebrow: "Delivered Project",
    name: "Empire Courtyard Villas",
    location: "Shilaj, Ahmedabad",
    description:
      "A tranquil gated community of courtyard villas crafted for multigenerational architectural living.",
    status: "Delivered",
    slug: "project-three",
    position: "right",
  },
];
