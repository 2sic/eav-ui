import { AsyncPipe, NgClass, NgTemplateOutlet } from '@angular/common';
import { AfterViewInit, Component, computed, HostBinding, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule, ReactiveFormsModule, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatOptionModule } from '@angular/material/core';
import { MatDialogActions, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleChange, MatSlideToggleModule } from '@angular/material/slide-toggle';
import { BehaviorSubject, combineLatest, distinctUntilChanged, map, merge, Observable, startWith } from 'rxjs';
import { Of, transient } from '../../../../../core';
import { ContentType } from '../../app-administration/models';
import { ContentTypesService } from '../../app-administration/services';
import { isCtrlEnter } from '../../edit/dialog/main/keyboard-shortcuts';
import { UiControl } from '../../edit/shared/controls/ui-control';
import { BaseComponent } from '../../shared/components/base';
import { FieldHintComponent } from '../../shared/components/field-hint/field-hint';
import { dropdownInsertValue } from '../../shared/constants/dropdown-insert-value.constant';
import { eavConstants, MetadataKeyTypes, ScopeOption } from '../../shared/constants/eav.constants';
import { DialogHeaderComponent } from "../../shared/dialog-header/dialog-header";
import { ClickStopPropagationDirective } from '../../shared/directives/click-stop-propagation.directive';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';
import { SaveCloseButtonFabComponent } from '../../shared/modules/save-close-button-fab/save-close-button-fab';
import { mapUntilObjChanged } from '../../shared/rxJs/mapUntilChanged';
import { RxHelpers } from '../../shared/rxJs/rx.helpers';
import { Context } from '../../shared/services/context';
import { ContentItem } from '../models/content-item.model';
import { ContentItemsService } from '../services/content-items.service';
import { MetadataDialogViewModel, MetadataFormValues, MetadataInfo, TargetTypeOption } from './create-metadata-dialog.models';
import { metadataKeyValidator } from './metadata-key.validator';

@Component({
  selector: 'app-create-metadata-dialog',
  templateUrl: './create-metadata-dialog.html',
  styleUrls: ['./create-metadata-dialog.scss'],
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatOptionModule,
    MatInputModule,
    NgTemplateOutlet,
    MatButtonModule,
    NgClass,
    MatIconModule,
    MatDialogActions,
    MatSlideToggleModule,
    AsyncPipe,
    FieldHintComponent,
    ClickStopPropagationDirective,
    TooltipDirective,
    SaveCloseButtonFabComponent,
    DialogHeaderComponent
]
})
export class CreateMetadataDialogComponent extends BaseComponent implements OnInit, AfterViewInit, OnDestroy {
  @HostBinding('className') hostClass = 'dialog-component';

  eavConstants = eavConstants;
  dropdownInsertValue = dropdownInsertValue;
  ngForm: UntypedFormGroup;
  viewModel$: Observable<MetadataDialogViewModel>;
  targetTypeOptions: TargetTypeOption[];

  /** Constants from metadata definitions */
  private keyTypeOptions: Of<typeof MetadataKeyTypes>[];
  private guidedMode$: BehaviorSubject<boolean>;
  /** Currently available options */
  private keyTypeOptions$: BehaviorSubject<Of<typeof MetadataKeyTypes>[]>;
  private scopeOptions$: BehaviorSubject<ScopeOption[]>;
  private contentItems$: BehaviorSubject<ContentItem[]>;
  private contentTypes$: BehaviorSubject<ContentType[]>;
  private guidedKey$: BehaviorSubject<boolean>;
  
  protected formValid = signal(false);
  protected canSave = computed(() => this.formValid());

  private contentItemsService = transient(ContentItemsService);

  private contentTypesService = transient(ContentTypesService);
  constructor(
    private dialog: MatDialogRef<CreateMetadataDialogComponent>,
    private context: Context,
  ) {
    super();
  }

  ngOnInit(): void {
    this.#watchKeyboardShortcuts();

    this.targetTypeOptions = Object.values(eavConstants.metadata).map(option => ({ ...option }));
    this.keyTypeOptions = Object.values(eavConstants.keyTypes);

    this.keyTypeOptions$ = new BehaviorSubject<Of<typeof MetadataKeyTypes>[]>([]);
    this.scopeOptions$ = new BehaviorSubject<ScopeOption[]>([]);
    this.guidedMode$ = new BehaviorSubject(true);
    this.contentItems$ = new BehaviorSubject<ContentItem[]>([]);
    this.contentTypes$ = new BehaviorSubject<ContentType[]>([]);
    this.guidedKey$ = new BehaviorSubject(true);

    this.fetchScopes();

    this.ngForm = new UntypedFormGroup({});
    this.ngForm.addControl('targetType', new UntypedFormControl(eavConstants.metadata.entity.targetType, [Validators.required, Validators.pattern(/^[0-9]+$/)]));
    this.ngForm.addControl('keyType', new UntypedFormControl(eavConstants.metadata.entity.keyType, [Validators.required]));
    this.ngForm.addControl('contentTypeForContentItems', new UntypedFormControl(null));
    this.ngForm.addControl('scopeForContentTypes', new UntypedFormControl(eavConstants.scopes.default.value));
    this.ngForm.addControl('key', new UntypedFormControl(null, [Validators.required, metadataKeyValidator(this.ngForm)]));

    this.subscriptions.add(
      this.ngForm.controls['scopeForContentTypes'].valueChanges.pipe(
        startWith(this.ngForm.controls['scopeForContentTypes'].value),
        distinctUntilChanged(),
      ).subscribe((newScope: string) => {
        if (this.ngForm.controls['contentTypeForContentItems'].value != null) {
          this.ngForm.controls['contentTypeForContentItems'].patchValue(null);
        }

        if (newScope === dropdownInsertValue) {
          newScope = prompt('This is an advanced feature to show content-types of another scope. Don\'t use this if you don\'t know what you\'re doing, as content-types of other scopes are usually hidden for a good reason.') || eavConstants.scopes.default.value;
          if (!this.scopeOptions$.value.some(option => option.value === newScope)) {
            const newScopeOption: ScopeOption = {
              name: newScope,
              value: newScope,
            };
            this.scopeOptions$.next([newScopeOption, ...this.scopeOptions$.value]);
          }
          this.ngForm.controls['scopeForContentTypes'].patchValue(newScope);
        } else {
          this.fetchContentTypes(newScope);
        }
      })
    );

    // reset key if target or keyType changed
    this.subscriptions.add(
      merge(
        this.ngForm.controls['targetType'].valueChanges.pipe(distinctUntilChanged()),
        this.ngForm.controls['keyType'].valueChanges.pipe(distinctUntilChanged()),
      ).subscribe(() => {
        this.guidedKey$.next(true);

        const formValues: MetadataFormValues = this.ngForm.getRawValue();
        if (formValues.key != null) {
          const updatedForm: Partial<MetadataFormValues> = {
            key: null,
          };
          this.ngForm.patchValue(updatedForm);
        }
      })
    );

    // reset key if contentTypeForContentItems changed
    this.subscriptions.add(
      this.ngForm.controls['contentTypeForContentItems'].valueChanges.pipe(
        startWith(this.ngForm.controls['contentTypeForContentItems'].value),
        distinctUntilChanged(),
      ).subscribe(contentTypeStaticName => {
        const formValues: MetadataFormValues = this.ngForm.getRawValue();
        if (formValues.targetType === eavConstants.metadata.entity.targetType && formValues.key != null) {
          const updatedForm: Partial<MetadataFormValues> = {
            key: null,
          };
          this.ngForm.patchValue(updatedForm);
        }

        this.contentItemsService.getAllPromise(contentTypeStaticName).then(items => {
          this.contentItems$.next(items);
        });
      })
    );

    const formValues$ = this.ngForm.valueChanges.pipe(
      startWith(this.ngForm.getRawValue() as MetadataFormValues),
      map(() => this.ngForm.getRawValue() as MetadataFormValues),
      mapUntilObjChanged(m => m)
      // distinctUntilChanged(RxHelpers.objectsEqual),
    );

    this.subscriptions.add(
      combineLatest([formValues$, this.guidedMode$]).subscribe(([formValues, guidedMode]) => {
        // keyTypeOptions depend on targetType and advanced
        const foundTargetType = this.targetTypeOptions.find(option => option.targetType === formValues.targetType);
        const keyTypeOptions = guidedMode && foundTargetType ? [foundTargetType.keyType] : [...this.keyTypeOptions];
        if (!RxHelpers.arraysEqual(keyTypeOptions, this.keyTypeOptions$.value))
          this.keyTypeOptions$.next(keyTypeOptions);

        // update form if keyType is not available
        const updatedForm: Partial<MetadataFormValues> = {};
        if (!this.keyTypeOptions$.value.includes(formValues.keyType))
          updatedForm.keyType = this.keyTypeOptions$.value[0];

        // if target is app key must be current app id
        const isAppMetadata = guidedMode && formValues.targetType === eavConstants.metadata.app.targetType;
        if (isAppMetadata && formValues.key !== this.context.appId)
          updatedForm.key = this.context.appId;

        if (Object.keys(updatedForm).length)
          this.ngForm.patchValue(updatedForm);

        const keyTypeDisabled = guidedMode && this.keyTypeOptions$.value.length <= 1;
        UiControl.disable(this.ngForm.controls['keyType'], keyTypeDisabled);
        UiControl.disable(this.ngForm.controls['key'], isAppMetadata);
      })
    );

    this.viewModel$ = combineLatest([
      combineLatest([this.guidedMode$, this.keyTypeOptions$, this.scopeOptions$, this.contentItems$, this.contentTypes$]),
      combineLatest([formValues$, this.guidedKey$]),
    ]).pipe(
      map(([
        [guidedMode, keyTypeOptions, scopeOptions, contentItems, contentTypes],
        [formValues, guidedKey],
      ]) => {
        const viewModel: MetadataDialogViewModel = {
          guidedMode,
          unknownTargetType: !this.targetTypeOptions.some(option => option.targetType === formValues.targetType),
          targetTypeHint: guidedMode && this.targetTypeOptions.find(option => option.targetType === formValues.targetType)?.hint,
          keyTypeOptions,
          scopeOptions,
          guidedKey,
          guidedKeyExists:
            [eavConstants.metadata.entity.targetType, eavConstants.metadata.contentType.targetType].includes(formValues.targetType),
          formValues,
          contentItems,
          contentTypes,
        };
        return viewModel;
      }),
    );
  }

  ngAfterViewInit() {
    this.ngForm?.statusChanges.subscribe(() => {
      this.formValid.set(this.ngForm?.valid ?? false);
    });
  }

  ngOnDestroy(): void {
    this.guidedMode$.complete();
    this.keyTypeOptions$.complete();
    this.contentItems$.complete();
    this.contentTypes$.complete();
    this.guidedKey$.complete();
    super.ngOnDestroy();
  }

  closeDialog(result?: MetadataInfo): void {
    this.dialog.close(result);
  }

  toggleGuidedKey(event: boolean): void {
    this.guidedKey$.next(event);
  }

  toggleGuidedMode(event: MatSlideToggleChange): void {
    this.guidedMode$.next(event.checked);
  }

  saveAndClose(): void {
    const formValues: MetadataFormValues = this.ngForm.getRawValue();

    const result: MetadataInfo = {
      target: this.targetTypeOptions.find(option => option.targetType === formValues.targetType)?.target,
      targetType: formValues.targetType,
      keyType: formValues.keyType,
      // if keyType is guid remove curly brackets
      key: formValues.keyType === eavConstants.keyTypes.guid ? (formValues.key as string).replace(/{|}/g, '') : formValues.key.toString(),
    };
    this.closeDialog(result);
  }

  #watchKeyboardShortcuts(): void {
    this.dialog.keydownEvents().subscribe(event => {
      if (isCtrlEnter(event) && this.canSave()) {
        event.preventDefault();
        this.saveAndClose();
      }
    });
  }

  private fetchContentTypes(scope: string): void {
    this.contentTypesService.retrieveContentTypesPromise(scope).then(contentTypes => {
      this.contentTypes$.next(contentTypes);
    });
  }

  private fetchScopes(): void {
    this.contentTypesService.getScopesPromise().then(scopes => {
      this.scopeOptions$.next(scopes);
    });
  }
}
