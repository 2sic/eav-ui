/** Interface to store navigation object to configure menus */
export interface NavItem {
  name: string;
  path: string;
  icon: string;
  eavTooltip: string;
  child?: NavItem[];

  /**
   * Optional feature name to indicate if the feature is not active.
   */
  featureRequired?: string;
}
