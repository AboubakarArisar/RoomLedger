"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState, useTransition } from "react";

type RoomMember = {
  id: string;
  name: string;
  email: string;
};

type RoomDetail = {
  id: string;
  name: string;
  inviteCode: string;
  members: RoomMember[];
};

type Expense = {
  id: string;
  title: string;
  amount: number;
  paidBy: string;
  date: string;
  monthKey: string;
};

type FixedCharge = {
  id: string;
  title: string;
  amount: number;
  monthKey: string;
};

type SummaryMember = {
  userId: string;
  name: string;
  email: string;
  paid: number;
  fairShare: number;
  balance: number;
};

type Summary = {
  totalSpending: number;
  totalFixedCharges: number;
  totalObligation: number;
  fairShare: number;
  members: SummaryMember[];
};

function getCurrentMonth() {
  return new Date().toISOString().slice(0, 7);
}

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function formatMoney(value: number) {
  const normalized = Number.isFinite(value) ? value : 0;
  return `PKR ${normalized.toFixed(2)}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(value));
}

export function RoomPageClient({ roomId }: { roomId: string }) {
  const router = useRouter();
  const [room, setRoom] = useState<RoomDetail | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [fixedCharges, setFixedCharges] = useState<FixedCharge[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [month, setMonth] = useState(getCurrentMonth());
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [date, setDate] = useState(getToday());
  const [fixedTitle, setFixedTitle] = useState("");
  const [fixedAmount, setFixedAmount] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const memberMap = useMemo(() => {
    return new Map(room?.members.map((member) => [member.id, member]) ?? []);
  }, [room]);

  async function loadRoomData(selectedMonth: string) {
    setLoading(true);
    setError("");

    const [roomResponse, expensesResponse, fixedChargesResponse, summaryResponse] = await Promise.all([
      fetch(`/api/rooms/${roomId}`, { cache: "no-store" }),
      fetch(`/api/expenses?roomId=${roomId}&month=${selectedMonth}`, { cache: "no-store" }),
      fetch(`/api/fixed-charges?roomId=${roomId}&month=${selectedMonth}`, { cache: "no-store" }),
      fetch(`/api/summary?roomId=${roomId}&month=${selectedMonth}`, { cache: "no-store" })
    ]);

    if ([roomResponse, expensesResponse, fixedChargesResponse, summaryResponse].some((response) => response.status === 401)) {
      router.push("/login");
      return;
    }

    const roomData = await roomResponse.json();
    const expensesData = await expensesResponse.json();
    const fixedChargesData = await fixedChargesResponse.json();
    const summaryData = await summaryResponse.json();

    if (!roomResponse.ok) {
      setError(roomData.message ?? "Unable to load room.");
      setLoading(false);
      return;
    }

    if (!expensesResponse.ok) {
      setError(expensesData.message ?? "Unable to load expenses.");
      setLoading(false);
      return;
    }

    if (!fixedChargesResponse.ok) {
      setError(fixedChargesData.message ?? "Unable to load fixed charges.");
      setLoading(false);
      return;
    }

    if (!summaryResponse.ok) {
      setError(summaryData.message ?? "Unable to load summary.");
      setLoading(false);
      return;
    }

    setRoom(roomData.room);
    setExpenses(expensesData.expenses ?? []);
    setFixedCharges(fixedChargesData.fixedCharges ?? []);
    setSummary({
      totalSpending: summaryData.totalSpending,
      totalFixedCharges: summaryData.totalFixedCharges,
      totalObligation: summaryData.totalObligation,
      fairShare: summaryData.fairShare,
      members: summaryData.members ?? []
    });

    if (!paidBy && roomData.room.members.length > 0) {
      setPaidBy(roomData.room.members[0].id);
    }

    setLoading(false);
  }

  useEffect(() => {
    void loadRoomData(month);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId, month]);

  function handleAddExpense(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          roomId,
          title,
          amount: Number(amount),
          paidBy,
          date: new Date(date).toISOString()
        })
      });

      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        setError(data.message ?? "Unable to add expense.");
        return;
      }

      setTitle("");
      setAmount("");
      setDate(getToday());
      await loadRoomData(month);
    });
  }

  function handleAddFixedCharge(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      const response = await fetch("/api/fixed-charges", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          roomId,
          title: fixedTitle,
          amount: Number(fixedAmount),
          monthKey: month
        })
      });

      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        setError(data.message ?? "Unable to add fixed charge.");
        return;
      }

      setFixedTitle("");
      setFixedAmount("");
      await loadRoomData(month);
    });
  }

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-6 rounded-[2rem] border border-white/10 bg-slate-950/60 p-5 shadow-2xl shadow-slate-950/40 backdrop-blur sm:p-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <Link className="text-sm font-medium text-cyan-300 hover:text-cyan-200" href="/dashboard">
              Back to dashboard
            </Link>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
              {room?.name ?? "Room"}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
              Track expenses, fixed charges, and the monthly split in one place.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:w-full lg:max-w-xl">
            <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 sm:px-5">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Invite code</p>
              <p className="mt-2 text-xl font-semibold tracking-tight text-white">{room?.inviteCode ?? "..."}</p>
            </div>
            <label className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 sm:px-5">
              <span className="text-xs uppercase tracking-[0.2em] text-slate-500">Month</span>
              <input className="mt-2 block w-full bg-transparent text-xl font-semibold tracking-tight text-white outline-none [color-scheme:dark]" type="month" value={month} onChange={(event) => setMonth(event.target.value)} />
            </label>
          </div>
        </div>

        {error ? <p className="mt-6 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p> : null}
        {loading ? <p className="mt-6 text-sm text-slate-400">Loading room...</p> : null}

        <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(340px,0.85fr)]">
          <div className="space-y-6">
            <section className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
              <div className="min-w-0 rounded-[2rem] border border-white/10 bg-slate-950/60 p-5 shadow-xl shadow-slate-950/30 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Expenses paid</p>
                <p className="mt-4 break-words text-2xl font-semibold leading-tight text-white xl:text-3xl">{formatMoney(summary?.totalSpending ?? 0)}</p>
              </div>
              <div className="min-w-0 rounded-[2rem] border border-white/10 bg-slate-950/60 p-5 shadow-xl shadow-slate-950/30 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Fixed charges</p>
                <p className="mt-4 break-words text-2xl font-semibold leading-tight text-white xl:text-3xl">{formatMoney(summary?.totalFixedCharges ?? 0)}</p>
              </div>
              <div className="min-w-0 rounded-[2rem] border border-white/10 bg-slate-950/60 p-5 shadow-xl shadow-slate-950/30 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Total share base</p>
                <p className="mt-4 break-words text-2xl font-semibold leading-tight text-white xl:text-3xl">{formatMoney(summary?.totalObligation ?? 0)}</p>
              </div>
              <div className="min-w-0 rounded-[2rem] border border-white/10 bg-slate-950/60 p-5 shadow-xl shadow-slate-950/30 backdrop-blur">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Per member</p>
                <p className="mt-4 break-words text-2xl font-semibold leading-tight text-white xl:text-3xl">{formatMoney(summary?.fairShare ?? 0)}</p>
              </div>
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-slate-950/60 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold text-white">Fixed charges</h2>
                  <p className="mt-2 text-sm text-slate-400">Monthly shared charges like rent, internet, and cook fees.</p>
                </div>
                <button className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5" onClick={() => void loadRoomData(month)} type="button">
                  Refresh
                </button>
              </div>
              <div className="mt-6 space-y-3">
                {fixedCharges.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-8 text-sm text-slate-400">
                    No fixed charges added for this month yet.
                  </div>
                ) : (
                  fixedCharges.map((fixedCharge) => (
                    <div key={fixedCharge.id} className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <h3 className="text-lg font-medium text-white">{fixedCharge.title}</h3>
                        <p className="mt-1 text-sm text-slate-400">Split equally across {room?.members.length ?? 0} roommates</p>
                      </div>
                      <p className="break-words text-xl font-semibold text-emerald-200 sm:text-right">{formatMoney(fixedCharge.amount)}</p>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-slate-950/60 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold text-white">Expenses</h2>
                  <p className="mt-2 text-sm text-slate-400">Every paid expense recorded for {month}.</p>
                </div>
                <button className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5" onClick={() => void loadRoomData(month)} type="button">
                  Refresh
                </button>
              </div>
              <div className="mt-6 space-y-3">
                {expenses.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-8 text-sm text-slate-400">
                    No expenses recorded for this month yet.
                  </div>
                ) : (
                  expenses.map((expense) => {
                    const payer = memberMap.get(expense.paidBy);

                    return (
                      <div key={expense.id} className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                          <h3 className="text-lg font-medium text-white">{expense.title}</h3>
                          <p className="mt-1 text-sm text-slate-400">
                            Paid by {payer?.name ?? "Unknown"} on {formatDate(expense.date)}
                          </p>
                        </div>
                        <p className="break-words text-xl font-semibold text-cyan-200 sm:text-right">{formatMoney(expense.amount)}</p>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="rounded-[2rem] border border-white/10 bg-slate-950/60 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
              <h2 className="text-2xl font-semibold text-white">Add fixed charge</h2>
              <p className="mt-2 text-sm text-slate-400">Use this for monthly rent, cook, utilities, and other shared fixed costs.</p>
              <form className="mt-6 space-y-4" onSubmit={handleAddFixedCharge}>
                <input className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-300/50" placeholder="Monthly rent" value={fixedTitle} onChange={(event) => setFixedTitle(event.target.value)} required />
                <input className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-emerald-300/50" placeholder="25000" type="number" min="0.01" step="0.01" value={fixedAmount} onChange={(event) => setFixedAmount(event.target.value)} required />
                <button className="w-full rounded-2xl bg-emerald-300 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200 disabled:opacity-60" disabled={isPending || loading} type="submit">
                  {isPending ? "Saving charge..." : "Add fixed charge"}
                </button>
              </form>
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-slate-950/60 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
              <h2 className="text-2xl font-semibold text-white">Add expense</h2>
              <p className="mt-2 text-sm text-slate-400">Record who paid and let the summary update automatically.</p>
              <form className="mt-6 space-y-4" onSubmit={handleAddExpense}>
                <input className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50" placeholder="Dinner" value={title} onChange={(event) => setTitle(event.target.value)} required />
                <input className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50" placeholder="25.50" type="number" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} required />
                <select className="w-full rounded-2xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50" value={paidBy} onChange={(event) => setPaidBy(event.target.value)} required>
                  <option value="" disabled>
                    Select payer
                  </option>
                  {room?.members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
                </select>
                <input className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50" type="date" value={date} onChange={(event) => setDate(event.target.value)} required />
                <button className="w-full rounded-2xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-60" disabled={isPending || loading} type="submit">
                  {isPending ? "Saving expense..." : "Add expense"}
                </button>
              </form>
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-slate-950/60 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
              <h2 className="text-2xl font-semibold text-white">Summary</h2>
              <p className="mt-2 text-sm text-slate-400">Paid amount vs fair share for {month}.</p>
              <div className="mt-6 space-y-3">
                {summary?.members.map((member) => (
                  <div key={member.userId} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-medium text-white">{member.name}</h3>
                        <p className="text-sm text-slate-400">{member.email}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${member.balance >= 0 ? "bg-emerald-300/15 text-emerald-200" : "bg-amber-300/15 text-amber-200"}`}>
                        {member.balance >= 0 ? "Ahead" : "Owes"}
                      </span>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
                      <div>
                        <p className="text-slate-500">Paid</p>
                        <p className="mt-1 font-medium text-white">{formatMoney(member.paid)}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Share</p>
                        <p className="mt-1 font-medium text-white">{formatMoney(member.fairShare)}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Balance</p>
                        <p className={`mt-1 font-medium ${member.balance >= 0 ? "text-emerald-200" : "text-amber-200"}`}>
                          {formatMoney(member.balance)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
