import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Router, RouterModule } from '@angular/router';
import { TooltipDirective } from '../../../shared/directives/tooltip.directive';

@Component({
  selector: 'app-import-export',
  imports: [
    RouterModule,
    MatIconModule,
    MatButtonModule,
    TooltipDirective
  ],
  templateUrl: './import-export.html',
  styleUrl: './import-export.scss'
})
export class ImportExportComponent {

  constructor(private router: Router) { }

  linkToPage(link: string): string {
    const currentPath = this.router.url.replace('/import-export', '');
    return `${currentPath}/${link}`;
  }
}
