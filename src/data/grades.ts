/** Every grade of Thai basic education, ป.1 to ม.6. */
export const grades = ['ป.1', 'ป.2', 'ป.3', 'ป.4', 'ป.5', 'ป.6', 'ม.1', 'ม.2', 'ม.3', 'ม.4', 'ม.5', 'ม.6'] as const;
export type Grade = (typeof grades)[number];

export type Level = 'primary' | 'lower' | 'upper';

export const levelNames: Record<Level, string> = {
  primary: 'ประถมศึกษา',
  lower: 'มัธยมศึกษาตอนต้น',
  upper: 'มัธยมศึกษาตอนปลาย',
};

export function levelOf(grade: Grade): Level {
  if (grade.startsWith('ป.')) return 'primary';
  return Number(grade.slice(2)) <= 3 ? 'lower' : 'upper';
}

/** How Claude pitches what it writes for a student at this level. */
export const levelGuidance: Record<Level, string> = {
  primary: 'ใช้ประโยคสั้น คำง่าย และตัวอย่างจากชีวิตประจำวัน ไม่ใช้สัญลักษณ์หรือศัพท์ที่ยังไม่ได้เรียนในชั้นนี้',
  lower: 'อธิบายทีละขั้น เชื่อมกับสิ่งที่เรียนมาแล้ว และบอกความหมายของศัพท์ใหม่ทุกครั้ง',
  upper: 'ใช้ศัพท์วิชาการได้ และเชื่อมโยงกับแนวข้อสอบ TCAS เมื่อเกี่ยวข้อง',
};

/** TCAS is the university entrance system: only ม.4–ม.6 prepare for it. */
export function preparesForTcas(grade: Grade): boolean {
  return levelOf(grade) === 'upper';
}
