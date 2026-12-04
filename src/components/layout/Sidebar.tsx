import { PanelLeftClose, PanelLeftOpen, SquarePen } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useProfile } from '../../data/profile';
import { cx } from '../../lib/cx';
import { Logo } from '../Logo';
import { Avatar } from '../ui/Avatar';
import { IconButton } from '../ui/Button';
import { navItems } from './navigation';
import styles from './Sidebar.module.css';
import { UserMenu } from './UserMenu';

interface SidebarProps {
  rail: boolean;
  /** Only offered where an expanded sidebar fits. */
  onToggle?: () => void;
}

export function Sidebar({ rail, onToggle }: SidebarProps) {
  const profile = useProfile();
  const tip = (label: string) => (rail ? { 'data-tooltip': label, 'data-tooltip-side': 'right' } : {});

  return (
    <aside className={cx(styles.sidebar, rail && styles.rail)} aria-label="เมนูหลัก">
      <div className={styles.header}>
        <Link to="/" aria-label="Muay Tutor หน้าหลัก">
          <Logo showWordmark={!rail} />
        </Link>
      </div>

      <Link to="/tutor" className={styles.newChat} {...tip('แชทใหม่')}>
        <SquarePen aria-hidden />
        <span className={styles.label}>แชทใหม่</span>
      </Link>

      <nav className={styles.nav}>
        {navItems.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={styles.navItem} {...tip(label)}>
            <Icon aria-hidden />
            <span className={styles.label}>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className={styles.footer}>
        {onToggle && (
          <IconButton className={styles.collapse} label={rail ? 'ขยายแถบด้านข้าง' : 'ย่อแถบด้านข้าง'} tooltip="right" onClick={onToggle}>
            {rail ? <PanelLeftOpen /> : <PanelLeftClose />}
          </IconButton>
        )}
        <UserMenu triggerClassName={styles.account}>
          <Avatar name={profile.nickname} />
          {!rail && (
            <span className={styles.accountText}>
              <span className={styles.accountName}>{profile.nickname}</span>
              <span className={styles.accountMeta}>{profile.grade}</span>
            </span>
          )}
        </UserMenu>
      </div>
    </aside>
  );
}
