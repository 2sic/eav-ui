import { NgTemplateOutlet } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatBadgeModule } from '@angular/material/badge';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterOutlet } from '@angular/router';
import { Subject } from 'rxjs';
import { Of, transient } from '../../../../../core';
import { DocsLinkHelper } from '../../admin-shared/docs-link-helper/docs-link-helper';
import { ContentItemsService } from '../../content-items/services/content-items.service';
import { FeatureInfoBoxComponent } from '../../features/feature-info-box/feature-info-box';
import { FeatureNames } from '../../features/feature-names';
import { FeaturesService } from '../../features/features.service';
import { GoToPermissions } from '../../permissions/go-to-permissions';
import { SystemSettingsScopes, eavConstants } from '../../shared/constants/eav.constants';
import { MatBadgeIconDirective } from '../../shared/directives/mat-badge-icon.directive';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';
import { AppScopes } from '../../shared/models/dialog-context.models';
import { ItemIdHelper } from '../../shared/models/item-id-helper';
import { DialogInNewWindowService } from '../../shared/routing/dialog-in-new-window.service';
import { DialogRoutingService } from '../../shared/routing/dialog-routing.service';
import { Context } from '../../shared/services/context';
import { convertFormToUrl } from '../../shared/url/url-converter';
import { AppAdminHelpers } from '../app-admin-helpers';
import { AppInternals } from '../models/app-internals.model';
import { ContentTypeEdit } from '../models/content-type.model';
import { AppInternalsService } from '../services/app-internals.service';
import { ContentTypesService } from '../services/content-types.service';
import { DialogConfigAppService } from '../services/dialog-config-app.service';
import { AnalyzeParts } from '../sub-dialogs/analyze-settings/analyze-settings.models';
import { AppConfigurationCard } from './app-configuration-card/app-configuration-card';

@Component({
  selector: 'app-app-configuration',
  templateUrl: './app-configuration.html',
  styleUrls: ['./app-configuration.scss'],
  imports: [
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatBadgeModule,
    MatBadgeIconDirective,
    NgTemplateOutlet,
    AppConfigurationCard,
    FeatureInfoBoxComponent,
    RouterOutlet,
    TooltipDirective,
    DocsLinkHelper,
  ]
})
export class AppConfiguration implements OnInit {

  #featuresSvc = inject(FeaturesService);

  #dialogInNewWindowSvc = transient(DialogInNewWindowService);
  #contentTypesSvc = transient(ContentTypesService);
  #contentItemsService = transient(ContentItemsService);
  #appInternalsService = transient(AppInternalsService);
  #dialogConfigSvc = transient(DialogConfigAppService);
  #dialogRouter = transient(DialogRoutingService);

  constructor(
    private context: Context,
  ) { }

  eavConstants = eavConstants;
  AnalyzeParts = AnalyzeParts;
  SystemSettingsScopes = SystemSettingsScopes;
  AppScopes = AppScopes;
  LightSpeedOutputCache = FeatureNames.LightSpeed;
  ContentSecurityPolicy = FeatureNames.ContentSecurityPolicy;

  // Settings for the current dialog
  dialogSettings = toSignal(this.#dialogConfigSvc.getCurrent$());
  #currentScope = computed(() => this.dialogSettings()?.Context.App.SettingsScope);

  // Booleans containing the current scope state
  isGlobal = computed(() => { const cs = this.#currentScope(); return cs == null ? null : cs === AppScopes.Global; });
  isSite = computed(() => { const cs = this.#currentScope(); return cs == null ? null : cs === AppScopes.Site; });
  isApp = computed(() => { const cs = this.#currentScope(); return cs == null ? null : cs === AppScopes.App; });

  /*=== URL SIGNALS FOR EDIT ROUTES ===*/

  #systemSettingsAppUrl = this.urlToEditSystem(eavConstants.contentTypes.systemSettings, SystemSettingsScopes.App);
  #systemSettingsSiteUrl = this.urlToEditSystem(eavConstants.contentTypes.systemSettings, SystemSettingsScopes.Site);
  #systemResourcesAppUrl = this.urlToEditSystem(eavConstants.contentTypes.systemResources, SystemSettingsScopes.App);
  #systemResourcesSiteUrl = this.urlToEditSystem(eavConstants.contentTypes.systemResources, SystemSettingsScopes.Site);
  #customSettingsGlobalUrl = this.urlToEditSystem(eavConstants.contentTypes.customSettings, SystemSettingsScopes.App);
  #customSettingsSiteUrl = this.urlToEditSystem(eavConstants.contentTypes.customSettings, SystemSettingsScopes.Site);
  #customSettingsAppUrl = this.urlToEditSystem(eavConstants.contentTypes.settings, SystemSettingsScopes.App);
  #customResourcesGlobalUrl = this.urlToEditSystem(eavConstants.contentTypes.customResources, SystemSettingsScopes.App);
  #customResourcesSiteUrl = this.urlToEditSystem(eavConstants.contentTypes.customResources, SystemSettingsScopes.Site);
  #customResourcesAppUrl = this.urlToEditSystem(eavConstants.contentTypes.resources, SystemSettingsScopes.App);

  appSystemSettingsUrl = computed(() => {
    const isGlobal = this.isGlobal();
    const isSite = this.isSite();
    if (isGlobal == null || isSite == null) return null;
    return (isSite ? this.#systemSettingsSiteUrl : this.#systemSettingsAppUrl)();
  });

  appSystemResourcesUrl = computed(() => {
    const isGlobal = this.isGlobal();
    const isSite = this.isSite();
    if (isGlobal == null || isSite == null) return null;
    return (isSite ? this.#systemResourcesSiteUrl : this.#systemResourcesAppUrl)();
  });

  appCustomSettingsUrl = computed(() => {
    const isGlobal = this.isGlobal();
    const isSite = this.isSite();
    if (isGlobal == null || isSite == null) return null;
    return (isGlobal ? this.#customSettingsGlobalUrl : isSite ? this.#customSettingsSiteUrl : this.#customSettingsAppUrl)();
  });

  appCustomResourcesUrl = computed(() => {
    const isGlobal = this.isGlobal();
    const isSite = this.isSite();
    if (isGlobal == null || isSite == null) return null;
    return (isGlobal ? this.#customResourcesGlobalUrl : isSite ? this.#customResourcesSiteUrl : this.#customResourcesAppUrl)();
  });

  //============== END ==============

  // More proper ViewModel
  appSettingsInternal$ = new Subject<AppInternals>();

  public appStateAdvanced = false;

  protected lightSpeedEnabled = this.#featuresSvc.isEnabled[FeatureNames.LightSpeed];
  protected cspEnabled = this.#featuresSvc.isEnabled[FeatureNames.ContentSecurityPolicy];
  protected langPermsEnabled = this.#featuresSvc.isEnabled[FeatureNames.PermissionsByLanguage];

  refresh = signal(0);
  appSpecsLazy = this.#appInternalsService.getAppInternalsLive(this.refresh).value;

  /** Statistics for the content-types and fields for later */
  #dataStatistics = computed(() => {
    const appSpecs = this.appSpecsLazy();

    if (!appSpecs)
      return null;

    const props = appSpecs?.EntityLists;
    const lsTypeName = eavConstants.appMetadata.LightSpeed.ContentTypeName;

    const isSite = this.isSite();
    const result: TempDataStatistics = {
      appLightSpeedCount: appSpecs.MetadataList.Items.filter(i => i._Type.Name === lsTypeName).length,
      systemSettingsCount: isSite
        ? props.SettingsSystem.filter(i => i.SettingsEntityScope === SystemSettingsScopes.Site).length
        : props.SettingsSystem.filter(i => !i.SettingsEntityScope).length,
      customSettingsCount: props.AppSettings?.length,
      customSettingsFieldsCount: appSpecs.FieldAll.AppSettings?.length,
      systemResourcesCount: isSite
        ? props.ResourcesSystem.filter(i => i.SettingsEntityScope === SystemSettingsScopes.Site).length
        : props.ResourcesSystem.filter(i => !i.SettingsEntityScope).length,
      customResourcesCount: props.AppResources?.length,
      customResourcesFieldsCount: appSpecs?.FieldAll.AppResources?.length,
    };

    return result;
  });

  /** Test if current types for settings/resources exist, otherwise they must be created before opening dialogs */
  #customTypesExist = computed(() => {
    const appSpecs = this.appSpecsLazy();
    return (!appSpecs)
      ? { settings: false, resources: false }
      : {
        settings: appSpecs.FieldAll.AppSettings != null,
        resources: appSpecs.FieldAll.AppResources != null,
      };
  });

  ngOnInit() {
    // Update dialog router when child a dialog was closesd
    this.#dialogRouter.doOnDialogClosed(() => this.refresh.update(v => ++v));
  }

  buttons = computed<Buttons>(() => {
    // if not ready, return a full object with empty values
    const ready = this.dialogSettings() != null;
    if (!ready) {
      const nothing: ButtonSpecs = { tooltip: '', url: '', count: null };
      return {
        topRowLabel: 'loading...',
        customSettingsType: '',
        customResourcesType: '',
        systemSettings: nothing,
        customSettings: nothing,
        customSettingsFields: nothing,
        systemResources: nothing,
        customResources: nothing,
        customResourcesFields: nothing,
        lightspeed: nothing,
      };
    }

    // From the current settings computed booleans containing the scope state
    // const isGlobal = !!this.isGlobal();
    // const isSite = !!this.isSite();
    const isApp = !!this.isApp();

    // The name of the top row, to use in the row label and tooltips
    const scopeName = this.dialogSettings().Context.App.SettingsScope;

    // The statistics of the entities - should later be simplified once code is improved @2pp
    const viewModel = this.#dataStatistics();

    const typeNames = eavConstants.contentTypes;
    const customSettingsType = isApp
      ? typeNames.settings
      : typeNames.customSettings;
    const customResourcesType = isApp
      ? typeNames.resources
      : typeNames.customResources;

    // Detect if the custom types exist
    const typesExist = this.#customTypesExist();

    return {
      topRowLabel: scopeName,
      customSettingsType: customSettingsType,
      customResourcesType: customResourcesType,
      systemSettings: {
        tooltip: `Edit ${scopeName} system settings`,
        url: this.appSystemSettingsUrl(),
        count: viewModel?.systemSettingsCount || null,
      },
      customSettings: {
        tooltip: `Edit ${scopeName} custom settings`,
        url: typesExist.settings
          ? this.appCustomSettingsUrl()
          : null,
        count: viewModel?.customSettingsCount || null,
      },
      customSettingsFields: {
        tooltip: `Configure fields of the custom ${scopeName} settings`,
        url: typesExist.settings
          ? this.urlToConfig(customSettingsType)
          : null,
        count: viewModel?.customSettingsFieldsCount || null,
      },
      systemResources: {
        tooltip: `Edit ${scopeName} system resources`,
        url: this.appSystemResourcesUrl(),
        count: viewModel?.systemResourcesCount || null,
      },
      customResources: {
        tooltip: `Edit ${scopeName} custom resources`,
        url: typesExist.resources
          ? this.appCustomResourcesUrl()
          : null,
        count: viewModel?.customResourcesCount || null,
      },
      customResourcesFields: {
        tooltip: `Edit ${scopeName} custom resources fields`,
        url: this.urlToConfig(customResourcesType),
        count: viewModel?.customResourcesFieldsCount || null,
      },
      lightspeed: {
        tooltip: `Edit ${scopeName} LightSpeed`,
        url: this.urlToGetLightSpeedLink(),
        count: viewModel?.appLightSpeedCount || null,
      },
    } satisfies Buttons;
  });

  #urlTo(url: string, queryParams?: { [key: string]: string }, errComponent?: string) {
    let newUrl = this.#dialogRouter.linkSubRoute(url);

    if (queryParams)
      newUrl += `?${new URLSearchParams(queryParams).toString()}`;
    if (errComponent)
      newUrl += `&errComponent=${errComponent}`;

    return newUrl;
  }

  // case eavConstants.contentTypes.systemSettings:
  // case eavConstants.contentTypes.systemResources:
  urlToEditSystem(staticName: string, systemSettingsScope?: Of<typeof SystemSettingsScopes>) {
    return computed(() => {
      const appSpecs = this.appSpecsLazy();
      if (!appSpecs)
        return '';

      const contentItems = staticName === eavConstants.contentTypes.systemSettings
        ? appSpecs.EntityLists.SettingsSystem
        : staticName === eavConstants.contentTypes.systemResources
          ? appSpecs.EntityLists.ResourcesSystem
          : staticName === eavConstants.contentTypes.settings || staticName === eavConstants.contentTypes.customSettings
            ? appSpecs.EntityLists.AppSettings
            : appSpecs.EntityLists.AppResources;
      const systemSettingsEntities = contentItems.filter(i =>
        systemSettingsScope === SystemSettingsScopes.App
          ? !i.SettingsEntityScope
          : i.SettingsEntityScope === SystemSettingsScopes.Site
      );
      if (systemSettingsEntities.length > 1) {
        return this.#urlTo('message/e', { error: 'AppAdmin.ErrorTooManyAppSettings', openUrl:"/data/System.App" }, staticName);
      }

      const systemSettingsEntity = systemSettingsEntities[0];
      return this.#urlTo(
        `edit/${convertFormToUrl({
          items: [
            systemSettingsEntity == null
              ? ItemIdHelper.newFromType(staticName, {
                ...(systemSettingsScope === SystemSettingsScopes.Site && {
                  SettingsEntityScope: SystemSettingsScopes.Site,
                }),
              })
              : ItemIdHelper.editId(systemSettingsEntity.Id),
          ],
        })}`
      );
    });
  }

  // case eavConstants.contentTypes.customSettings:
  // case eavConstants.contentTypes.customResources:
  urlToEditCustom(staticName: string) {
    const url = signal('');
    this.#contentItemsService.getAllPromise(staticName).then(contentItems => {
      if (contentItems.length > 1) {
        url.set(this.#urlTo('message/e', { error: 'AppAdmin.ErrorTooManyAppSettings', openUrl: "/data/System.App" }, staticName));
      } else {
        const customSettingsEntity = contentItems[0];
        url.set(this.#urlTo(
          `edit/${convertFormToUrl({
            items: [
              customSettingsEntity == null
                ? ItemIdHelper.newFromType(staticName)
                : ItemIdHelper.editId(customSettingsEntity.Id),
            ],
          })}`
        ));
      }
    });

    return url;
  }

  // case default:
  urlToEditDefault(staticName: string) {
    const url = signal('');
    this.#contentItemsService.getAllPromise(staticName).then(contentItems => {
      if (contentItems.length < 1) {
        url.set(this.#urlTo('message/e', { error: 'AppAdmin.ErrorNoAppSettings', openUrl: "/data/System.App" }, staticName));
      } else if (contentItems.length > 1) {
        url.set(this.#urlTo('message/e', { error: 'AppAdmin.ErrorTooManyAppSettings', openUrl: "/data/System.App" }, staticName));
      } else {
        url.set(this.#urlTo(
          `edit/${convertFormToUrl({
            items: [ItemIdHelper.editId(contentItems[0].Id)],
          })}`
        ));
      }
    });

    return url;
  }

  urlToGetLightSpeedLink(): string {
    return this.#urlTo(
      `edit/${convertFormToUrl(
        AppAdminHelpers.getLightSpeedEditParams(this.context.appId)
      )}`
    );
  }

  openSiteSettings() {
    const siteApp = this.dialogSettings().Context.Site.PrimaryApp;
    this.#dialogInNewWindowSvc.openAppAdministration(siteApp.ZoneId, siteApp.AppId, 'app');
  }

  openGlobalSettings() {
    const globalApp = this.dialogSettings().Context.System.PrimaryApp;
    this.#dialogInNewWindowSvc.openAppAdministration(globalApp.ZoneId, globalApp.AppId, 'app');
  }

  urlToConfig(staticName: string) {
    return this.#urlTo(`fields/${staticName}`);
  }

  urlToOpenPermissions() {
    return this.#urlTo(GoToPermissions.getUrlApp(this.context.appId));
  }

  urlToOpenLanguagePermissions(enabled: boolean) {
    if (enabled)
      return this.#urlTo('language-permissions');
    else
      return this.#urlTo('edit-language-permissions');
  }

  urlToAnalyze(part: Of<typeof AnalyzeParts>) {
    return this.#urlTo(`analyze/${part}`);
  }

  fixContentTypeIfNecessary(url: string, typeName: string, event: MouseEvent) {
    // If we have a url, everything is fine so we can just return and let the click happen
    if (url) return;

    event.preventDefault();
    event.stopPropagation();

    // Check server if the content-type exists
    this.#contentTypesSvc
      .retrieveContentTypesPromise(eavConstants.scopes.configuration.value)
      .then(contentTypes => {
        const contentTypeExists = contentTypes.some(ct => ct.Name === typeName);
        if (contentTypeExists) {
          // Open Edit dialog
          const url = (this.#urlTo(
            `edit/${convertFormToUrl({
              items: [ItemIdHelper.newFromType(typeName)],
            })}`
          ));
          if (url) {
            window.open(url, "_self");
            return;
          }
          else
            return;
        } else {
          const newContentType = {
            // StaticName: '',
            // NameId: '',
            Name: typeName,
            // Description: '',
            Scope: eavConstants.scopes.configuration.value,
            // ChangeStaticName: false,
            ChangeNameId: false,
            // NewStaticName: '',
            NewNameId: '',
          } as ContentTypeEdit;

          this.#contentTypesSvc
            .save(newContentType)
            .subscribe(success => {
              if (!success)
                return;
              // trigger refresh
              this.refresh.update(v => ++v);

              // Inform user
              alert('Created a new Content Type. Please try again 👍🏼.');
            });
          return false;
        }
      });
  }

  // 2025-01-21 2dm had to restore this functionality, keep this code till 2025-Q2 just in case
  // fixContentType(staticName: string, action: 'edit' | 'config') {
  //   this.#contentTypesSvc.retrieveContentTypes(eavConstants.scopes.configuration.value).subscribe(contentTypes => {
  //     const contentTypeExists = contentTypes.some(ct => ct.Name === staticName);
  //     if (contentTypeExists) {
  //       if (action === 'edit') {
  //         this.edit(staticName);
  //       } else if (action === 'config') {
  //         this.config(staticName);
  //       }
  //     } else {
  //       const newContentType = {
  //         StaticName: '',
  //         // NameId: '',
  //         Name: staticName,
  //         Description: '',
  //         Scope: eavConstants.scopes.configuration.value,
  //         // ChangeStaticName: false,
  //         ChangeNameId: false,
  //         // NewStaticName: '',
  //         NewNameId: '',
  //       } as ContentTypeEdit;
  //       this.#contentTypesSvc.save(newContentType).subscribe(success => {
  //         if (!success) return;

  //         if (action === 'edit') {
  //           this.edit(staticName);
  //         } else if (action === 'config') {
  //           this.config(staticName);
  //         }
  //       });
  //     }
  //   });
  // }
}

class TempDataStatistics {
  // Lightspeed
  appLightSpeedCount: number;

  systemSettingsCount: number;
  customSettingsCount: number;
  customSettingsFieldsCount: number;
  systemResourcesCount: number;
  customResourcesCount: number;
  customResourcesFieldsCount: number;
}

interface ButtonSpecs {
  /** Tooltip on the button */
  tooltip: string,
  /** url to open a dialog, or null if the content-type doesn't exist and requires pre-work */
  url: string,
  /** count of fields or entities */
  count: number,
}

interface Buttons {
  topRowLabel: string,
  customSettingsType: string,
  customResourcesType: string,
  systemSettings: ButtonSpecs,
  customSettings: ButtonSpecs,
  customSettingsFields: ButtonSpecs,
  systemResources: ButtonSpecs,
  customResources: ButtonSpecs,
  customResourcesFields: ButtonSpecs,
  lightspeed: ButtonSpecs,
}
