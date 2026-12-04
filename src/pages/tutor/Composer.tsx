import { ArrowUp, ChevronDown, ImagePlus, Layers, Paperclip } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { IconButton } from '../../components/ui/Button';
import { Menu, MenuLabel, MenuRadioItem, MenuSeparator } from '../../components/ui/Menu';
import { SubjectMark } from '../../components/ui/SubjectMark';
import { useProfile } from '../../data/profile';
import { getSubject, subjectsFor } from '../../data/subjects';
import type { SubjectId } from '../../data/types';
import { modeOrder, modes } from '../../tutor/modes';
import type { LearningMode } from '../../tutor/types';
import { IMAGE_TYPES, TEXT_FILE_EXTENSIONS } from '../../tutor/attachments';
import { AttachmentPreview } from './AttachmentPreview';
import styles from './Composer.module.css';
import type { Draft } from './useDraft';

export interface TutorSettings {
  subjectId: SubjectId | null;
  mode: LearningMode;
}

interface ComposerProps {
  draft: Draft;
  settings: TutorSettings;
  onSettingsChange: (patch: Partial<TutorSettings>) => void;
  onSend: () => void;
  onStop: () => void;
  replying: boolean;
  /** Claude can't answer here: sending is off. */
  disabled: boolean;
  /** Changes when the conversation changes, to return focus to the input. */
  focusKey: string;
}

export function Composer({ draft, settings, onSettingsChange, onSend, onStop, replying, disabled, focusKey }: ComposerProps) {
  const { grade } = useProfile();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // Grow with content up to the CSS max-height
  useLayoutEffect(() => {
    const el = textareaRef.current!;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [draft.text]);

  // Focus on desktop only; on touch devices this would pop the keyboard unasked
  useEffect(() => {
    if (matchMedia('(pointer: fine)').matches) textareaRef.current?.focus();
  }, [focusKey]);

  const submit = () => {
    if (draft.canSend && !replying && !disabled) onSend();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  };

  const onPaste = (e: ClipboardEvent<HTMLTextAreaElement>) => {
    const files = Array.from(e.clipboardData.files);
    if (files.length > 0) {
      e.preventDefault();
      void draft.addFiles(files);
    }
  };

  const ModeIcon = modes[settings.mode].icon;

  return (
    <div className={styles.wrap}>
      <div className={styles.inner}>
        <form
          className={styles.composer}
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {draft.attachments.length > 0 && (
            <div className={styles.attachments}>
              {draft.attachments.map((a) => (
                <AttachmentPreview key={a.id} attachment={a} onRemove={() => draft.removeAttachment(a.id)} />
              ))}
            </div>
          )}
          <textarea
            ref={textareaRef}
            className={styles.textarea}
            rows={1}
            value={draft.text}
            onChange={(e) => draft.setText(e.target.value)}
            onKeyDown={onKeyDown}
            onPaste={onPaste}
            placeholder="ถามเรื่องที่ยังไม่เข้าใจ หรือแนบรูปโจทย์ที่ติด"
            aria-label="ข้อความถึงหมวย"
          />
          <div className={styles.toolbar}>
            <IconButton label="แนบรูปภาพ" tooltip="top" onClick={() => imageInput.current!.click()}>
              <ImagePlus />
            </IconButton>
            <IconButton label="แนบไฟล์ข้อความหรือโค้ด" tooltip="top" onClick={() => fileInput.current!.click()}>
              <Paperclip />
            </IconButton>
            <span className={styles.divider} aria-hidden />

            <Menu
              label="เลือกวิชา"
              side="top"
              trigger={(props) => (
                <button
                  type="button"
                  className={styles.pill}
                  aria-label={`วิชา: ${settings.subjectId ? getSubject(settings.subjectId).name : 'ทุกวิชา'}`}
                  {...props}
                >
                  {settings.subjectId ? <SubjectMark subjectId={settings.subjectId} showName={false} /> : <Layers aria-hidden />}
                  <span className={styles.pillLabel}>{settings.subjectId ? getSubject(settings.subjectId).name : 'ทุกวิชา'}</span>
                  <ChevronDown aria-hidden />
                </button>
              )}
            >
              <MenuLabel>วิชา</MenuLabel>
              <MenuRadioItem
                checked={settings.subjectId === null}
                icon={<Layers />}
                hint="หมวยเดาวิชาจากคำถาม"
                onSelect={() => onSettingsChange({ subjectId: null })}
              >
                ทุกวิชา
              </MenuRadioItem>
              <MenuSeparator />
              {subjectsFor(grade).map((s) => (
                <MenuRadioItem key={s.id} checked={settings.subjectId === s.id} onSelect={() => onSettingsChange({ subjectId: s.id })}>
                  <SubjectMark subjectId={s.id} />
                </MenuRadioItem>
              ))}
            </Menu>

            <Menu
              label="เลือกวิธีสอน"
              side="top"
              trigger={(props) => (
                <button type="button" className={styles.pill} aria-label={`วิธีสอน: ${modes[settings.mode].label}`} {...props}>
                  <ModeIcon aria-hidden />
                  <span className={styles.pillLabel}>{modes[settings.mode].label}</span>
                  <ChevronDown aria-hidden />
                </button>
              )}
            >
              <MenuLabel>วิธีสอน</MenuLabel>
              {modeOrder.map((m) => {
                const Icon = modes[m].icon;
                return (
                  <MenuRadioItem
                    key={m}
                    checked={settings.mode === m}
                    icon={<Icon />}
                    hint={modes[m].description}
                    onSelect={() => onSettingsChange({ mode: m })}
                  >
                    {modes[m].label}
                  </MenuRadioItem>
                );
              })}
            </Menu>

            <span className={styles.spacer} />
            {replying ? (
              <button type="button" className={styles.send} onClick={onStop} aria-label="หยุดตอบ">
                <span className={styles.stopIcon} />
              </button>
            ) : (
              <button type="submit" className={styles.send} disabled={!draft.canSend || disabled} aria-label="ส่ง">
                <ArrowUp aria-hidden />
              </button>
            )}
          </div>
          <input
            ref={imageInput}
            type="file"
            accept={IMAGE_TYPES.join(',')}
            multiple
            hidden
            onChange={(e) => {
              void draft.addFiles(Array.from(e.target.files!));
              e.target.value = '';
            }}
          />
          <input
            ref={fileInput}
            type="file"
            accept={TEXT_FILE_EXTENSIONS.join(',')}
            multiple
            hidden
            onChange={(e) => {
              void draft.addFiles(Array.from(e.target.files!));
              e.target.value = '';
            }}
          />
        </form>
        {draft.error ? (
          <p className={styles.error} role="alert">
            {draft.error}
          </p>
        ) : (
          <p className={styles.footnote}>หมวยอาจผิดพลาดได้ ควรตรวจคำตอบสำคัญกับบทเรียนหรือครูอีกครั้ง · Shift + Enter ขึ้นบรรทัดใหม่</p>
        )}
      </div>
    </div>
  );
}
