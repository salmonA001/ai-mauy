import { Outlet, useLocation } from 'react-router-dom';
import { cx } from '../../lib/cx';
import { createPersistentStore, useStore } from '../../lib/store';
import { breakpoints, useMediaQuery } from '../../lib/useMediaQuery';
import styles from './AppShell.module.css';
import { MobileTabBar, MobileTopBar } from './MobileBars';
import { Sidebar } from './Sidebar';

const collapsedStore = createPersistentStore('sidebarCollapsed', false);

/**
 * Desktop (≥1200): sidebar, collapsible to a rail.
 * Tablet (768–1199): always a rail.
 * Mobile (<768): top bar + bottom tab bar; the tutor screen is immersive and brings its own header.
 */
export function AppShell() {
  const { pathname } = useLocation();
  const collapsed = useStore(collapsedStore);
  const isMobile = useMediaQuery(breakpoints.mobile);
  const isWide = useMediaQuery(breakpoints.wide);
  const section = pathname.split('/')[1];
  const immersive = section === 'tutor';
  const rail = collapsed || !isWide;

  return (
    <div className={cx(rail && styles.rail, immersive && styles.immersive)}>
      {!isMobile && <Sidebar rail={rail} onToggle={isWide ? () => collapsedStore.set((c) => !c) : undefined} />}
      {isMobile && !immersive && <MobileTopBar />}
      <main className={styles.main}>
        <div key={section} className={styles.view}>
          <Outlet />
        </div>
      </main>
      {isMobile && !immersive && <MobileTabBar />}
    </div>
  );
}
