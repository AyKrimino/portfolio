/**
 * Immersive station order. Ids match the normal-mode section ids so deep links
 * keep working; labels are the same words as the normal-mode nav.
 */
export const STATIONS = [
  { id: "hero-section", label: "Home" },
  { id: "about-section", label: "About" },
  { id: "experience-section", label: "Experience" },
  { id: "education-section", label: "Education" },
  { id: "projects-section", label: "Projects" },
  { id: "skills-section", label: "Skills" },
  { id: "resume-section", label: "Resume" },
  { id: "contact-section", label: "Contact" },
] as const;

export const STATION_COUNT = STATIONS.length;
