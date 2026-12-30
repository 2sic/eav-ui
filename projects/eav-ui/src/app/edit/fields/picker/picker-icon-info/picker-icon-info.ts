import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ClickStopPropagationDirective } from '../../../../shared/directives/click-stop-propagation.directive';
import { TooltipDirective } from '../../../../shared/directives/tooltip.directive';

@Component({
    selector: 'app-picker-icon-info',
    imports: [
        MatIconModule,
        TooltipDirective,
        ClickStopPropagationDirective,
    ],
    templateUrl: './picker-icon-info.html'
})
export class PickerIconInfoComponent {
  infoBox = input<string>();
}
