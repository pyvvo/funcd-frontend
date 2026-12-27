/** Where a drive's connection is, and whether its folders are being read */
export type DriveStatusType =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'syncing';

export interface IDriveItem {
  id: string;
  name: string;
  isFolder: boolean;
}

/** A folder of a drive, with its path from the top, such as `Documents/2026` */
export interface IDriveFolder {
  id: string;
  path: string;
  /** Why it is not read, such as a folder that is no longer there */
  error?: string;
}
