import AboutSection from "@/components/AboutSection";
import ContactSection from "@/components/ContactSection";
import ExperienceSection from "@/components/ExperienceSection";
import EducationSection from "@/components/EducationSection";
import HeroSection from "@/components/HeroSection";
import ProjectsSection from "@/components/ProjectsSection";
import ResumeSection from "@/components/ResumeSection";
import SkillsSection from "@/components/SkillsSection";
import StickyNav from "@/components/StickyNav";
import ModeReturnCard from "@/components/ModeReturnCard";
import { IMMERSIVE_ENABLED } from "@/lib/features";

export default function Home() {
  return (
    <>
      <StickyNav />
      <main className="relative mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <HeroSection />
        <AboutSection />
        <ExperienceSection />
        <ProjectsSection />
        <SkillsSection />
        <EducationSection />
        <ResumeSection />
        <ContactSection />
      </main>
      {IMMERSIVE_ENABLED && <ModeReturnCard />}
    </>
  );
}
