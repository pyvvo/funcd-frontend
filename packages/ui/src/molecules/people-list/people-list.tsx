import { FormProps } from '@/types';
import {
  Box,
  Button,
  CopyButton,
  Group,
  Stack,
  StackProps,
  Text
} from '@mantine/core';
import { IconCheck, IconCopy, IconMail, IconPlus } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { FC, useCallback, useRef, useState } from 'react';
import { TimeAgoCell } from '../data-grid';
import InviteForm from './invite-form';
import styles from './people-list.module.css';
import PersonMenu from './person-menu';
import PersonRow, { PersonAvatar } from './person-row';
import {
  IInviteValues,
  IPerson,
  IPersonInvitation,
  IPersonRole,
  IRemovedPerson
} from './types';

export interface IPeopleList extends StackProps {
  people: IPerson[];
  /** The roles to choose from: the first one is proposed for an invitation */
  roles?: IPersonRole[];
  invitations?: IPersonInvitation[];
  removed?: IRemovedPerson[];
  /** The address to give the invited people, which a button copies */
  inviteLink?: string;
  /** Makes the invitation. A refusal goes under its field with
   *  `form.setError`, and the form stays open */
  onInvite?: (
    values: IInviteValues,
    form: FormProps<IInviteValues>
  ) => Promise<void>;
  onRoleChange?: (person: IPerson, role: string) => void;
  onRemove?: (person: IPerson) => void;
  onRestore?: (person: IRemovedPerson) => void;
  onRevoke?: (invitation: IPersonInvitation) => void;
}

const nameOf = ({ name, email }: Pick<IPerson, 'name' | 'email'>) =>
  name || email || 'No name';

// The people who have access, those who were invited, and those who were
// removed. An action shows only when the app gives its function: without any,
// the list only tells who is there. To invite is a reactive form, whose fields
// the app registers: `text` and `select`.
const PeopleList: FC<IPeopleList> = (props) => {
  const {
    people,
    roles = [],
    invitations = [],
    removed = [],
    inviteLink,
    onInvite,
    onRoleChange,
    onRemove,
    onRestore,
    onRevoke,
    ...rest
  } = props;
  const [isInviting, setIsInviting] = useState(false);
  const inviteRef = useRef<HTMLButtonElement>(null);

  const labelOf = (role?: string) =>
    roles.find(({ value }) => value === role)?.label ?? role;
  const canChangeRole = !!onRoleChange && roles.length > 1;
  const canManage = canChangeRole || !!onRemove;

  const handleClose = useCallback(() => {
    setIsInviting(false);
    // back where the form was opened, once the button is there again
    setTimeout(() => inviteRef.current?.focus());
  }, []);

  return (
    <Stack gap="lg" className={styles.root} {...rest}>
      <Stack gap="xs">
        <Group justify="space-between" wrap="nowrap" mih={30}>
          <Text fw={600}>
            {people.length} {people.length === 1 ? 'person' : 'people'}
          </Text>
          {onInvite && !isInviting && (
            <Button
              ref={inviteRef}
              size="xs"
              leftSection={<IconPlus size={16} />}
              onClick={() => setIsInviting(true)}>
              Invite
            </Button>
          )}
        </Group>
        {onInvite && isInviting && (
          <InviteForm roles={roles} onInvite={onInvite} onClose={handleClose} />
        )}
        <Box component="ul" className={styles.list}>
          {people.map((person) => (
            <PersonRow
              key={person.id}
              avatar={
                <PersonAvatar name={person.name} imageSrc={person.imageSrc} />
              }
              title={nameOf(person)}
              mark={person.isYou ? '(you)' : undefined}
              detail={person.name && person.email}
              role={labelOf(person.role)}>
              {/* their role stays in line with the others */}
              {canManage && person.isYou && <Box w={28} flex="none" />}
              {canManage && !person.isYou && (
                <PersonMenu
                  name={nameOf(person)}
                  email={person.name && person.email}
                  role={person.role}
                  roles={roles}
                  onRoleChange={
                    canChangeRole
                      ? (role) => onRoleChange(person, role)
                      : undefined
                  }
                  onRemove={onRemove && (() => onRemove(person))}
                />
              )}
            </PersonRow>
          ))}
        </Box>
      </Stack>
      {invitations.length > 0 && (
        <Box component="section">
          <Text component="h3" size="sm" c="dimmed">
            Invitations
          </Text>
          <Box component="ul" className={styles.list}>
            {invitations.map((invitation) => {
              const { id, email, role, expiresAt } = invitation;
              const isOver = !!expiresAt && dayjs().isAfter(expiresAt);
              const link = isOver ? undefined : inviteLink;
              return (
                <PersonRow
                  key={id}
                  avatar={
                    <PersonAvatar isAway>
                      <IconMail size={18} />
                    </PersonAvatar>
                  }
                  title={email}
                  detail={
                    <>
                      {labelOf(role)}
                      {role && expiresAt && ' · '}
                      {expiresAt && (isOver ? 'Expired ' : 'Expires ')}
                      {expiresAt && (
                        <TimeAgoCell date={expiresAt} ff="text" fz="xs" />
                      )}
                    </>
                  }>
                  <Box
                    className={styles.actions}
                    mod={{ two: !!link && !!onRevoke }}>
                    {link && (
                      <CopyButton value={link} timeout={2000}>
                        {({ copied, copy }) => (
                          <Button
                            size="xs"
                            variant="subtle"
                            leftSection={
                              copied ? (
                                <IconCheck size={16} />
                              ) : (
                                <IconCopy size={16} />
                              )
                            }
                            onClick={copy}>
                            {copied ? 'Copied' : 'Copy link'}
                          </Button>
                        )}
                      </CopyButton>
                    )}
                    {onRevoke && (
                      <Button
                        size="xs"
                        variant="subtle"
                        mod={{ color: 'alert' }}
                        aria-label={`Revoke the invitation of ${email}`}
                        onClick={() => onRevoke(invitation)}>
                        Revoke
                      </Button>
                    )}
                  </Box>
                </PersonRow>
              );
            })}
          </Box>
        </Box>
      )}
      {removed.length > 0 && (
        <Box component="section">
          <Text component="h3" size="sm" c="dimmed">
            Removed
          </Text>
          <Box component="ul" className={styles.list}>
            {removed.map((person) => (
              <PersonRow
                key={person.id}
                avatar={<PersonAvatar name={person.name} isAway />}
                title={nameOf(person)}
                detail={
                  person.removedAt && (
                    <>
                      Removed{' '}
                      <TimeAgoCell date={person.removedAt} ff="text" fz="xs" />
                    </>
                  )
                }>
                {onRestore && (
                  <Button
                    size="xs"
                    variant="subtle"
                    aria-label={`Restore ${nameOf(person)}`}
                    onClick={() => onRestore(person)}>
                    Restore
                  </Button>
                )}
              </PersonRow>
            ))}
          </Box>
        </Box>
      )}
    </Stack>
  );
};

export default PeopleList;
