import { Component } from '@angular/core';
import { MatRippleModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { AgGridActionsBaseComponent } from '../../shared/ag-grid/ag-grid-actions-base';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';
import { MetadataItem } from '../models/metadata.model';
import { MetadataActionsParams, MetadataActionsVerb } from './metadata-actions.models';

@Component({
  selector: 'app-metadata-actions',
  templateUrl: './metadata-actions.html',
  imports: [
    MatRippleModule,
    MatIconModule,
    TooltipDirective,
  ]
})
export class MetadataActionsComponent
  extends AgGridActionsBaseComponent<MetadataItem, MetadataActionsVerb, MetadataActionsParams> {
}

