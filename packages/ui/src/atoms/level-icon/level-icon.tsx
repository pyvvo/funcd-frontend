import { ThemeIcon } from '@mantine/core';
import { IconAlertTriangle, IconInfoCircle } from '@tabler/icons-react';
import { FC } from 'react';

export type LevelType = 'info' | 'warning' | 'danger';

const levelIcons = {
  danger: { color: 'red', Icon: IconAlertTriangle },
  warning: { color: 'orange', Icon: IconAlertTriangle },
  info: { color: 'blue', Icon: IconInfoCircle }
} satisfies Record<LevelType, { color: string; Icon: typeof IconInfoCircle }>;

interface ILevelIcon {
  level: LevelType;
}

/** How serious something is, in front of what says it. */
const LevelIcon: FC<ILevelIcon> = (props) => {
  const { level } = props;
  const { color, Icon } = levelIcons[level];

  return (
    <ThemeIcon variant="light" color={color} radius="md" aria-label={level}>
      <Icon size={16} />
    </ThemeIcon>
  );
};

export default LevelIcon;
