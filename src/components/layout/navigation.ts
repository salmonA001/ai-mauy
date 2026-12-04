import { BookOpen, CalendarDays, GraduationCap, House, MessagesSquare, type LucideIcon } from 'lucide-react';

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

export const navItems: NavItem[] = [
  { to: '/', label: 'หน้าหลัก', icon: House, end: true },
  { to: '/tutor', label: 'ติวเตอร์', icon: MessagesSquare },
  { to: '/lessons', label: 'บทเรียน', icon: BookOpen },
  { to: '/schedule', label: 'ตารางเรียน', icon: CalendarDays },
  { to: '/exams', label: 'เตรียมสอบ', icon: GraduationCap },
];
