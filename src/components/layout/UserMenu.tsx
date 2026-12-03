import { Monitor, Moon, RotateCcw, Sun } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { preferencesStore } from '../../data/preferences';
import { student } from '../../data/student';
import { useStore } from '../../lib/store';
import { themeStore, type ThemePreference } from '../../theme/theme';
import { Menu, MenuItem, MenuLabel, MenuRadioItem, MenuSeparator } from '../ui/Menu';
import type { ReactNode } from 'react';

const themes: { value: ThemePreference; label: string; icon: ReactNode }[] = [
  { value: 'light', label: 'สว่าง', icon: <Sun /> },
  { value: 'dark', label: 'มืด', icon: <Moon /> },
  { value: 'system', label: 'ตามระบบ', icon: <Monitor /> },
];

/** Account menu: theme and onboarding replay. `children` renders the trigger content. */
export function UserMenu({
  side = 'top',
  align = 'start',
  triggerClassName,
  children,
}: {
  side?: 'top' | 'bottom';
  align?: 'start' | 'end';
  triggerClassName?: string;
  children: ReactNode;
}) {
  const theme = useStore(themeStore);
  const navigate = useNavigate();

  return (
    <Menu
      label="บัญชีผู้ใช้"
      side={side}
      align={align}
      trigger={(props) => (
        <button type="button" className={triggerClassName} aria-label={`บัญชีของ ${student.firstName}`} {...props}>
          {children}
        </button>
      )}
    >
      <MenuLabel>ธีม</MenuLabel>
      {themes.map((t) => (
        <MenuRadioItem key={t.value} icon={t.icon} checked={theme === t.value} onSelect={() => themeStore.set(t.value)}>
          {t.label}
        </MenuRadioItem>
      ))}
      <MenuSeparator />
      <MenuItem
        icon={<RotateCcw />}
        onSelect={() => {
          preferencesStore.set((p) => ({ ...p, onboarded: false }));
          navigate('/welcome');
        }}
      >
        ตั้งเป้าหมายการเรียนใหม่
      </MenuItem>
    </Menu>
  );
}
