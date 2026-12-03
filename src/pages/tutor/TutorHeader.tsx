import { ChevronLeft, History, MoreHorizontal, SquarePen, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { IconButton } from '../../components/ui/Button';
import { Menu, MenuItem } from '../../components/ui/Menu';
import { getSubject } from '../../data/subjects';
import { cx } from '../../lib/cx';
import { Mascot, type Expression } from '../../mascot/Mascot';
import type { ActiveReply } from '../../tutor/controller';
import { deleteConversation } from '../../tutor/conversations';
import type { Conversation } from '../../tutor/types';
import styles from './Tutor.module.css';

interface TutorHeaderProps {
  conversation?: Conversation;
  reply: ActiveReply | null;
  expression: Expression;
  isMobile: boolean;
  onOpenHistory?: () => void;
}

function statusText(conversation: Conversation, reply: ActiveReply | null) {
  if (reply?.conversationId === conversation.id) return reply.phase === 'thinking' ? 'กำลังคิด…' : 'กำลังอธิบาย…';
  return conversation.subjectId ? `ติวเตอร์ ${getSubject(conversation.subjectId).name}` : 'ติวเตอร์ทุกวิชา';
}

export function TutorHeader({ conversation, reply, expression, isMobile, onOpenHistory }: TutorHeaderProps) {
  const navigate = useNavigate();
  const busy = reply !== null && reply.conversationId === conversation?.id;

  return (
    <header className={styles.header}>
      {isMobile && (
        <IconButton label="กลับหน้าหลัก" tooltip={false} size="lg" onClick={() => navigate('/')}>
          <ChevronLeft />
        </IconButton>
      )}
      {onOpenHistory && (
        <IconButton label="ประวัติแชท" onClick={onOpenHistory} size={isMobile ? 'lg' : 'md'}>
          <History />
        </IconButton>
      )}

      {conversation ? (
        <div className={styles.companion}>
          <Mascot framing="head" expression={expression} label={`หมวย ${statusText(conversation, reply)}`} className={styles.avatar} />
          <div className={styles.who}>
            <span className={styles.name}>หมวย</span>
            <span className={cx(styles.status, busy && styles.busy)} aria-live="polite">
              {statusText(conversation, reply)}
            </span>
          </div>
        </div>
      ) : (
        <h1 className={styles.headerTitle}>แชทใหม่</h1>
      )}

      <div className={styles.headerActions}>
        {conversation && (
          <IconButton label="แชทใหม่" tooltip="bottom-end" onClick={() => navigate('/tutor')} size={isMobile ? 'lg' : 'md'}>
            <SquarePen />
          </IconButton>
        )}
        {conversation && !busy && (
          <Menu
            label="ตัวเลือกแชท"
            align="end"
            trigger={(props) => (
              <IconButton label="ตัวเลือกเพิ่มเติม" tooltip="bottom-end" size={isMobile ? 'lg' : 'md'} {...props}>
                <MoreHorizontal />
              </IconButton>
            )}
          >
            <MenuItem
              danger
              icon={<Trash2 />}
              onSelect={() => {
                deleteConversation(conversation.id);
                navigate('/tutor', { replace: true });
              }}
            >
              ลบแชทนี้
            </MenuItem>
          </Menu>
        )}
      </div>
    </header>
  );
}
