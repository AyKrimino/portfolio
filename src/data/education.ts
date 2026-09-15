import type { EducationItem } from "@/types/education";

export const EDUCATION: EducationItem[] = [
  {
    id: "isi-masters-ssii",
    degree: "Professional Master's Degree",
    fieldOfStudy: "Information Systems and Infrastructure Security",
    institution: "Higher Institute of Computer Science (ISI), Ariana",
    location: "Ariana, Tunisia",
    period: "Sep 2026 – Jun 2028",
    status: "in-progress",
    description:
      "Focused on securing IT systems, networks, and embedded systems. Builds on my backend engineering background with a security-first lens — network and infrastructure security, secure system design, and risk management for real-world ICT environments.",
    skills: [
      "Cybersecurity",
      "Network Security",
      "Information Security",
      "Systems Security",
      "Risk Management",
      "Security Architecture",
    ],
  },
  {
    id: "isi-bachelors",
    degree: "Bachelor's Degree",
    fieldOfStudy: "Computer Science",
    institution: "Higher Institute of Computer Science (ISI), Ariana",
    location: "Ariana, Tunisia",
    period: "Sep 2023 – Jun 2026",
    status: "completed",
    description:
      "A broad, hands-on foundation across the core of computer science — computer architecture, operating systems, algorithms and data structures, databases, computer networks, full-stack web development, and an introduction to artificial intelligence and machine learning. That mix of low-level systems knowledge and modern software engineering practice — combined with real production experience at Asteroidea during my final year — shaped how I approach backend engineering today: understanding not just how to build a system, but how it actually runs underneath.",
    relatedProjectSlug: "posify",
    skills: [
      "Go",
      "Linux",
      "Distributed Systems",
      "Microservices",
      "REST APIs",
      "PostgreSQL",
    ],
  },
];
