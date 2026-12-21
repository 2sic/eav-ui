import { MetadataItemShort } from '../../metadata';
import { EditInfo } from '../../shared/models/edit-info';
import { PermissionsCount } from './permissions-count.model';

export interface ContentType {
  // Description: string;

  /** Amount of fields. */
  Fields: number;
  Id: number;
  Items: number;
  Label: string;
  Metadata: MetadataItemShort[];
  Properties?: ContentTypeProperties;
  Name: string;
  Permissions: PermissionsCount;
  Scope: string;
  SharedDefId: number;
  // /**
  //  * @deprecated use NameId instead
  //  */
  // StaticName: string;
  
  /** New 18.02 replaces staticName */
  NameId: string;

  // UsesSharedDef: boolean; // 2022-01-04 2dm disabled, as we're now using the EditInfo.ReadOnly instead
  EditInfo: EditInfo;
  _compareLabel?: string;

  /** Title field, so the table can find/show the title columns */
  TitleField: string;
}

export interface ContentTypeProperties {
  Id: number;
  Description: string;
  EditInstructions: string;
  Icon: string;
  Label: string;
  Link: string;
  ListInstructions: string;
  Notes: string;
  Title: string;
}

export interface ContentTypeEdit extends ContentType {
  ChangeNameId: boolean;
  NewNameId: string;
  // TODO: @2pp - you can't just rename these properties, they are sent to the server for saving
  // you just renamed them without a task to do it :(
  // pls discuss w/2dm
  // ChangeStaticName: boolean;
  // NewStaticName: string;
  // ChangeNameId: boolean;
  // NewNameId: string;
}
