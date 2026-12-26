import { Image, NavLink, Stack, Text, TextInput } from '@mantine/core';
import {
  IconBuildingBank,
  IconChevronRight,
  IconSearch
} from '@tabler/icons-react';
import { FC, useEffect, useState } from 'react';
import SourceList from '../source-picker/source-list';
import { IBank } from './types';

interface IBankList {
  loadBanks: () => Promise<IBank[]>;
  onChoose: (bank: IBank) => void;
}

// Without case nor accents, as people type them.
const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

// The banks to choose from, found by a part of their name.
const BankList: FC<IBankList> = (props) => {
  const { loadBanks, onChoose } = props;
  const [banks, setBanks] = useState<IBank[]>();
  const [failure, setFailure] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState('');

  useEffect(() => {
    let isCurrent = true;
    setFailure(undefined);
    loadBanks().then(
      (loaded) => isCurrent && setBanks(loaded),
      (error: unknown) =>
        isCurrent && setFailure(error instanceof Error ? error.message : '')
    );
    return () => {
      isCurrent = false;
    };
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  const found = (banks ?? []).filter(({ name }) =>
    plain(name).includes(plain(search.trim()))
  );

  return (
    <Stack gap="xs">
      <TextInput
        size="sm"
        aria-label="Search a bank"
        placeholder="Search a bank"
        leftSection={<IconSearch size={16} />}
        value={search}
        onChange={(event) => setSearch(event.currentTarget.value)}
      />
      <SourceList
        isLoading={!banks}
        failure={failure}
        failureTitle="Could not load the banks"
        onRetry={() => setAttempt(attempt + 1)}>
        {found.map((bank) => (
          <NavLink
            key={`${bank.country}/${bank.name}`}
            component="button"
            label={bank.name}
            leftSection={
              bank.logo ? (
                <Image
                  src={bank.logo}
                  alt=""
                  w={22}
                  h={22}
                  fit="contain"
                  loading="lazy"
                />
              ) : (
                <IconBuildingBank size={22} stroke={1.5} />
              )
            }
            rightSection={<IconChevronRight size={16} stroke={1.5} />}
            onClick={() => onChoose(bank)}
          />
        ))}
        {found.length === 0 && (
          <Text size="sm" c="dimmed" p="sm">
            No bank found
          </Text>
        )}
      </SourceList>
    </Stack>
  );
};

export default BankList;
