export type BiologicalSex = 'male' | 'female';
export type SkinfoldMethod = 'jp3' | 'jp7';

export interface SkinfoldSites {
  chest: number;
  abdomen: number;
  thigh: number;
  triceps: number;
  suprailiac: number;
  midaxillary: number;
  subscapular: number;
}

export interface AssessmentInput {
  clientName: string;
  sex: BiologicalSex;
  age: number;
  weightKg: number;
  heightCm: number;
  method: SkinfoldMethod;
  sites: SkinfoldSites;
  measuredAt: string;
}

export interface AssessmentReport {
  input: AssessmentInput;
  usedSites: Array<{ name: string; valueMm: number }>;
  sumSkinfoldMm: number;
  bodyDensity: number;
  bodyFatPercent: number;
  fatMassKg: number;
  leanMassKg: number;
  bmi: number;
  bodyFatCategory: string;
}
