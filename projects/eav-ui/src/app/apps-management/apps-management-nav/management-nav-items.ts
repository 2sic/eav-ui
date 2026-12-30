import { NavItem } from "../../shared/models/nav-item.model";

export const AppsManagementNavItems: NavItem[] = [
  {
    name: 'System', path: 'system', icon: 'settings', eavTooltip: 'System Info', child: [
      { name: 'Register', path: 'registration', icon: 'how_to_reg', eavTooltip: 'Register this System on 2sxc Patrons' },
    ]
  },
  { name: 'Apps', path: 'list', icon: 'star', eavTooltip: 'Apps' },
  { name: 'Languages', path: 'languages', icon: 'translate', eavTooltip: 'Languages' },
  { name: 'Extensions / Features', path: 'license', icon: 'tune', eavTooltip: 'Extensions and Features' },
];
