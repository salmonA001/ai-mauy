import { useEffect, useRef, useState, type DragEvent } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ButtonLink } from '../../components/ui/Button';
import { Dialog } from '../../components/ui/Dialog';
import type { SubjectId } from '../../data/types';
import { useStudyTimer } from '../../data/useStudyTimer';
import { claudeStatusStore } from '../../lib/claude';
import { useStore } from '../../lib/store';
import { breakpoints, useMediaQuery } from '../../lib/useMediaQuery';
import type { Expression } from '../../mascot/Mascot';
import { activeReplyStore, ask, regenerate, retry, stop } from '../../tutor/controller';
import { conversationsStore, createConversation, setConversationSettings } from '../../tutor/conversations';
import { Composer, type TutorSettings } from './Composer';
import { ConversationList } from './ConversationList';
import { EmptyState } from './EmptyState';
import { Thread } from './Thread';
import styles from './Tutor.module.css';
import { TutorHeader } from './TutorHeader';
import { useDraft } from './useDraft';

interface IncomingPrompt {
  prompt: string;
  subjectId?: SubjectId;
}

export function TutorPage() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const conversations = useStore(conversationsStore);
  const reply = useStore(activeReplyStore);
  const claude = useStore(claudeStatusStore);
  const isWide = useMediaQuery(breakpoints.wide);
  const isMobile = useMediaQuery(breakpoints.mobile);
  const draft = useDraft();
  const [historyOpen, setHistoryOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [newChatSettings, setNewChatSettings] = useState<TutorSettings>({ subjectId: null, mode: 'explain' });

  const conversation = conversationId ? conversations.find((c) => c.id === conversationId) : undefined;
  const settings: TutorSettings = conversation ? { subjectId: conversation.subjectId, mode: conversation.mode } : newChatSettings;
  const replyingHere = reply !== null && reply.conversationId === conversation?.id;
  const expression = useCompanionExpression(conversation?.id, reply);
  useStudyTimer();

  function changeSettings(patch: Partial<TutorSettings>) {
    if (conversation) setConversationSettings(conversation.id, patch);
    else setNewChatSettings((s) => ({ ...s, ...patch }));
  }

  function send(text: string, attachments = draft.attachments, override: Partial<TutorSettings> = {}) {
    const effective = { ...settings, ...override };
    let id = conversation?.id;
    if (!id) {
      id = createConversation(effective.subjectId, effective.mode, text || attachments[0]?.name || '').id;
      navigate(`/tutor/${id}`);
    } else if (override.subjectId !== undefined || override.mode !== undefined) {
      setConversationSettings(id, effective);
    }
    void ask(id, { text: text.trim(), attachments, ...effective });
  }

  // A question handed over from another screen (dashboard, lesson) is sent once on arrival
  const handledPrompt = useRef<string | null>(null);
  useEffect(() => {
    const incoming = location.state as IncomingPrompt | null;
    if (!incoming?.prompt || handledPrompt.current === location.key) return;
    handledPrompt.current = location.key;
    send(incoming.prompt, [], incoming.subjectId ? { subjectId: incoming.subjectId } : {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);

  const dropHandlers = {
    onDragOver(e: DragEvent) {
      if (!e.dataTransfer.types.includes('Files')) return;
      e.preventDefault();
      setDragging(true);
    },
    onDragLeave(e: DragEvent) {
      if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
    },
    onDrop(e: DragEvent) {
      e.preventDefault();
      setDragging(false);
      void draft.addFiles(e.dataTransfer.files);
    },
  };

  const history = <ConversationList activeId={conversation?.id} onClose={isWide ? undefined : () => setHistoryOpen(false)} />;

  return (
    <div className={styles.page}>
      {isWide && <aside className={styles.history}>{history}</aside>}

      <section className={styles.chat} aria-label="แชทกับหมวย" {...dropHandlers}>
        <TutorHeader
          conversation={conversation}
          reply={reply}
          expression={expression}
          isMobile={isMobile}
          onOpenHistory={isWide ? undefined : () => setHistoryOpen(true)}
        />

        {conversationId && !conversation ? (
          <div className={styles.missing}>
            <div>
              <p>ไม่พบแชทนี้ อาจถูกลบไปแล้ว</p>
              <ButtonLink to="/tutor" variant="primary">
                เริ่มแชทใหม่
              </ButtonLink>
            </div>
          </div>
        ) : conversation ? (
          <Thread
            conversation={conversation}
            reply={reply}
            onRegenerate={() => void regenerate(conversation.id)}
            onRetry={() => void retry(conversation.id)}
          />
        ) : (
          <EmptyState onPick={(s) => send(s.text, [], { subjectId: s.subjectId, mode: s.mode })} />
        )}

        {claude.state === 'unavailable' && (
          <p className={styles.unavailable} role="status">
            {claude.reason}
          </p>
        )}

        {!(conversationId && !conversation) && (
          <Composer
            draft={draft}
            settings={settings}
            onSettingsChange={changeSettings}
            onSend={() => {
              send(draft.text);
              draft.reset();
            }}
            onStop={stop}
            replying={replyingHere}
            disabled={claude.state === 'unavailable'}
            focusKey={conversation?.id ?? 'new'}
          />
        )}

        {dragging && <div className={styles.dropOverlay}>วางไฟล์หรือรูปภาพเพื่อแนบ</div>}
      </section>

      {!isWide && (
        <Dialog open={historyOpen} onClose={() => setHistoryOpen(false)} labelledBy="history-title" variant="sheet">
          {history}
        </Dialog>
      )}
    </div>
  );
}

/** Muay's face follows the conversation: thinks, talks while streaming, smiles briefly when done. */
function useCompanionExpression(conversationId: string | undefined, reply: ReturnType<typeof activeReplyStore.get>): Expression {
  const [celebrate, setCelebrate] = useState(false);
  const wasReplying = useRef(false);
  const replyingHere = reply !== null && reply.conversationId === conversationId;

  useEffect(() => {
    if (wasReplying.current && !replyingHere) {
      setCelebrate(true);
      const timer = setTimeout(() => setCelebrate(false), 1400);
      wasReplying.current = false;
      return () => clearTimeout(timer);
    }
    wasReplying.current = replyingHere;
  }, [replyingHere]);

  if (replyingHere) return reply.phase === 'thinking' ? 'thinking' : 'talking';
  return celebrate ? 'happy' : 'idle';
}
