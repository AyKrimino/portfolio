import type { Metadata } from "next";
import { Fira_Code, IBM_Plex_Sans_Arabic } from "next/font/google";
import { ThemeProvider } from "@/components/ThemeProvider";
import { I18nProvider } from "@/i18n/I18nProvider";
import { LOCALE_STORAGE_KEY } from "@/i18n/config";
import "./globals.css";

const firaCode = Fira_Code({
    subsets: ["latin"],
});

const arabicFont = IBM_Plex_Sans_Arabic({
    subsets: ["arabic"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-arabic",
    display: "swap",
    preload: false,
});

export const metadata: Metadata = {
    title: "Ayoub Krimi | Backend Developer & Distributed Systems Enthusiast",
    description: "Final-year Computer Science student at ISI Ariana passionate about backend engineering, system architecture, and distributed systems. Experienced in Go, Python, and TypeScript — building scalable APIs, CI/CD pipelines, and automation tools. Seeking a backend internship to craft efficient, reliable systems.",
    icons: {
        icon: "favicon.ico",
        shortcut: "favicon.ico",
    },
    keywords: [
        "Ayoub Krimi",
        "Backend Developer",
        "Distributed Systems",
        "Go Developer",
        "Python Developer",
        "Django REST Framework",
        "React",
        "Next.js",
        "TypeScript",
        "REST API",
        "System Architecture",
        "DevOps",
        "Linux",
        "CI/CD",
        "Open Source",
        "Software Engineer Internship",
    ],
    authors: [{ name: "Ayoub Krimi" }],
    openGraph: {
        title: "Ayoub Krimi | Backend Developer & Distributed Systems Enthusiast",
        description:
            "Portfolio of Ayoub Krimi — Backend Developer and CS student at ISI Ariana. Experienced in Go, Python, and TypeScript, building scalable systems and automation tools. Explore my projects, skills, and experience.",
        url: "https://aykrimino.github.io/portfolio/",
        siteName: "Ayoub Krimi Portfolio",
        locale: "en_US",
        type: "website",
    },
};

// Applies a stored locale before hydration so RTL and the Arabic font do not
// flash after the first paint. Kept in sync with src/i18n/config.ts.
const localeInitScript = `(function(){try{var l=localStorage.getItem("${LOCALE_STORAGE_KEY}");if(l==="ar"){document.documentElement.lang="ar";document.documentElement.dir="rtl";}else if(l==="fr"){document.documentElement.lang="fr";document.documentElement.dir="ltr";}}catch(e){}})();`;

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" dir="ltr" suppressHydrationWarning>
            <head>
                <script dangerouslySetInnerHTML={{ __html: localeInitScript }} />
            </head>
            <body className={`${firaCode.className} ${arabicFont.variable}`}>
                <I18nProvider>
                    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
                        {children}
                    </ThemeProvider>
                </I18nProvider>
            </body>
        </html>
    );
}
