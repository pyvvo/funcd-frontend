import { IDriveItem } from '@/molecules';

export interface IStoryDriveFile {
  // from the folder it was asked for, such as `2026/export.csv`
  path: string;
  download: () => Promise<Blob>;
}

// What the stories need of a drive; an app's back end does it in their place.
export interface IStoryDrive {
  // gives the account
  connect: () => Promise<string>;
  disconnect: () => void;
  loadItems: (folderId?: string) => Promise<IDriveItem[]>;
  // every file of a folder and of the folders inside it
  loadFiles: (folderId: string) => Promise<IStoryDriveFile[]>;
}
