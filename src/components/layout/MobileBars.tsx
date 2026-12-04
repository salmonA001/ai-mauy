import { Link, NavLink } from 'react-router-dom';
import { useProfile } from '../../data/profile';
import { Logo } from '../Logo';
import { Avatar } from '../ui/Avatar';
import styles from './MobileBars.module.css';
import { navItems } from './navigation';
import { UserMenu } from './UserMenu';

export function MobileTopBar() {
  const profile = useProfile();
  return (
    <header className={styles.topBar}>
      <Link to="/" aria-label="Muay Tutor หน้าหลัก">
        <Logo />
      </Link>
      <UserMenu side="bottom" align="end" triggerClassName={styles.avatarButton}>
        <Avatar name={profile.nickname} size={32} />
      </UserMenu>
    </header>
  );
}

export function MobileTabBar() {
  return (
    <nav className={styles.tabBar} aria-label="เมนูหลัก">
      {navItems.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={styles.tab}>
          <Icon aria-hidden />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
