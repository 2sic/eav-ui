import { Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ClickStopPropagationDirective } from '../../../../shared/directives/click-stop-propagation.directive';
import { TooltipDirective } from '../../../../shared/directives/tooltip.directive';

@Component({
    selector: 'app-picker-help',
    imports: [
        MatIconModule,
        TooltipDirective,
        ClickStopPropagationDirective,
    ],
    templateUrl: './picker-icon-help.html'
})
export class PickerIconHelpComponent {
  helpLink = input<string>();

  goToLink(): void {
    window.open(this.helpLink(), '_blank');
  }
}
