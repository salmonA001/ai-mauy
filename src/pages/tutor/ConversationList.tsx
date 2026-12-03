import { MoreHorizontal, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { IconButton } from '../../components/ui/Button';
import { Menu, MenuItem } from '../../components/ui/Menu';
import { SubjectMark } from '../../components/ui/SubjectMark';
import { addDays, formatRelative, startOfDay } from '../../lib/format';
import { useStore } from '../../lib/store';
import { activeReplyStore } from '../../tutor/controller';
import { conversationsStore, deleteConversation } from '../../tutor/conversations';
import type { Conversation } from '../../tutor/types';
import styles from './ConversationList.module.css';

const buckets = [
  { label: 'วันนี้', from: () => startOfDay(new Date()) },
  { label: 'เมื่อวาน', from: () => addDays(startOfDay(new Date()), -1) },
  { label: '7 วันที่ผ่านมา', from: () => addDays(startOfDay(new Date()), -7) },
  { label: 'ก่อนหน้านี้', from: () => new Date(0) },
];

function group(conversations: Conversation[]) {
  const sorted = [...conversations].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const bounds = buckets.map((b) => b.from().getTime());
  return buckets
    .map((bucket, i) => ({
      label: bucket.label,
      items: sorted.filter((c) => {
        const t = new Date(c.updatedAt).getTime();
        return t >= bounds[i] && (i === 0 || t < bounds[i - 1]);
      }),
    }))
    .filter((g) => g.items.length > 0);
}

/** The chosen subject, or the one the tutor detected when the student left it on "all subjects". */
function subjectOf(conversation: Conversation) {
  return conversation.subjectId ?? conversation.messages.findLast((m) => m.role === 'assistant')?.subjectId ?? null;
}

function matches(conversation: Conversation, query: string) {
  const q = query.toLowerCase();
  return conversation.title.toLowerCase().includes(q) || conversation.messages.some((m) => m.content.toLowerCase().includes(q));
}

interface ConversationListProps {
  activeId?: string;
  /** Close button, shown when the list is in a sheet. */
  onClose?: () => void;
}

export function ConversationList({ activeId, onClose }: ConversationListProps) {
  const conversations = useStore(conversationsStore);
  const activeReply = useStore(activeReplyStore);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const groups = useMemo(
    () => group(query.trim() ? conversations.filter((c) => matches(c, query.trim())) : conversations),
    [conversations, query],
  );

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <h2 className={styles.title} id="history-title">
          ประวัติแชท
        </h2>
        {onClose && (
          <IconButton label="ปิด" onClick={onClose} tooltip={false}>
            <X />
          </IconButton>
        )}
      </div>
      <div className={styles.search}>
        <Search aria-hidden />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหาแชท" aria-label="ค้นหาแชท" />
      </div>
      <nav className={styles.scroll} aria-labelledby="history-title">
        {groups.map((g) => (
          <div key={g.label} className={styles.group}>
            <h3 className={styles.groupLabel}>{g.label}</h3>
            <ul className={styles.items}>
              {g.items.map((c) => {
                const subjectId = subjectOf(c);
                return (
                  <li key={c.id} className={styles.item}>
                    <NavLink to={`/tutor/${c.id}`} className={styles.link} onClick={onClose}>
                      <span className={styles.itemTitle}>{c.title}</span>
                      <span className={styles.itemMeta}>
                        {subjectId && <SubjectMark subjectId={subjectId} />}
                        {subjectId && <span aria-hidden>·</span>}
                        <span>{formatRelative(c.updatedAt)}</span>
                      </span>
                    </NavLink>
                    {activeReply?.conversationId !== c.id && (
                      <Menu
                        label={`ตัวเลือกสำหรับ ${c.title}`}
                        align="end"
                        className={styles.more}
                        trigger={(props) => (
                          <IconButton label="ตัวเลือก" size="sm" tooltip={false} {...props}>
                            <MoreHorizontal />
                          </IconButton>
                        )}
                      >
                        <MenuItem
                          danger
                          icon={<Trash2 />}
                          onSelect={() => {
                            deleteConversation(c.id);
                            if (c.id === activeId) navigate('/tutor', { replace: true });
                          }}
                        >
                          ลบแชท
                        </MenuItem>
                      </Menu>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        {groups.length === 0 && <p className={styles.empty}>{query ? `ไม่พบแชทที่ตรงกับ “${query}”` : 'ยังไม่มีแชท เริ่มถามหมวยได้เลย'}</p>}
      </nav>
    </div>
  );
}
