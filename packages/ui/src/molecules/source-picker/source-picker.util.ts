import { FileRefusalType, IPickedFile } from './types';

// `.DS_Store`, or anything in a folder such as `.git`.
const isHidden = (path: string) =>
  path.split('/').some((segment) => segment.startsWith('.'));

const extensionOf = (path: string) =>
  /\.([^./]+)$/.exec(path)?.[1].toLowerCase() ?? '';

const readEntries = (reader: FileSystemDirectoryReader) =>
  new Promise<FileSystemEntry[]>((resolve, reject) => {
    reader.readEntries(resolve, reject);
  });

// A dropped file, or every file of a dropped folder.
const filesOf = async (entry: FileSystemEntry): Promise<IPickedFile[]> => {
  if (entry.isFile) {
    const file = await new Promise<File>((resolve, reject) => {
      (entry as FileSystemFileEntry).file(resolve, reject);
    });
    return [{ file, path: entry.fullPath.replace(/^\//, '') }];
  }
  const reader = (entry as FileSystemDirectoryEntry).createReader();
  const files: IPickedFile[] = [];
  // a reader answers at most 100 entries a call, and none at the end
  for (
    let entries = await readEntries(reader);
    entries.length > 0;
    entries = await readEntries(reader)
  ) {
    for (const one of entries) files.push(...(await filesOf(one)));
  }
  return files;
};

export const droppedFiles = async (
  items: DataTransferItemList,
  withFolders: boolean
) => {
  // read before the first wait: the browser empties the list after the event
  const entries = [...items]
    .map((item) => item.webkitGetAsEntry())
    .filter((entry) => entry !== null)
    .filter((entry) => withFolders || entry.isFile);
  return (await Promise.all(entries.map(filesOf))).flat();
};

export const chosenFiles = (files: FileList): IPickedFile[] =>
  [...files].map((file) => ({
    file,
    path: file.webkitRelativePath || file.name
  }));

// The files to hand to the app: hidden ones are left out, and each one the
// picker does not take is marked, so that the app can say why.
export const checkedFiles = (
  files: IPickedFile[],
  formats: string[],
  maxSize = Infinity
): IPickedFile[] => {
  const refusalOf = ({ file, path }: IPickedFile): FileRefusalType | null => {
    if (formats.length > 0 && !formats.includes(extensionOf(path))) {
      return 'format';
    }
    return file.size > maxSize ? 'size' : null;
  };
  return files
    .filter((one) => !isHidden(one.path))
    .map((one) => {
      const refused = refusalOf(one);
      return refused ? { ...one, refused } : one;
    });
};

const sizeText = (bytes: number) =>
  bytes < 1_000_000
    ? `${Math.round(bytes / 1000)} KB`
    : `${Number((bytes / 1_000_000).toFixed(1))} MB`;

// What it takes, such as `CSV, PDF · 50 MB each`.
export const limitsText = (formats: string[], maxSize?: number) =>
  [
    formats.map((format) => format.toUpperCase()).join(', '),
    maxSize ? `${sizeText(maxSize)} each` : ''
  ]
    .filter(Boolean)
    .join(' · ');

// What to do first. A phone has nothing to drop.
export const invitationText = (
  isTouch: boolean,
  withFolders: boolean,
  withSources: boolean
) => {
  if (isTouch) return withSources ? 'Pick files or a source' : 'Pick files';
  const drop = withFolders ? 'Drop files or folders here' : 'Drop files here';
  return withSources ? `${drop}, or pick a source` : drop;
};
