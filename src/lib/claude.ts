import { createStore } from './store';

export type Sample = ClaudeCapabilityMap['sample'];
export type SampleError = Claude.sample.SampleError;

export type ClaudeStatus = { state: 'connecting' } | { state: 'ready' } | { state: 'unavailable'; reason: string };

const OUTSIDE_CLAUDE = 'หมวยใช้ Claude ในการตอบ จึงต้องเปิดแอปนี้ผ่าน claude.ai';

/** Whether Claude can answer on this page. Inside a claude.ai viewer it becomes ready; anywhere else, unavailable. */
export const claudeStatusStore = createStore<ClaudeStatus>({ state: 'connecting' });

const connection: Promise<Sample | null> = (window.claude?.use('sample') ?? Promise.resolve(null)).then((sample) => {
  claudeStatusStore.set(sample ? { state: 'ready' } : { state: 'unavailable', reason: OUTSIDE_CLAUDE });
  return sample;
});

export class ClaudeUnavailableError extends Error {
  constructor(reason: string) {
    super(reason);
    this.name = 'ClaudeUnavailableError';
  }
}

export async function getSample(): Promise<Sample> {
  const sample = await connection;
  const status = claudeStatusStore.get();
  if (!sample || status.state === 'unavailable')
    throw new ClaudeUnavailableError(status.state === 'unavailable' ? status.reason : OUTSIDE_CLAUDE);
  return sample;
}

/** Sample calls reject with a plain `{code, message, text?}` object, never an Error. */
export function isSampleError(error: unknown): error is SampleError {
  return typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string';
}

export function isCancelled(error: unknown): error is SampleError {
  return isSampleError(error) && error.code === 'cancelled';
}

/** Codes after which Claude stays unusable for the rest of this view. */
const permanent: Record<string, string> = {
  not_granted: 'ยังไม่ได้อนุญาตให้แอปนี้ใช้ Claude เปิดแอปใหม่แล้วกดอนุญาตเมื่อถูกถาม',
  sampling_disabled: 'บัญชี Claude นี้ใช้ Claude จากแอปนี้ไม่ได้',
  not_declared: 'แอปนี้ยังไม่ได้เปิดสิทธิ์ใช้ Claude',
  capability_disabled: 'Claude ใช้งานไม่ได้ในหน้านี้',
  capability_removed: 'แอป Claude ที่ใช้อยู่เป็นรุ่นเก่า กรุณาอัปเดตแล้วลองใหม่',
};

const temporary: Record<string, string> = {
  session_expired: 'กรุณาเข้าสู่ระบบ claude.ai อีกครั้ง แล้วลองใหม่',
  image_rejected: 'รูปนี้ส่งไม่ได้ ลองใช้รูป PNG, JPEG, GIF หรือ WebP ที่เล็กลง',
  images_unavailable: 'ตอนนี้ส่งรูปให้ Claude ไม่ได้ ลองพิมพ์โจทย์แทน',
  refused: 'Claude ไม่ตอบคำถามนี้ ลองถามด้วยคำอื่น',
  prompt_too_large: 'แชทนี้ยาวเกินกว่าจะส่งได้ เริ่มแชทใหม่นะ',
  empty_completion: 'ไม่ได้คำตอบกลับมา ลองถามใหม่อีกครั้ง',
  invalid_json: 'ได้ข้อมูลกลับมาในรูปแบบที่อ่านไม่ได้ ลองใหม่อีกครั้ง',
  upstream_error: 'เชื่อมต่อ Claude ไม่สำเร็จ ลองใหม่อีกครั้ง',
};

/**
 * Thai copy for a failed call. Permanent failures also mark Claude unavailable for this view.
 * Anything that is not a Claude failure is a bug and is rethrown.
 */
export function describeClaudeError(error: unknown): string {
  if (error instanceof ClaudeUnavailableError) return error.message;
  if (!isSampleError(error)) throw error;
  if (error.code in permanent) {
    claudeStatusStore.set({ state: 'unavailable', reason: permanent[error.code] });
    return permanent[error.code];
  }
  if (error.code === 'rate_limited') {
    return error.reason === 'usage_limit' ? 'ใช้ Claude ครบโควตาของบัญชีแล้ว ลองใหม่ภายหลัง' : 'ถามถี่เกินไป รอสักครู่แล้วลองใหม่';
  }
  return temporary[error.code] ?? `เกิดข้อผิดพลาดในการเรียก Claude (${error.code})`;
}
