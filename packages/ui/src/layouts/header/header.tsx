/* eslint-disable react/require-default-props */
import { AvatarMenu, IAvatarMenuItem, SearchBar } from '@/molecules';
import { Box, Group, Portal, Title } from '@mantine/core';
import { spotlight } from '@mantine/spotlight';
import { FC, ReactNode, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import styles from './header.module.css';

const container = document.createElement('div');
const containerId = '#hm-overlay-header';
container.id = containerId;

interface IHeader {
  moduleName: string;
  modulePath?: string;
  imageSrc?: string;
  // who is signed in, at the top of the avatar's menu
  userName?: string;
  userEmail?: string;
  offset?: number;
  // the app's logo before the title, on phones, where the sidebar is hidden
  logo?: ReactNode;
  // the entries of the menu that the avatar opens, after the light/dark switch
  avatarMenu?: IAvatarMenuItem[];
  // what the app adds before the avatar, such as its notifications
  headerActions?: ReactNode;
}

const Header: FC<IHeader> = (props) => {
  const {
    moduleName,
    modulePath,
    imageSrc,
    userName,
    userEmail,
    offset = 0,
    logo,
    avatarMenu,
    headerActions
  } = props;
  const location = useLocation();

  useEffect(() => {
    document.body.appendChild(container);
    return () => document.getElementById(containerId)?.remove();
    // `container` is a module-scope value, not reactive state, so it is not a
    // valid dependency — this effect is mount/unmount only.
  }, []);

  // Link back to the module's page only from a page below it (/tables/transactions under /tables).
  const isLink =
    Boolean(modulePath) &&
    location.pathname !== modulePath &&
    location.pathname.startsWith(
      modulePath?.endsWith('/') ? modulePath : `${modulePath}/`
    );

  return (
    <Portal target={container}>
      <Box component="header" className={styles.header}>
        <Group gap="sm" wrap="nowrap">
          {logo && <Box className={styles.logo}>{logo}</Box>}
          <Title size="h1" mod={{ link: isLink }} className={styles.title}>
            {isLink && modulePath ? (
              <Link to={modulePath} className={styles.titleLink}>
                {moduleName}
              </Link>
            ) : (
              moduleName
            )}
          </Title>
        </Group>
        <Box className={styles.featureBar}>
          <SearchBar
            className={styles.searchBar}
            onClick={() => spotlight.open()}
          />
          {headerActions}
          <AvatarMenu
            imageSrc={imageSrc}
            name={userName}
            email={userEmail}
            items={avatarMenu}
          />
        </Box>
      </Box>
    </Portal>
  );
};

export default Header;
