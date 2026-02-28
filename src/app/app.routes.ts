import { Routes } from '@angular/router';
import { DataEntryComponent } from './pages/data-entry/data-entry.component';
import { ReportComponent } from './pages/report/report.component';

export const routes: Routes = [
	{ path: '', component: DataEntryComponent },
	{ path: 'report', component: ReportComponent },
	{ path: '**', redirectTo: '' },
];
