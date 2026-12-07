import type { Tutor, TutorExperience } from "@/db/schema";
import type { SafeDocumentDto } from "./tutor-payload";

export interface TutorWithRelations extends Tutor {
  experiences: TutorExperience[];
  documents: SafeDocumentDto[];
  totalExperienceLabel: string;
  totalExperienceDays: number;
  experienceCount?: number;
  documentCount?: number;
  photoUrl?: string | null;
}
