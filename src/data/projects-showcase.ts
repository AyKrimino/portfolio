export type ShowcaseProject = {
  title: string;
  shortTitle: string;
  slug: string;
  description: string;
  techStack: string[];
  github: string;
  liveDemo?: string;
  date?: string;
  inDevelopment?: boolean;
  stars?: number;
  starsLabel?: string;
  highlight?: string;
  practical?: boolean;
};

export const FLAGSHIP_PROJECTS: ShowcaseProject[] = [
  {
    title: "GoTron — Multiplayer Game",
    shortTitle: "GoTron",
    slug: "gotron",
    description:
      "A multiplayer game project combining Go server engineering with 2D game development using Love2D and Lua. Features concurrent multiplayer matches and server-side game state management, with 2D rendering and game development. HTTP requests are currently used for networking tests; UDP networking is planned but not implemented yet.",
    techStack: ["Go", "Lua", "Love2D", "HTTP", "Concurrency"],
    github: "https://github.com/AyKrimino/gotron",
    date: "In development",
    inDevelopment: true,
  },
  {
    title: "kriminoDB — Distributed Key-Value Store",
    shortTitle: "kriminoDB",
    slug: "kriminodb",
    description:
      "An in-memory distributed key-value store written in Go, featuring TCP client operations and gossip-based communication between nodes. Implements multi-node clustering with automatic peer discovery, gossip-based replication, failure detection with automatic peer removal, versioned values for conflict resolution, and TTL-based memory management for message deduplication.",
    techStack: ["Go", "TCP", "Distributed Systems", "Gossip Protocol", "Replication"],
    github: "https://github.com/AyKrimino/kriminoDB",
  },
  {
    title: "SysAct — Linux System Utility",
    shortTitle: "SysAct",
    slug: "sysact",
    description:
      "A Linux TUI application that simplifies common system actions such as logout, suspend, reboot, and poweroff. Offers configurable keyboard shortcuts, confirmation dialogs with countdowns, English, French, Spanish, and Arabic localization, configurable themes, and structured rotating logs, distributed as a Debian package. A practical tool built to solve a real problem with my i3wm setup — not just another tutorial project.",
    techStack: ["Go", "Bubble Tea", "Lip Gloss", "Linux", "TUI"],
    github: "https://github.com/AyKrimino/SysAct",
    date: "May 2025",
    stars: 16,
    starsLabel: "15+ GitHub stars (16 at peak)",
    practical: true,
  },
];

export const BEYOND_PROJECTS: ShowcaseProject[] = [
  {
    title: "Educational Platform Management",
    shortTitle: "Classroom LMS",
    slug: "educational-platform-managment",
    description:
      "A full-stack learning management system inspired by Google Classroom, enabling interaction between teachers and students.",
    techStack: ["Django REST Framework", "MySQL", "React", "Tailwind CSS"],
    github: "https://github.com/AyKrimino/educational-platform-managment",
  },
  {
    title: "Resume Generator",
    shortTitle: "ResumeGen",
    slug: "resume-generator",
    description:
      "A resume builder that lets users create, preview, and download resumes in HTML, Markdown, or PDF formats.",
    techStack: ["NestJS"],
    github: "https://github.com/AyKrimino/resume-generator",
  },
  {
    title: "Wallpaper API",
    shortTitle: "Wallpaper API",
    slug: "wallpaper-api",
    description:
      "A REST API for managing wallpapers and themes for automated desktop background rotation, with HTTP/JSON communication and persistent storage.",
    techStack: ["Java", "Spring Boot", "JPA", "MySQL"],
    github: "https://github.com/AyKrimino/wallpaper-api",
  },
  {
    title: "Classic PHP Store",
    shortTitle: "Classic PHP Store",
    slug: "classic-php-store",
    description:
      "A classic e-commerce website built with procedural PHP and MySQL, including authentication, product management, shopping carts, orders, payments, and shipping.",
    techStack: ["PHP", "MySQL"],
    github: "https://github.com/AyKrimino/classic-php-store",
  },
  {
    title: "Donation System",
    shortTitle: "Donation System",
    slug: "donation-system",
    description:
      "A donation management system with a structured architecture using models, DAO, services, and a desktop GUI.",
    techStack: ["Java", "Swing", "AWT", "MySQL"],
    github: "https://github.com/AyKrimino/donation-system-java-swing",
  },
  {
    title: "NoteMD",
    shortTitle: "NoteMD",
    slug: "notemd",
    description:
      "An educational Android Markdown notes application with authentication, local SQLite storage, and Markdown writing and previewing.",
    techStack: ["Java", "Android Studio", "SQLite"],
    github: "https://github.com/AyKrimino/NoteMD",
  },
];
