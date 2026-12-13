import Link from "next/link";

export default function NotFound() {
  return (
    <main className="container">
      <h1>Page not found</h1>
      <p>This concept page does not exist.</p>
      <p><Link href="/">Back to all concepts</Link></p>
    </main>
  );
}
