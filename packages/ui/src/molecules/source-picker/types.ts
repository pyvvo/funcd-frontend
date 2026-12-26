import { MantineColor } from '@mantine/core';
import { TablerIcon } from '@tabler/icons-react';
import { ReactNode } from 'react';

/** Why the picker does not take a file: its format, or its size */
export type FileRefusalType = 'format' | 'size';

/** A file of this computer, alone or in a folder */
export interface IPickedFile {
  file: File;
  /** Where it was in the folder it came from, or its name */
  path: string;
  /** Set when the picker does not take it: the app says so, and leaves it */
  refused?: FileRefusalType;
}

/** A source other than this computer, such as a cloud drive */
export interface ISourcePickerSource {
  key: string;
  label: string;
  icon: TablerIcon;
  /** Its state, under its label */
  status?: string;
  color?: MantineColor;
  /** What the picker shows once the source is opened */
  content?: ReactNode;
  /** Called in the click itself, so that it can open a sign-in window */
  onClick?: () => void;
}

/** A file the app was given, and what became of it */
export interface ISourcePickerFile {
  path: string;
  status: string;
  color: MantineColor;
  /** What completes its state, such as why it was left */
  detail?: string;
}
