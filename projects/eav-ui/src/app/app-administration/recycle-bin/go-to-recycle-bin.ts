export class GoToRecycleBin {
  static route = 'recycle-bin';

  static featureId = 'EntityUndelete';

  static routeDefinition(part: string) {
    return {
      name: 'Recycle Bin',
      icon: 'delete',
      svgIcon: false,
      path: `${part}-${GoToRecycleBin.route}`,
      eavTooltip: 'Recycle Bin to undelete data',
      featureRequired: GoToRecycleBin.featureId,
    };
  }
}