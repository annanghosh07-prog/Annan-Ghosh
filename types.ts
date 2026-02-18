
export enum TargetGoalCategory {
  PHARMA = 'Pharma',
  MBA = 'MBA',
  ENGINEERING = 'Engineering',
  GOV_JOBS = 'Gov Jobs'
}

export type EngineeringSpecialization = 'CS' | 'Mechanical' | 'Civil' | 'Electrical' | 'Electronics';
export type GovJobCategory = 'Banking' | 'SSC' | 'UPSC' | 'Railway';

export interface UserProfile {
  fullName: string;
  country: string;
  graduationSubject: string;
  highestQualification: string;
  goalCategory: TargetGoalCategory;
  specialization?: string; // Sub-selection for Engineering or Gov Jobs
  email?: string; // To simulate Google Auth identification
}

export interface InterviewTurn {
  question: string;
  answer: string;
  timestamp: number;
}

export interface EvaluationReport {
  overallScore: number;
  critique: {
    whatYouDidWrong: string[];
    howToImprove: string[];
  };
  comparison: {
    question: string;
    userAnswer: string;
    expertAnswer: string;
  }[];
  softSkills: {
    confidence: string;
    pace: string;
    fillerWords: string;
  };
}

export type AppView = 'LANDING' | 'ONBOARDING' | 'INTERVIEW_SETUP' | 'INTERVIEW_LIVE' | 'REPORT';
