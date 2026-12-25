import Link from "next/link";

export default function NotFound() {
  return (
    <div className="shell pt-20 md:pt-32">
      <h1 className="display text-[2.75rem] md:text-[4.25rem]">No record here</h1>
      <p className="mt-5 max-w-md text-lg text-muted">This page does not exist, or the record has a different address.</p>
      <p className="mt-8 flex gap-6"><Link href="/predictions" className="link">All predictions</Link><Link href="/people" className="link">All people</Link></p>
    </div>
  );
}
