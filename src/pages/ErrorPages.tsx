import { useRouteError } from 'react-router-dom';
import { ButtonLink } from '../components/ui/Button';
import styles from './ErrorPages.module.css';

function Message({ code, title, body }: { code: string; title: string; body: string }) {
  return (
    <div className={styles.wrap}>
      <div>
        <p className={styles.code}>{code}</p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.body}>{body}</p>
        <ButtonLink to="/" variant="primary">
          กลับหน้าหลัก
        </ButtonLink>
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return <Message code="404" title="ไม่พบหน้านี้" body="ลิงก์อาจไม่ถูกต้อง หรือหน้านี้ถูกย้ายไปแล้ว" />;
}

export function RouteErrorPage() {
  const error = useRouteError();
  console.error(error);
  const message = error instanceof Error ? error.message : String(error);
  return <Message code="เกิดข้อผิดพลาด" title="หน้านี้โหลดไม่สำเร็จ" body={message} />;
}
