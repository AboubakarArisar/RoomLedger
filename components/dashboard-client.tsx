"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState, useTransition } from "react";

type Room = {
  id: string;
  name: string;
  inviteCode: string;
  members: string[];
  createdAt: string;
};

export function DashboardClient() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomName, setRoomName] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  async function loadRooms() {
    setLoading(true);
    setError("");

    const response = await fetch("/api/rooms/my", { cache: "no-store" });
    const data = await response.json();

    if (response.status === 401) {
      router.push("/login");
      return;
    }

    if (!response.ok) {
      setError(data.message ?? "Unable to load rooms.");
      setLoading(false);
      return;
    }

    setRooms(data.rooms ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void loadRooms();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleCreateRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      const response = await fetch("/api/rooms", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ name: roomName })
      });

      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        setError(data.message ?? "Unable to create room.");
        return;
      }

      setRoomName("");
      setRooms((current) => [data.room, ...current]);
      router.push(`/rooms/${data.room.id}`);
    });
  }

  function handleJoinRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    startTransition(async () => {
      const response = await fetch("/api/rooms/join", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ inviteCode })
      });

      const data = await response.json();

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        setError(data.message ?? "Unable to join room.");
        return;
      }

      setInviteCode("");
      setRooms((current) => {
        const exists = current.some((room) => room.id === data.room.id);
        return exists ? current : [data.room, ...current];
      });
      router.push(`/rooms/${data.room.id}`);
    });
  }

  function handleLogout() {
    startTransition(async () => {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    });
  }

  return (
    <main className="min-h-screen px-6 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 rounded-[2rem] border border-white/10 bg-slate-950/60 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">Rooms</p>
            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">Dashboard</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
              Manage your shared rooms, jump into a monthly summary, or create a new place to track spending.
            </p>
          </div>
          <button className="rounded-2xl border border-white/10 px-4 py-3 text-sm font-medium text-slate-200 transition hover:bg-white/5 disabled:opacity-60" disabled={isPending} onClick={handleLogout} type="button">
            Log out
          </button>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="rounded-[2rem] border border-white/10 bg-slate-950/60 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-white">Your rooms</h2>
                <p className="mt-2 text-sm text-slate-400">Open a room to manage expenses and see monthly balances.</p>
              </div>
              <button className="rounded-2xl border border-white/10 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/5" onClick={() => void loadRooms()} type="button">
                Refresh
              </button>
            </div>

            {loading ? <p className="mt-8 text-sm text-slate-400">Loading rooms...</p> : null}
            {error ? <p className="mt-6 rounded-2xl border border-rose-400/20 bg-rose-400/10 px-4 py-3 text-sm text-rose-200">{error}</p> : null}

            {!loading && rooms.length === 0 ? (
              <div className="mt-8 rounded-3xl border border-dashed border-white/10 bg-white/5 p-8 text-sm text-slate-400">
                No rooms yet. Create one or join with an invite code.
              </div>
            ) : null}

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {rooms.map((room) => (
                <Link key={room.id} href={`/rooms/${room.id}`} className="group rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 to-slate-950 p-5 transition hover:border-cyan-300/40 hover:bg-slate-900">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-lg font-semibold text-white">{room.name}</h3>
                    <span className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan-200">
                      {room.members.length} members
                    </span>
                  </div>
                  <p className="mt-4 text-xs uppercase tracking-[0.24em] text-slate-500">Invite Code</p>
                  <p className="mt-1 text-sm font-medium text-slate-200">{room.inviteCode}</p>
                  <p className="mt-6 text-sm text-cyan-200 transition group-hover:text-cyan-100">Open room</p>
                </Link>
              ))}
            </div>
          </section>

          <div className="space-y-6">
            <section className="rounded-[2rem] border border-white/10 bg-slate-950/60 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
              <h2 className="text-2xl font-semibold text-white">Create room</h2>
              <p className="mt-2 text-sm text-slate-400">Start a new shared space and get a fresh invite code immediately.</p>
              <form className="mt-6 space-y-4" onSubmit={handleCreateRoom}>
                <input className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none transition focus:border-cyan-300/50" placeholder="Weekend trip" value={roomName} onChange={(event) => setRoomName(event.target.value)} required />
                <button className="w-full rounded-2xl bg-cyan-300 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-200 disabled:opacity-60" disabled={isPending} type="submit">
                  {isPending ? "Working..." : "Create room"}
                </button>
              </form>
            </section>

            <section className="rounded-[2rem] border border-white/10 bg-slate-950/60 p-6 shadow-xl shadow-slate-950/30 backdrop-blur">
              <h2 className="text-2xl font-semibold text-white">Join room</h2>
              <p className="mt-2 text-sm text-slate-400">Paste an invite code to join an existing room instantly.</p>
              <form className="mt-6 space-y-4" onSubmit={handleJoinRoom}>
                <input className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm uppercase tracking-[0.2em] text-white outline-none transition focus:border-emerald-300/50" placeholder="AB12CD34" value={inviteCode} onChange={(event) => setInviteCode(event.target.value.toUpperCase())} required />
                <button className="w-full rounded-2xl bg-emerald-300 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-200 disabled:opacity-60" disabled={isPending} type="submit">
                  {isPending ? "Working..." : "Join room"}
                </button>
              </form>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
