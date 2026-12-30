import { GoToDevRest } from '../../dev-rest/go-to-dev-rest';
import { eavConstants } from '../../shared/constants/eav.constants';
import { NavItem } from "../../shared/models/nav-item.model";
import { GoToCopilot } from '../copilot/go-to-copilot';
import { GoToRecycleBin } from '../recycle-bin/go-to-recycle-bin';

export const AppAdminMenu: NavItem[] = [
  { name: 'App Info', path: 'home', icon: 'info', eavTooltip: 'App Info' },
  {
    name: 'Data', path: `data/${eavConstants.scopes.default.value}`, icon: 'menu', eavTooltip: 'Data / Content',
    child: [
      GoToCopilot.routeDefinition('data'),
      GoToDevRest.routeDataDefinition,
      GoToRecycleBin.routeDefinition('data'),
    ]
  },
  {
    name: 'Queries',
    path: 'queries',
    icon: 'filter_list',
    eavTooltip: 'Queries / Visual Query Designer',
    child: [
      GoToDevRest.routeQueryDefinition,
    ]
  },
  {
    name: 'Views',
    path: 'views',
    icon: 'layers',
    eavTooltip: 'Views / Templates',
    child: [
      GoToCopilot.routeDefinition('views'),
    ]
  },
  {
    name: 'App Extensions',
    path: 'extensions',
    icon: 'extension',
    eavTooltip: 'App Extensions',
  },
  {
    name: 'Web API', path: 'web-api', icon: 'offline_bolt', eavTooltip: 'WebApi',
    child: [
      GoToCopilot.routeDefinition('webApi'),
      {
        ...GoToDevRest.routeWebApiDefinition,
        eavTooltip: 'Rest-Api Queries'
      },
    ]
  },
  {
    name: 'App',
    path: 'app',
    icon: 'settings_applications',
    eavTooltip: 'App Settings',
  },
  {
    name: 'Import/Export',
    path: 'import-export',
    icon: 'cloud_sync',
    eavTooltip: 'Import Export',
    child: [
      {
        name: 'Export App',
        path: 'export-app',
        icon: 'deployed_code_update',
        eavTooltip: 'Export this entire App'
      },
      {
        name: 'Data Bundles (beta)',
        path: 'data-bundles',
        icon: 'dataset',
        eavTooltip: 'Data Bundles'
      },
      {
        name: 'Export Parts',
        path: 'export-parts',
        icon: 'cloud_download',
        eavTooltip: 'Export parts of this App'
      },
      {
        name: 'Import Parts',
        path: 'import-parts',
        icon: 'cloud_upload',
        eavTooltip: 'Import parts of this App'
      },
      {
        name: 'App-State Git Sync',
        path: 'app-state',
        icon: 'sync',
        eavTooltip: 'App-State Versioning'
      },
    ]
  },
];
