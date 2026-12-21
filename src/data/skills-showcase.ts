import type { ComponentType } from "react";
import {
  Server,
  Database,
  Network,
  Wrench,
  Code2,
  Gamepad2,
  Leaf,
  Moon,
  Heart,
  Monitor,
  MonitorCog,
  Share2,
  RefreshCw,
  Cable,
  Globe,
  Wifi,
  Boxes,
} from "lucide-react";

export type SkillShowcaseItem = {
  id: string;
  name: string;
  logo?: string;
  icon: ComponentType<{ className?: string }>;
};

export type SkillShowcaseCategory = {
  id: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  items: SkillShowcaseItem[];
};

export const SKILL_CATEGORIES: SkillShowcaseCategory[] = [
  {
    id: "backend",
    label: "Backend",
    icon: Server,
    items: [
      { id: "go", name: "Go", logo: "golang-logo.svg", icon: Code2 },
      { id: "django", name: "Django", logo: "django-logo.svg", icon: Code2 },
      { id: "drf", name: "Django REST Framework", logo: "drf-logo.svg", icon: Code2 },
      { id: "nestjs", name: "NestJS", logo: "nestjs-logo.svg", icon: Code2 },
      { id: "spring-boot", name: "Spring Boot", icon: Leaf },
      { id: "php", name: "PHP", logo: "php-logo.svg", icon: Code2 },
    ],
  },
  {
    id: "databases",
    label: "Databases",
    icon: Database,
    items: [
      { id: "postgresql", name: "PostgreSQL", logo: "postgres-logo.svg", icon: Database },
      { id: "mysql", name: "MySQL", logo: "mysql-logo.svg", icon: Database },
      { id: "sqlite", name: "SQLite", logo: "sqlite-logo.svg", icon: Database },
    ],
  },
  {
    id: "systems-networking",
    label: "Systems & Networking",
    icon: Network,
    items: [
      { id: "linux", name: "Linux", logo: "linux-logo.svg", icon: Code2 },
      { id: "tcp", name: "TCP", icon: Cable },
      { id: "http", name: "HTTP", icon: Globe },
      { id: "distributed-systems", name: "Distributed Systems", icon: Share2 },
      { id: "concurrency", name: "Concurrency", icon: RefreshCw },
      { id: "networking", name: "Networking", icon: Wifi },
    ],
  },
  {
    id: "tools-infrastructure",
    label: "Tools & Infrastructure",
    icon: Wrench,
    items: [
      { id: "docker", name: "Docker", logo: "docker-logo.svg", icon: Code2 },
      { id: "docker-compose", name: "Docker Compose", icon: Boxes },
      { id: "nginx", name: "Nginx", logo: "nginx-logo.svg", icon: Code2 },
      { id: "git", name: "Git", logo: "git-logo.svg", icon: Code2 },
      { id: "nats", name: "NATS", logo: "nats-logo.png", icon: Code2 },
      { id: "redis", name: "Redis", logo: "redis-logo.svg", icon: Code2 },
    ],
  },
  {
    id: "frontend",
    label: "Frontend",
    icon: Code2,
    items: [
      { id: "react", name: "React", logo: "reactjs-logo.svg", icon: Code2 },
      { id: "nextjs", name: "Next.js", logo: "nextjs-logo.svg", icon: Code2 },
      { id: "typescript", name: "TypeScript", logo: "typescript-logo.svg", icon: Code2 },
      { id: "tailwind-css", name: "Tailwind CSS", logo: "tailwindcss-logo.svg", icon: Code2 },
    ],
  },
  {
    id: "game-low-level",
    label: "Game Development & Low-Level Programming",
    icon: Gamepad2,
    items: [
      { id: "c", name: "C", logo: "c-logo.svg", icon: Code2 },
      { id: "lua", name: "Lua", icon: Moon },
      { id: "love2d", name: "Love2D", icon: Heart },
      { id: "sdl2", name: "SDL2", icon: Monitor },
      { id: "sdl3", name: "SDL3", icon: MonitorCog },
    ],
  },
];
