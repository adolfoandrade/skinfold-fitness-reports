import { Injectable } from '@angular/core';
import {
  AssessmentInput,
  AssessmentReport,
  BiologicalSex,
  SkinfoldMethod,
} from '../models/skinfold.model';

@Injectable({
  providedIn: 'root',
})
export class SkinfoldCalculatorService {
  private readonly siteNames: Record<string, string> = {
    chest: 'Chest',
    abdomen: 'Abdomen',
    thigh: 'Thigh',
    triceps: 'Triceps',
    suprailiac: 'Suprailiac',
    midaxillary: 'Midaxillary',
    subscapular: 'Subscapular',
  };

  private readonly methodSiteMap: Record<SkinfoldMethod, Record<BiologicalSex, string[]>> = {
    jp3: {
      male: ['chest', 'abdomen', 'thigh'],
      female: ['triceps', 'suprailiac', 'thigh'],
    },
    jp7: {
      male: ['chest', 'abdomen', 'thigh', 'triceps', 'suprailiac', 'midaxillary', 'subscapular'],
      female: ['chest', 'abdomen', 'thigh', 'triceps', 'suprailiac', 'midaxillary', 'subscapular'],
    },
  };

  calculate(input: AssessmentInput): AssessmentReport {
    const keys = this.methodSiteMap[input.method][input.sex];
    const usedSites = keys.map((key) => ({
      name: this.siteNames[key],
      valueMm: input.sites[key as keyof AssessmentInput['sites']],
    }));

    const sumSkinfoldMm = usedSites.reduce((sum, site) => sum + site.valueMm, 0);
    const bodyDensity = this.calculateBodyDensity(input.sex, input.method, sumSkinfoldMm, input.age);
    const bodyFatPercent = 495 / bodyDensity - 450;
    const fatMassKg = (input.weightKg * bodyFatPercent) / 100;
    const leanMassKg = input.weightKg - fatMassKg;
    const heightM = input.heightCm / 100;
    const bmi = input.weightKg / (heightM * heightM);

    return {
      input,
      usedSites,
      sumSkinfoldMm: this.round(sumSkinfoldMm, 1),
      bodyDensity: this.round(bodyDensity, 4),
      bodyFatPercent: this.round(bodyFatPercent, 1),
      fatMassKg: this.round(fatMassKg, 1),
      leanMassKg: this.round(leanMassKg, 1),
      bmi: this.round(bmi, 1),
      bodyFatCategory: this.getBodyFatCategory(input.sex, bodyFatPercent),
    };
  }

  getRequiredSites(method: SkinfoldMethod, sex: BiologicalSex): string[] {
    return this.methodSiteMap[method][sex];
  }

  private calculateBodyDensity(
    sex: BiologicalSex,
    method: SkinfoldMethod,
    sum: number,
    age: number,
  ): number {
    if (method === 'jp3' && sex === 'male') {
      return 1.10938 - 0.0008267 * sum + 0.0000016 * sum * sum - 0.0002574 * age;
    }

    if (method === 'jp3' && sex === 'female') {
      return 1.0994921 - 0.0009929 * sum + 0.0000023 * sum * sum - 0.0001392 * age;
    }

    if (method === 'jp7' && sex === 'male') {
      return 1.112 - 0.00043499 * sum + 0.00000055 * sum * sum - 0.00028826 * age;
    }

    return 1.097 - 0.00046971 * sum + 0.00000056 * sum * sum - 0.00012828 * age;
  }

  private getBodyFatCategory(sex: BiologicalSex, bodyFatPercent: number): string {
    if (sex === 'male') {
      if (bodyFatPercent < 6) return 'Essential fat';
      if (bodyFatPercent < 14) return 'Athlete';
      if (bodyFatPercent < 18) return 'Fitness';
      if (bodyFatPercent < 25) return 'Average';
      return 'Obesity range';
    }

    if (bodyFatPercent < 14) return 'Essential fat';
    if (bodyFatPercent < 21) return 'Athlete';
    if (bodyFatPercent < 25) return 'Fitness';
    if (bodyFatPercent < 32) return 'Average';
    return 'Obesity range';
  }

  private round(value: number, decimals: number): number {
    const factor = Math.pow(10, decimals);
    return Math.round(value * factor) / factor;
  }
}
