import { startOfDay } from '../lib/format';

/**
 * TCAS70 dates published on mytcas.com (ทปอ.), as checked in December 2026.
 * Only dates confirmed on the official site are listed; each entry links to where it was published.
 * Times are Bangkok time.
 */
export interface TcasDate {
  id: string;
  title: string;
  start: Date;
  /** Last day or end time, for dates that span a period. */
  end?: Date;
  /** Whether `start` carries a time of day worth showing. */
  timed: boolean;
  source: string;
}

const bkk = (iso: string) => new Date(`${iso}+07:00`);

export const tcasDates: TcasDate[] = [
  {
    id: 'tgat-register',
    title: 'สมัครสอบ TGAT/TPAT2-5',
    start: bkk('2026-11-04T00:00:00'),
    end: bkk('2026-11-10T23:59:59'),
    timed: false,
    source: 'https://www.mytcas.com/faq/2/',
  },
  {
    id: 'a-level-register',
    title: 'สมัครสอบ A-Level',
    start: bkk('2027-01-14T00:00:00'),
    end: bkk('2027-01-20T23:59:59'),
    timed: false,
    source: 'https://www.mytcas.com/faq/2/',
  },
  {
    id: 'tgat-exam',
    title: 'สอบ TGAT',
    start: bkk('2027-01-30T09:00:00'),
    end: bkk('2027-01-30T12:00:00'),
    timed: true,
    source: 'https://www.mytcas.com/venues/0504/',
  },
  {
    id: 'round1-result',
    title: 'รอบ 1 Portfolio ประกาศผลและยืนยันสิทธิ์',
    start: bkk('2027-03-10T00:00:00'),
    end: bkk('2027-03-11T23:59:59'),
    timed: false,
    source: 'https://www.mytcas.com/',
  },
  {
    id: 'round2-result',
    title: 'รอบ 2 Quota ประกาศผล',
    start: bkk('2027-05-03T00:00:00'),
    timed: false,
    source: 'https://www.mytcas.com/',
  },
  {
    id: 'round3-apply',
    title: 'รอบ 3 Admission รับสมัคร',
    start: bkk('2027-05-07T00:00:00'),
    end: bkk('2027-05-13T23:59:59'),
    timed: false,
    source: 'https://www.mytcas.com/',
  },
];

/** The next date that has not finished yet. */
export function nextTcasDate(now = new Date()): TcasDate | undefined {
  return tcasDates.find((d) => (d.end ?? d.start) > now);
}

export function daysUntil(date: Date, now = new Date()): number {
  return Math.round((startOfDay(date).getTime() - startOfDay(now).getTime()) / 86_400_000);
}

export interface OfficialLink {
  title: string;
  description: string;
  url: string;
}

/** Past papers, answer keys and exam blueprints, all from the official TCAS site. */
export const officialLinks: OfficialLink[] = [
  {
    title: 'ข้อสอบ A-Level พร้อมเฉลย',
    description: 'ข้อสอบจริงปีที่ผ่านมาพร้อมคำตอบ ครบ 16 วิชา',
    url: 'https://www.mytcas.com/answers/',
  },
  {
    title: 'ไฟล์ข้อสอบ A-Level ปีการศึกษา 2568',
    description: 'ประกาศแจกไฟล์ข้อสอบพร้อมคำตอบ',
    url: 'https://www.mytcas.com/news/70/',
  },
  {
    title: 'โครงสร้างข้อสอบและตัวอย่างข้อสอบ',
    description: 'Blueprint ของ TGAT, TPAT และ A-Level ทุกวิชา',
    url: 'https://www.mytcas.com/blueprint/',
  },
  {
    title: 'TGAT1 การสื่อสารภาษาอังกฤษ',
    description: 'โครงสร้างและตัวอย่างข้อสอบ',
    url: 'https://www.mytcas.com/blueprint/tgat1-91/',
  },
  {
    title: 'A-Level ภาษาอังกฤษ',
    description: 'โครงสร้างและตัวอย่างข้อสอบ',
    url: 'https://www.mytcas.com/blueprint/a-level-82-eng/',
  },
  {
    title: 'A-Level ภาษาไทย',
    description: 'โครงสร้างและตัวอย่างข้อสอบ',
    url: 'https://www.mytcas.com/blueprint/a-level-81-thai/',
  },
  {
    title: 'สถิติการสอบ',
    description: 'จำนวนผู้สอบและคะแนนย้อนหลัง',
    url: 'https://www.mytcas.com/stat/',
  },
  {
    title: 'ระบบสมัครสอบ',
    description: 'ลงทะเบียนและสมัครสอบ TGAT/TPAT/A-Level',
    url: 'https://student.mytcas.com/',
  },
];
