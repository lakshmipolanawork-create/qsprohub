/**
 * EDIT YOUR BUSINESS DETAILS HERE.
 * Only add facts you have confirmed. Leave a value as null to show a neutral
 * placeholder on the website. Courses and services come from the database.
 */
export const business = {
  name: "QS PRO HUB",
  tagline: "Engineering training and consultancy",
  headline: "Quantity surveying training",
  /** Second part of the headline. */
  headlineAccent: "for civil engineers",
  description:
    "Recorded training for graduates, site engineers and working professionals, with BOQ, claims and contractual letter support for engineering projects.",
  /** Replace public/brand/logo.webp to change the logo. */
  logo: "/brand/logo.webp" as string | null,
  /** Large photo on the homepage, login page and dashboard. Replace the file to change it. */
  banner: "/brand/banner.webp",
  audience: [
    "Civil engineering graduates",
    "Site engineers moving to office roles",
    "Aspiring billing, planning and quantity surveyors",
    "Working professionals",
  ],
  founders: [
    {
      name: "J.D. Srinu" as string | null,
      title: "Senior Quantity Surveyor",
      years: "About 15 years",
      experience: "in highways and infrastructure",
      /** Replace the file in public/brand to change a photo. */
      photo: "/brand/founder-srinu.webp" as string | null,
    },
    {
      name: "M. Siddharamareddy" as string | null,
      title: "Retired Senior SE",
      years: "30+ years",
      experience: "of experience",
      photo: "/brand/founder-siddharamareddy.webp" as string | null,
    },
  ],
};
