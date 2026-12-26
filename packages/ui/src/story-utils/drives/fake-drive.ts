import { IStoryDrive, IStoryDriveFile } from './types';

// A folder holds others, and files with their content.
interface IFolder {
  [name: string]: IFolder | string;
}

const root: IFolder = {
  Documents: {
    'Lab results': { 'march.pdf': 'Glucose 5.1' },
    Statements: {
      '2025': { 'december.pdf': 'Rent -950', 'export.csv': 'date;amount' },
      '2026': { 'export.csv': 'date;amount', 'january.pdf': 'Rent -950' },
      'notes.docx': 'To sort'
    }
  },
  Pictures: { 'garden.jpg': '…', 'sea.jpg': '…' }
};

// as slow as a real one
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// a folder's ID is its path
const folderAt = (id = '') =>
  id
    .split('/')
    .filter(Boolean)
    .reduce((folder, name) => folder[name] as IFolder, root);

const filesIn = (folder: IFolder, parent = ''): IStoryDriveFile[] =>
  Object.entries(folder).flatMap(([name, held]) => {
    if (typeof held !== 'string') return filesIn(held, `${parent}${name}/`);
    const download = async () => {
      await wait(400);
      return new Blob([held]);
    };
    return [{ path: `${parent}${name}`, download }];
  });

// A drive in memory, to try the whole way without an account.
export const fakeDrive: IStoryDrive = {
  connect: async () => {
    await wait(800);
    return 'demo@example.com';
  },
  disconnect: () => {},
  loadItems: async (folderId) => {
    await wait(300);
    return Object.entries(folderAt(folderId)).map(([name, held]) => ({
      id: folderId ? `${folderId}/${name}` : name,
      name,
      isFolder: typeof held !== 'string'
    }));
  },
  loadFiles: async (folderId) => {
    await wait(600);
    return filesIn(folderAt(folderId));
  }
};
