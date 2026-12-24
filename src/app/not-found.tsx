import Link from "next/link";

export default function NotFound() {
  return (
    <div className="empty">
      <h1>Not found</h1>
      <p>This artwork may have been removed.</p>
      <Link href="/" className="btn">Back to gallery</Link>
    </div>
  );
}
