import { KeyValue, KeyValuePipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSlideToggleChange, MatSlideToggleModule } from '@angular/material/slide-toggle';
import { eavConstants } from '../../shared/constants/eav.constants';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';
import { ArrayHelpers } from '../../shared/helpers/array.helpers';
import { DataSourceInstance } from '../models/data-source-instance.model';
import { guiTypes } from '../plumb-editor/plumb-editor.helpers';
import { VisualQueryStateService } from '../services/visual-query.service';
import { filterAndSortDataSources } from './add-explorer.helpers';

@Component({
    selector: 'app-add-explorer',
    templateUrl: './add-explorer.html',
    styleUrls: ['./add-explorer.scss'],
    imports: [
        MatSlideToggleModule,
        MatIconModule,
        KeyValuePipe,
        TooltipDirective,
    ]
})
export class AddExplorerComponent {
  toggledItems: string[] = [];
  guiTypes = guiTypes;

  #difficulties = eavConstants.pipelineDesigner.dataSourceDifficulties;

  #difficulty = signal(this.#difficulties.default);

  sorted = computed(() => filterAndSortDataSources(this.visualQueryService.dataSources(), this.#difficulty()));

  constructor(private visualQueryService: VisualQueryStateService) { }

  toggleDifficulty(event: MatSlideToggleChange) {
    const difficulty = event.checked ? this.#difficulties.advanced : this.#difficulties.default;
    this.#difficulty.set(difficulty);
  }

  addDataSource(dataSource: DataSourceInstance) {
    this.visualQueryService.addSourceAndSave(dataSource);
  }

  toggleItem(item: string) {
    ArrayHelpers.toggleInArray(item, this.toggledItems);
  }

  trackGroups(index: number, type: KeyValue<string, DataSourceInstance[]>) {
    return type.key;
  }

  trackDataSources(index: number, dataSource: DataSourceInstance) {
    return dataSource.PartAssemblyAndType;
  }
}
