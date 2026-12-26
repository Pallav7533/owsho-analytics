"use client";
export default function Error({ reset }: { reset: () => void }) {
  return <p>Data did not load. Check the Supabase settings and that setup.sql ran. <button onClick={reset} className="underline">Try again</button></p>;
}
