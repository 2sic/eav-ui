import { Component, input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';

@Component({
  selector: 'app-docs-link-helper',
  templateUrl: './docs-link-helper.html',
  styleUrls: ['./docs-link-helper.scss'],
  imports: [
    MatIconModule,
    MatButtonModule,
    TooltipDirective,
  ],
})
export class DocsLinkHelper {
  link = input<string>();
  label = input<string>();
  icon = input<string>();
}