// Domain models. These mirror the planned database entities so a backend can
// later replace LocalStorage without changing UI components.

export type ID = string;
export type ISODate = string;

export type CareerLevel =
  | 'student'
  | 'graduate'
  | 'entry'
  | 'junior'
  | 'mid'
  | 'senior'
  | 'lead'
  | 'executive';

export type Industry =
  | 'engineering'
  | 'construction'
  | 'technology'
  | 'project-management'
  | 'finance'
  | 'healthcare'
  | 'marketing'
  | 'education'
  | 'other';

export interface Profile {
  id: ID;
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  industry: Industry;
  level: CareerLevel;
  currentRole: string;
  targetRole: string;
  bio: string;
  updatedAt: ISODate;
}

export interface Preferences {
  language: 'en' | 'az' | 'tr' | 'ru';
  defaultTemplate: ResumeTemplate;
  emailReminders: boolean;
  compactTables: boolean;
}

export type ResumeTemplate = 'ats' | 'minimal' | 'modern' | 'academic' | 'student' | 'executive' | 'technical';

export type PhotoPosition = 'none' | 'top-left' | 'top-right' | 'sidebar';

export interface ExtraSection {
  id: ID;
  title: string;
  body: string;
}

/** The user's own original CV file (PDF / DOCX), kept as a data URL for download. */
export interface AttachedFile {
  name: string;
  type: string;
  size: number;
  dataUrl: string;
  uploadedAt: ISODate;
}

export interface ExperienceEntry {
  id: ID;
  role: string;
  company: string;
  location: string;
  startDate: string; // YYYY-MM
  endDate: string; // YYYY-MM or "Present"
  bullets: string[];
}

export interface EducationEntry {
  id: ID;
  institution: string;
  degree: string;
  field: string;
  startYear: string;
  endYear: string;
  details: string;
}

export interface ProjectEntry {
  id: ID;
  name: string;
  role: string;
  description: string;
  url: string;
  tags: string[];
}

export interface Resume {
  id: ID;
  title: string;
  template: ResumeTemplate;
  language: 'en' | 'az' | 'tr' | 'ru';
  targetRole: string;
  personal: {
    fullName: string;
    headline: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
  };
  summary: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: string[];
  certifications: string[];
  projects: ProjectEntry[];
  /** Optional profile photo as a small JPEG data URL. */
  photo: string;
  photoPosition: PhotoPosition;
  /** Accent colour used by visual templates, e.g. #1f5eff. */
  accent: string;
  extraSections: ExtraSection[];
  attachment: AttachedFile | null;
  updatedAt: ISODate;
  createdAt: ISODate;
}

export interface ResumeVersion {
  id: ID;
  resumeId: ID;
  label: string;
  snapshot: Resume;
  createdAt: ISODate;
}

export type CriterionKey =
  | 'contact'
  | 'summary'
  | 'experience'
  | 'quantified'
  | 'skills'
  | 'education'
  | 'length'
  | 'structure';

export interface AnalysisCriterion {
  key: CriterionKey;
  label: string;
  weight: number; // share of the total score, sums to 100
  score: number; // 0..100 for this criterion
  note: string; // explains how the score was derived
}

export type ReviewLens = 'ats' | 'hr' | 'hiring-manager';

export interface ResumeAnalysis {
  id: ID;
  resumeId: ID;
  source: 'local-rules';
  lens: ReviewLens;
  layoutRisks: string[];
  overallScore: number;
  criteria: AnalysisCriterion[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  missingKeywords: string[];
  createdAt: ISODate;
}

export interface JobDescription {
  id: ID;
  title: string;
  company: string;
  text: string;
  sourceUrl: string;
  createdAt: ISODate;
}

export interface JobMatchResult {
  id: ID;
  jobId: ID;
  resumeId: ID;
  source: 'local-keywords';
  overall: number;
  skillsMatch: number;
  experienceMatch: number;
  educationMatch: number;
  matchedSkills: string[];
  missingSkills: string[];
  requiredYears: number | null;
  candidateYears: number;
  educationRequirement: string | null;
  recommendedChanges: string[];
  suggestedKeywords: string[];
  createdAt: ISODate;
}

export interface RoadmapStage {
  title: string;
  level: CareerLevel;
  summary: string;
  competencies: string[];
  technicalSkills: string[];
  softSkills: string[];
  certifications: string[];
  software: string[];
  projects: string[];
  milestones: string[];
  resources: { label: string; url: string }[];
}

export interface CareerRoadmap {
  id: ID;
  source: 'demo-template';
  industry: Industry;
  currentLevel: CareerLevel;
  currentRole: string;
  targetRole: string;
  objectives: string;
  existingSkills: string[];
  stages: RoadmapStage[];
  createdAt: ISODate;
}

export type InterviewCategory =
  | 'hr'
  | 'technical'
  | 'behavioral'
  | 'project-management'
  | 'engineering'
  | 'general'
  | 'english';

export interface InterviewAnswer {
  questionIndex: number;
  question: string;
  answer: string;
  score: number; // 0..100
  feedback: string[];
  improvedAnswer: string;
}

export interface InterviewSession {
  id: ID;
  category: InterviewCategory;
  role: string;
  questions: string[];
  answers: InterviewAnswer[];
  source: 'demo-question-bank';
  createdAt: ISODate;
  completedAt: ISODate | null;
}

export interface PortfolioProject {
  id: ID;
  name: string;
  description: string;
  url: string;
}

export interface PortfolioLink {
  id: ID;
  label: string;
  url: string;
}

export interface Portfolio {
  slug: string;
  isPublic: boolean;
  headline: string;
  bio: string;
  skills: string[];
  certifications: string[];
  achievements: string[];
  projects: PortfolioProject[];
  links: PortfolioLink[];
  documents: { id: ID; name: string }[];
  updatedAt: ISODate;
}

export type ApplicationStatus =
  | 'saved'
  | 'applied'
  | 'under-review'
  | 'interview'
  | 'assessment'
  | 'offer'
  | 'rejected'
  | 'withdrawn';

export interface Application {
  id: ID;
  company: string;
  position: string;
  jobDescription: string;
  appliedDate: string; // YYYY-MM-DD or ''
  resumeVersionId: ID | null;
  status: ApplicationStatus;
  notes: string;
  interviewDate: string; // YYYY-MM-DD or ''
  createdAt: ISODate;
  updatedAt: ISODate;
}
