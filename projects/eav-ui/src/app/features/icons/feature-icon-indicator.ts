import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';
import { FeatureComponentBase } from '../shared/feature-component-base';

@Component({
  selector: 'app-feature-icon-indicator',
  templateUrl: './feature-icon-indicator.html',
  imports: [
    MatIconModule,
    TooltipDirective,
  ]
})
export class FeatureIconIndicatorComponent extends FeatureComponentBase { }
