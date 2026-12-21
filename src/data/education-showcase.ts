import type { ComponentType } from "react";
import {
  Shield,
  Network,
  Lock,
  ShieldCheck,
  ShieldAlert,
  Layers,
  Code2,
  GraduationCap,
  Share2,
  Boxes,
  Globe,
  Terminal,
} from "lucide-react";

export type EducationTopic = {
  name: string;
  logo?: string;
  icon: ComponentType<{ className?: string }>;
};

export type EducationShowcaseItem = {
  id: string;
  degree: string;
  fieldOfStudy: string;
  institution: string;
  location: string;
  period: string;
  status: "completed" | "in-progress";
  description: string;
  topics: EducationTopic[];
};

export const EDUCATION_SHOWCASE: EducationShowcaseItem[] = [
  {
    id: "isi-masters-ssii",
    degree: "Professional Master's Degree",
    fieldOfStudy: "Information Systems and Infrastructure Security",
    institution: "Higher Institute of Computer Science (ISI), Ariana",
    location: "Ariana, Tunisia",
    period: "Sep 2026 – Jun 2028",
    status: "in-progress",
    description:
      "A professional Master's program focused on securing information systems, networks, and infrastructure. It develops a deeper understanding of cybersecurity, secure system design, network and infrastructure security, and risk management for real-world IT environments.",
    topics: [
      { name: "Cybersecurity", icon: Shield },
      { name: "Network Security", icon: Network },
      { name: "Information Security", icon: Lock },
      { name: "Systems Security", icon: ShieldCheck },
      { name: "Risk Management", icon: ShieldAlert },
      { name: "Security Architecture", icon: Layers },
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
      "A broad, hands-on foundation in computer science, covering computer architecture, operating systems, algorithms and data structures, databases, computer networks, full-stack development, and introductory artificial intelligence and machine learning. This academic background developed my understanding of software from low-level systems concepts to modern application development.",
    topics: [
      { name: "Computer Science", icon: GraduationCap },
      { name: "Go", logo: "golang-logo.svg", icon: Code2 },
      { name: "Linux", logo: "linux-logo.svg", icon: Terminal },
      { name: "Distributed Systems", icon: Share2 },
      { name: "Microservices", icon: Boxes },
      { name: "REST APIs", icon: Globe },
      { name: "PostgreSQL", logo: "postgres-logo.svg", icon: Code2 },
    ],
  },
];
