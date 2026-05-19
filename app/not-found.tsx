import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-5 text-center">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-coral">Not found</p>
        <h1 className="mt-2 text-4xl font-black tracking-normal text-ink">This party code does not exist.</h1>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-md bg-ink px-4 py-3 font-semibold text-paper transition hover:bg-ink/90"
        >
          Create a party
        </Link>
      </div>
    </main>
  );
}
