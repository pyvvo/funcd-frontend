import { MantineColor, Text, ThemeIcon, UnstyledButton } from '@mantine/core';
import { TablerIcon } from '@tabler/icons-react';
import { FC } from 'react';
import styles from './source-picker.module.css';

interface IPickerTile {
  label: string;
  icon: TablerIcon;
  status?: string;
  color?: MantineColor;
  disabled?: boolean;
  autoFocus?: boolean;
  onClick: () => void;
}

// A source to pick: its icon over its label, and its state under them.
const PickerTile: FC<IPickerTile> = (props) => {
  const { label, icon: Icon, status, color = 'dimmed', ...rest } = props;

  return (
    <UnstyledButton className={styles.tile} {...rest}>
      <ThemeIcon
        variant="light"
        size={56}
        radius="lg"
        className={styles.tileIcon}>
        <Icon size={26} stroke={1.5} />
      </ThemeIcon>
      <Text size="sm" lh={1.3}>
        {label}
      </Text>
      {status && (
        <Text size="xs" lh={1.3} c={color}>
          {status}
        </Text>
      )}
    </UnstyledButton>
  );
};

export default PickerTile;
