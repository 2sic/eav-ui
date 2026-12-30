import { Component, inject } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { TranslateModule } from '@ngx-translate/core';
import { FeaturesService } from '../../../../../features/features.service';
import { TooltipDirective } from '../../../../../shared/directives/tooltip.directive';
import { FeatureNames } from './../../../../../features/feature-names';

@Component({
    // tslint:disable-next-line:component-selector
    selector: 'adam-hint',
    templateUrl: './adam-hint.html',
    styleUrls: ['./adam-hint.scss'],
    imports: [
        MatDividerModule,
        MatIconModule,
        TranslateModule,
        TooltipDirective,
    ]
})
export class AdamHintComponent {
  public features = inject(FeaturesService);
  protected hideAdamSponsor = this.features.isEnabled[FeatureNames.NoSponsoredByToSic];
}
