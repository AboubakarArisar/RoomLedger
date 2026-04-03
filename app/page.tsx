import Link from "next/link";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-16 sm:px-8">
      <div className="w-full max-w-5xl rounded-[2.5rem] border border-white/10 bg-slate-950/65 p-8 shadow-2xl shadow-slate-950/50 backdrop-blur sm:p-12">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-300">Shared Expenses</p>
            <h1 className="mt-5 text-5xl font-semibold tracking-tight text-white sm:text-6xl">
              Split room spending without spreadsheet drift.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-300">
              Create rooms, invite members, record expenses, and see exactly who paid more or less than their fair share each month.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="rounded-2xl bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200" href="/login">
                Sign in
              </Link>
              <Link className="rounded-2xl border border-white/10 px-5 py-3 text-sm font-semibold text-slate-100 transition hover:bg-white/5" href="/register">
                Create account
              </Link>
            </div>
          </div>
          <div className="grid gap-4">
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Rooms</p>
              <p className="mt-3 text-2xl font-semibold text-white">Invite code access</p>
              <p className="mt-2 text-sm leading-6 text-slate-300">Create a room once and share the invite code with the rest of the group.</p>
            </div>
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Expenses</p>
              <p className="mt-3 text-2xl font-semibold text-white">Fast month filtering</p>
              <p className="mt-2 text-sm leading-6 text-slate-300">Review spending per room, add new items, and keep the running balance current.</p>
            </div>
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Summary</p>
              <p className="mt-3 text-2xl font-semibold text-white">Clear fair-share math</p>
              <p className="mt-2 text-sm leading-6 text-slate-300">See who covered extra costs and who still owes against the equal split.</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
