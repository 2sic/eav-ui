import { NgClass } from '@angular/common';
import { Component } from '@angular/core';
import { MatRippleModule } from '@angular/material/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatListModule } from '@angular/material/list';
import { TooltipDirective } from 'projects/eav-ui/src/app/shared/directives/tooltip.directive';
import { PickerPartBaseComponent } from '../picker-part-base';

@Component({
    selector: 'app-picker-pills',
    templateUrl: './picker-pills.html',
    styleUrls: ['./picker-pills.scss'],
    imports: [
        MatFormFieldModule,
        NgClass,
        MatRippleModule,
        MatListModule,
        TooltipDirective,
    ]
})
export class PickerPillsComponent extends PickerPartBaseComponent { }
