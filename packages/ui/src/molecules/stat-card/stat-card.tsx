import { Box, Group, MantineColor, Text, ThemeIcon } from '@mantine/core';
import { FC, ReactNode } from 'react';
import styles from './stat-card.module.css';

interface IStatCard {
  label: string;
  value: string;
  hint?: ReactNode;
  color?: MantineColor;
  icon?: ReactNode;
  /** Shown on the left of the icon, such as a badge that says what the value is */
  sign?: ReactNode;
  /** Drawn under the label instead of the value and the hint */
  children?: ReactNode;
}

// A number tile: its label, the value, and an optional hint under it, or its
// own body under the label.
const StatCard: FC<IStatCard> = (props) => {
  const {
    label,
    value,
    hint,
    color = 'primary',
    icon,
    sign,
    children,
    ...rest
  } = props;

  return (
    <Box p="md" className={styles.root} {...rest}>
      <Group justify="space-between" wrap="nowrap" gap="xs">
        <Text c="dimmed" fw={700} size="xs" tt="uppercase">
          {label}
        </Text>
        <Group gap="xs" wrap="nowrap">
          {sign}
          {icon && (
            <ThemeIcon variant="light" color={color} size="md" radius="md">
              {icon}
            </ThemeIcon>
          )}
        </Group>
      </Group>
      {children ?? (
        <>
          <Text className={styles.value} fw={700}>
            {value}
          </Text>
          {hint && (
            <Text component="div" c="dimmed" size="sm">
              {hint}
            </Text>
          )}
        </>
      )}
    </Box>
  );
};

export default StatCard;
