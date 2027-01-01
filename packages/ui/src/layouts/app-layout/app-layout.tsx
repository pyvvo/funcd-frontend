import { IAvatarMenuItem } from '@/molecules';
import { Box, Grid, useMantineTheme } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { FC, ReactNode, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { BottomBar } from '../bottom-bar';
import { Header } from '../header';
import { ScrollBox, WindowScrollbar } from '../scroll-box';
import { SideBar } from '../sidebar';
import { IModuleLink } from '../types';
import styles from './app-layout.module.css';

interface headerMatch {
  matchPath: string;
  label: string;
}
interface ILayout {
  modules: IModuleLink[];
  imageSrc: string;
  // who is signed in, at the top of the avatar's menu
  userName?: string;
  userEmail?: string;
  offset: number;
  withHeader?: boolean;
  headerMatches?: headerMatch[];
  // the app's logo: at the top of the sidebar, and before the title on phones
  logo?: ReactNode;
  // the entries of the menu that the header's avatar opens, after the light/dark
  // switch
  avatarMenu?: IAvatarMenuItem[];
  // what the app adds to the header, before the avatar: its notifications
  headerActions?: ReactNode;
  // the page scrolls inside its content, not the window: the header and the
  // sidebar stay, and no scrollbar moves them. Phones keep the window's scroll
  withContentScroll?: boolean;
  // with it, where the content's scrollbar is: `beside` the content, which gives
  // it a column, the default; `over` its margin, thin; or `none`. The last two
  // fade the edges where there is more to see. Phones: the window's scrollbar,
  // which shows only while the page scrolls
  contentScrollbar?: 'beside' | 'over' | 'none';
}

const AppLayout: FC<ILayout> = (props) => {
  const {
    modules,
    imageSrc,
    userName,
    userEmail,
    offset,
    withHeader = true,
    headerMatches,
    logo,
    avatarMenu,
    headerActions,
    withContentScroll = false,
    contentScrollbar = 'beside',
    ...rest
  } = props;
  const location = useLocation();
  const [moduleName, setModuleName] = useState('');
  const [modulePath, setModulePath] = useState<string>();
  const theme = useMantineTheme();
  const isLaptop = useMediaQuery(`(min-width: ${theme.breakpoints.sm})`);

  useEffect(() => {
    const match = headerMatches?.find(({ matchPath }) =>
      location.pathname.startsWith(matchPath)
    );

    if (match) {
      setModuleName(match.label);
      setModulePath(match.matchPath);
    } else {
      const fallback = modules.find((link) => link.to === location.pathname);
      setModuleName(fallback?.label ?? '');
      setModulePath(fallback?.to);
    }
  }, [location.pathname, headerMatches, modules]);

  return (
    <Box
      className={styles.root}
      mod={{
        'content-scroll': withContentScroll,
        'content-scrollbar': contentScrollbar
      }}
      {...rest}>
      {withContentScroll && !isLaptop && contentScrollbar !== 'beside' && (
        <WindowScrollbar scrollbar={contentScrollbar} />
      )}
      <Grid>
        {withHeader && (
          <Grid.Col className={styles.headerParent}>
            <Header
              moduleName={moduleName}
              modulePath={modulePath}
              imageSrc={imageSrc}
              userName={userName}
              userEmail={userEmail}
              offset={isLaptop ? 80 : undefined}
              logo={logo}
              avatarMenu={avatarMenu}
              headerActions={headerActions}
            />
          </Grid.Col>
        )}
        <Grid.Col span="content">
          {isLaptop ? (
            <SideBar modules={modules} logo={logo} />
          ) : (
            <BottomBar modules={modules} visible />
          )}
        </Grid.Col>
        <Grid.Col
          span="auto"
          mod={{
            header: !withHeader,
            'under-header': withHeader
          }}
          className={styles.mainParent}>
          <Box component="main" className={styles.main}>
            <ScrollBox>
              <Outlet />
            </ScrollBox>
          </Box>
        </Grid.Col>
      </Grid>
    </Box>
  );
};

export default AppLayout;
