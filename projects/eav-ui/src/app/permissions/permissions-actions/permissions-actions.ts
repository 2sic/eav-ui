import { Component } from '@angular/core';
import { MatRippleModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { AgGridActionsBaseComponent } from '../../shared/ag-grid/ag-grid-actions-base';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';
import { Permission } from '../models/permission.model';
import { PermissionsActionsParams, PermissionsActionsVerb } from './permissions-actions.models';

@Component({
  selector: 'app-permissions-actions',
  templateUrl: './permissions-actions.html',
  imports: [
    MatRippleModule,
    MatIconModule,
    TooltipDirective,
  ]
})
export class PermissionsActionsComponent
  extends AgGridActionsBaseComponent<Permission, PermissionsActionsVerb, PermissionsActionsParams> {
}