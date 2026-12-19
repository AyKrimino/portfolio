import { Card, CardHeader, CardTitle, CardContent } from "./ui/card";
import { EDUCATION } from "@/data/education";
import { GraduationCap, MapPin, ArrowUpRight } from "lucide-react";
import Link from "next/link";

const EducationSection = () => {
  return (
    <section
      id="education-section"
      className="min-h-screen w-full max-w-3xl mx-auto py-[clamp(5rem,10vh,7.5rem)] flex flex-col justify-center"
    >
      <h2 className="text-3xl font-bold text-center mb-12 bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
        Education
      </h2>

      <div className="relative">
        <div
          className="absolute left-[15px] top-2 bottom-2 w-px bg-border sm:left-[19px]"
          aria-hidden="true"
        />

        <div className="space-y-10">
          {EDUCATION.map((edu) => {
            const isInProgress = edu.status === "in-progress";

            return (
              <div key={edu.id} className="relative pl-10 sm:pl-14">
                <span
                  className={`absolute left-0 top-1.5 flex h-8 w-8 items-center justify-center rounded-full border-2 bg-background ${isInProgress ? "border-green-500" : "border-border"
                    }`}
                >
                  {isInProgress ? (
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
                    </span>
                  ) : (
                    <GraduationCap className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                </span>

                <Card className="group relative overflow-hidden border-border/60 hover:border-border transition-colors duration-300">
                  <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary/60 to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  <CardHeader>
                    <div className="flex items-start justify-between gap-4 flex-wrap">
                      <div className="flex items-center gap-3 flex-wrap">
                        <CardTitle className="text-lg sm:text-xl">
                          {edu.degree} — {edu.fieldOfStudy}
                        </CardTitle>
                        {isInProgress && (
                          <span className="flex items-center gap-1 text-xs font-medium text-green-600 dark:text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full">
                            In Progress
                          </span>
                        )}
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground mt-1">
                        {edu.period}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                      <span className="text-sm font-medium text-foreground">
                        {edu.institution}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <MapPin className="h-3 w-3" />
                        {edu.location}
                      </span>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-0">
                    {edu.description && (
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {edu.description}
                      </p>
                    )}

                    {edu.skills && edu.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-4">
                        {edu.skills.map((skill) => (
                          <span
                            key={skill}
                            className="text-xs px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground/80"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {edu.relatedProjectSlug && (
                      <Link
                        href={`/projects/${edu.relatedProjectSlug}`}
                        className="group/link inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline mt-4"
                      >
                        View POSIFY Case Study
                        <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                      </Link>
                    )}
                  </CardContent>
                </Card>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default EducationSection;
