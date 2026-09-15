export type EducationStatus = "completed" | "in-progress";

export interface EducationItem {
  id: string;
  degree: string;
  fieldOfStudy: string;
  institution: string;
  institutionUrl?: string;
  location: string;
  period: string;
  status: EducationStatus;
  description?: string;
  relatedProjectSlug?: string;
  skills?: string[];
}
