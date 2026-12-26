import { Button, Group, Text } from '@mantine/core';
import { IconArrowLeft, IconPlus, TablerIcon } from '@tabler/icons-react';
import { FC } from 'react';

interface IPickerHeader {
  title: string;
  icon?: TablerIcon;
  onAdd?: () => void;
  onBack?: () => void;
}

// The panel's top line: what it shows, and the way to another of its views.
const PickerHeader: FC<IPickerHeader> = (props) => {
  const { title, icon: Icon, onAdd, onBack } = props;

  return (
    <Group justify="space-between" wrap="nowrap" w="100%" mih={30}>
      <Group gap="xs" wrap="nowrap">
        {Icon && <Icon size={22} stroke={1.5} />}
        <Text fw={600}>{title}</Text>
      </Group>
      {onAdd && (
        <Button
          variant="subtle"
          size="xs"
          leftSection={<IconPlus size={16} />}
          onClick={onAdd}>
          Add files
        </Button>
      )}
      {onBack && (
        <Button
          // the button that led here is gone, and the focus with it
          autoFocus
          variant="subtle"
          size="xs"
          leftSection={<IconArrowLeft size={16} />}
          onClick={onBack}>
          Back
        </Button>
      )}
    </Group>
  );
};

export default PickerHeader;
