import { CommonModule } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

import { AssessmentInput, BiologicalSex, SkinfoldMethod } from '../../core/models/skinfold.model';
import { SkinfoldCalculatorService } from '../../core/services/skinfold-calculator.service';

@Component({
  selector: 'app-data-entry',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
  ],
  templateUrl: './data-entry.component.html',
  styleUrl: './data-entry.component.scss',
})
export class DataEntryComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly calculator = inject(SkinfoldCalculatorService);

  readonly siteFields = [
    { key: 'chest', label: 'Chest (mm)' },
    { key: 'abdomen', label: 'Abdomen (mm)' },
    { key: 'thigh', label: 'Thigh (mm)' },
    { key: 'triceps', label: 'Triceps (mm)' },
    { key: 'suprailiac', label: 'Suprailiac (mm)' },
    { key: 'midaxillary', label: 'Midaxillary (mm)' },
    { key: 'subscapular', label: 'Subscapular (mm)' },
  ] as const;

  readonly form = this.formBuilder.group({
    clientName: this.formBuilder.nonNullable.control('', [Validators.required]),
    sex: this.formBuilder.nonNullable.control<BiologicalSex>('male', [Validators.required]),
    age: this.formBuilder.nonNullable.control(30, [Validators.required, Validators.min(10)]),
    weightKg: this.formBuilder.nonNullable.control(70, [Validators.required, Validators.min(20)]),
    heightCm: this.formBuilder.nonNullable.control(175, [Validators.required, Validators.min(120)]),
    method: this.formBuilder.nonNullable.control<SkinfoldMethod>('jp3', [Validators.required]),
    chest: this.formBuilder.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    abdomen: this.formBuilder.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    thigh: this.formBuilder.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    triceps: this.formBuilder.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    suprailiac: this.formBuilder.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    midaxillary: this.formBuilder.nonNullable.control(0, [Validators.required, Validators.min(0)]),
    subscapular: this.formBuilder.nonNullable.control(0, [Validators.required, Validators.min(0)]),
  });

  readonly requiredSites = computed(() =>
    this.calculator.getRequiredSites(
      this.form.controls.method.value,
      this.form.controls.sex.value,
    ),
  );

  isRequiredSite(siteKey: string): boolean {
    return this.requiredSites().includes(siteKey);
  }

  saveAndGenerateReport(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const formValue = this.form.getRawValue();
    const input: AssessmentInput = {
      clientName: formValue.clientName,
      sex: formValue.sex,
      age: formValue.age,
      weightKg: formValue.weightKg,
      heightCm: formValue.heightCm,
      method: formValue.method,
      measuredAt: new Date().toISOString(),
      sites: {
        chest: formValue.chest,
        abdomen: formValue.abdomen,
        thigh: formValue.thigh,
        triceps: formValue.triceps,
        suprailiac: formValue.suprailiac,
        midaxillary: formValue.midaxillary,
        subscapular: formValue.subscapular,
      },
    };

    const report = this.calculator.calculate(input);
    localStorage.setItem('latestAssessmentReport', JSON.stringify(report));
    this.router.navigate(['/report']);
  }
}
