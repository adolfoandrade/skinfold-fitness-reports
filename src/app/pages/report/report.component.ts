import { CommonModule, DatePipe, DecimalPipe, isPlatformBrowser } from '@angular/common';
import { Component } from '@angular/core';
import { inject, PLATFORM_ID } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

import { AssessmentReport } from '../../core/models/skinfold.model';

@Component({
  selector: 'app-report',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, DecimalPipe, DatePipe],
  templateUrl: './report.component.html',
  styleUrl: './report.component.scss',
})
export class ReportComponent {
  private readonly platformId = inject(PLATFORM_ID);

  report: AssessmentReport | null = this.readReport();

  printReport(): void {
    window.print();
  }

  private readReport(): AssessmentReport | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }

    const raw = localStorage.getItem('latestAssessmentReport');
    if (!raw) {
      return null;
    }

    try {
      return JSON.parse(raw) as AssessmentReport;
    } catch {
      return null;
    }
  }
}
