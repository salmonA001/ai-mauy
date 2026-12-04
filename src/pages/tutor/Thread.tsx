import { ArrowDown, RotateCcw } from 'lucide-react';
import { useLayoutEffect, useRef, useState } from 'react';
import { CopyButton } from '../../components/markdown/CopyButton';
import { Markdown } from '../../components/markdown/Markdown';
import { SubjectMark } from '../../components/ui/SubjectMark';
import { useStore } from '../../lib/store';
import { replyErrorStore, type ActiveReply } from '../../tutor/controller';
import { modes } from '../../tutor/modes';
import type { Conversation, Message } from '../../tutor/types';
import { AttachmentPreview } from './AttachmentPreview';
import styles from './Thread.module.css';

interface ThreadProps {
  conversation: Conversation;
  reply: ActiveReply | null;
  onRegenerate: () => void;
  onRetry: () => void;
}

/** The conversation, scrolled to follow new text unless the student has scrolled up to read. */
export function Thread({ conversation, reply, onRegenerate, onRetry }: ThreadProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const [showJump, setShowJump] = useState(false);
  const lastMessage = conversation.messages.at(-1);

  // New conversation, or the student just sent something: go to the bottom
  useLayoutEffect(() => {
    pinned.current = true;
    scrollRef.current!.scrollTop = scrollRef.current!.scrollHeight;
  }, [conversation.id, lastMessage?.role === 'user' ? lastMessage.id : null]);

  // Streaming text: follow only while pinned
  useLayoutEffect(() => {
    if (pinned.current) scrollRef.current!.scrollTop = scrollRef.current!.scrollHeight;
  }, [reply?.content, conversation.messages.length]);

  const onScroll = () => {
    const el = scrollRef.current!;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    pinned.current = distance < 48;
    setShowJump(distance > 240);
  };

  const replyHere = reply?.conversationId === conversation.id ? reply : null;
  const error = useStore(replyErrorStore);
  const errorHere = error?.conversationId === conversation.id ? error.message : null;

  return (
    <div ref={scrollRef} className={styles.scroll} onScroll={onScroll}>
      <div className={styles.thread} role="log" aria-label="บทสนทนา" aria-busy={replyHere !== null}>
        {conversation.messages.map((m, i) =>
          m.role === 'user' ? (
            <UserMessage key={m.id} message={m} />
          ) : (
            <AssistantMessage
              key={m.id}
              message={m}
              onRegenerate={i === conversation.messages.length - 1 && !replyHere ? onRegenerate : undefined}
            />
          ),
        )}
        {replyHere?.phase === 'thinking' && (
          <div className={styles.thinking} role="status">
            <span className={styles.dots} aria-hidden>
              <span />
              <span />
              <span />
            </span>
            หมวยกำลังคิด…
          </div>
        )}
        {replyHere?.phase === 'streaming' && (
          <article className={styles.assistant}>
            <Markdown>{replyHere.content}</Markdown>
          </article>
        )}
        {errorHere && (
          <div className={styles.error} role="alert">
            <p>{errorHere}</p>
            <button type="button" className={styles.action} onClick={onRetry}>
              <RotateCcw aria-hidden />
              ลองอีกครั้ง
            </button>
          </div>
        )}
      </div>
      {showJump && (
        <button
          type="button"
          className={styles.jump}
          aria-label="ไปที่ข้อความล่าสุด"
          onClick={() => scrollRef.current!.scrollTo({ top: scrollRef.current!.scrollHeight, behavior: 'smooth' })}
        >
          <ArrowDown aria-hidden />
        </button>
      )}
    </div>
  );
}

function UserMessage({ message }: { message: Message }) {
  return (
    <div className={styles.user}>
      {message.attachments.length > 0 && (
        <div className={styles.userAttachments}>
          {message.attachments.map((a) => (
            <AttachmentPreview key={a.id} attachment={a} />
          ))}
        </div>
      )}
      {message.content && <p className={styles.bubble}>{message.content}</p>}
    </div>
  );
}

function AssistantMessage({ message, onRegenerate }: { message: Message; onRegenerate?: () => void }) {
  return (
    <article className={styles.assistant} aria-label="คำตอบจากหมวย">
      {message.content && <Markdown>{message.content}</Markdown>}
      {message.ending === 'stopped' && <p className={styles.stopped}>{message.content ? 'หยุดตอบกลางคันแล้ว' : 'หยุดก่อนเริ่มตอบ'}</p>}
      {message.ending === 'truncated' && <p className={styles.stopped}>คำตอบยาวเกินกำหนดจึงถูกตัดตอนท้าย ลองขอให้สรุปสั้นลง</p>}
      <footer className={styles.actions}>
        {message.content && <CopyButton text={message.content} className={styles.action} />}
        {onRegenerate && (
          <button type="button" className={styles.action} onClick={onRegenerate}>
            <RotateCcw aria-hidden />
            ตอบใหม่อีกแบบ
          </button>
        )}
        <span className={styles.meta}>
          {message.subjectId && <SubjectMark subjectId={message.subjectId} />}
          {message.subjectId && <span aria-hidden>·</span>}
          <span>{modes[message.mode].label}</span>
        </span>
      </footer>
    </article>
  );
}
