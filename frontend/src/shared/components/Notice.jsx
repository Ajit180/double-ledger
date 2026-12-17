export default function Notice({ notice }) {
  if (!notice?.text) return null;

  return (
    <p className={`notice notice-${notice.type}`} role="status">
      {notice.text}
    </p>
  );
}
