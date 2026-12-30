import { Component } from '@angular/core';
import { MatRippleModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { AgGridActionsBaseComponent } from '../../../shared/ag-grid/ag-grid-actions-base';
import { TooltipDirective } from '../../../shared/directives/tooltip.directive';
import { ContentType } from '../../models';

@Component({
  selector: 'app-data-items',
  templateUrl: './data-items.html',
  styleUrls: ['./data-items.scss'],
  imports: [MatRippleModule, MatIconModule, TooltipDirective],
})
export class DataItemsComponent extends AgGridActionsBaseComponent<ContentType, 'addItem' | 'openItems'> {
  get value(): number { return (this.params?.value as number) ?? 0; }

  get contentType(): ContentType { return this.data; }
}