import {
  ActionIcon,
  ActionIconProps,
  useComputedColorScheme,
  useMantineColorScheme
} from '@mantine/core';
import { IconMoonStars, IconSun } from '@tabler/icons-react';
import { FC } from 'react';

const ToggleThemeMode: FC<ActionIconProps> = (props) => {
  const { setColorScheme } = useMantineColorScheme();
  // the theme on screen, also when the app follows the system's
  const computedColorScheme = useComputedColorScheme('light', {
    getInitialValueInEffect: true
  });

  const isDark = computedColorScheme === 'dark';

  return (
    <ActionIcon
      variant="default"
      mx="xs"
      onClick={() => setColorScheme(isDark ? 'light' : 'dark')}
      size={30}
      {...props}>
      {isDark ? <IconSun size={16} /> : <IconMoonStars size={16} />}
    </ActionIcon>
  );
};

export default ToggleThemeMode;
