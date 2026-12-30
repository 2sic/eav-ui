import { Component } from '@angular/core';
import { MatRippleModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { AgGridActionsBaseComponent } from '../../../shared/ag-grid/ag-grid-actions-base';
import { TooltipDirective } from '../../../shared/directives/tooltip.directive';
import { DataCopilotConfiguration } from '../copilot-generator';

@Component({
  selector: 'app-copilot-actions',
  templateUrl: './copilot-actions.html',
  imports: [
    MatRippleModule,
    MatIconModule,
    TooltipDirective,
  ],
})
export class CopilotActionsComponent extends AgGridActionsBaseComponent<DataCopilotConfiguration, 'generate' | 'delete'> {}
