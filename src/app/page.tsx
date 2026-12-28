"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CITIES,
  QUESTS,
  STOPS,
  haversineM,
  mapsLink,
  questById,
  stopById,
  type CityId,
  type Quest,
  type Stop,
} from "@/lib/data";

type Theme = "auto" | "light" | "dark";
type Screen = "pick" | "discover" | "map" | "progress";

interface CheckIn {
  photo: string;
  note: string;
  status: "verified" | "flagged";
  distanceM: number | null;
  accuracyM: number | null;
  reason: string;
  at: string;
}

interface Feedback {
  again: string;
  blocked: string;
  bring: string;
}

interface Store {
  city: CityId | null;
  started: string[];
  checkins: Record<string, CheckIn>;
  feedback: Record<string, Feedback>;
  theme: Theme;
}

const KEY = "sq-test-v1";
const EMPTY: Store = {
  city: null,
  started: [],
  checkins: {},
  feedback: {},
  theme: "auto",
};

function loadStore(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    return { ...EMPTY, ...(JSON.parse(raw) as Partial<Store>) };
  } catch {
    return EMPTY;
  }
}

const fmtM = (m: number) =>
  m >= 1000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m)} m`;

export default function Home() {
  const [store, setStore] = useState<Store>(EMPTY);
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState<Screen>("pick");
  const [questId, setQuestId] = useState<string | null>(null);
  const [stopId, setStopId] = useState<string | null>(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    const s = loadStore();
    setStore(s);
    if (s.city) setScreen("discover");
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(store));
    } catch {
      setToast("Phone storage is full. Reset test data in My progress.");
    }
    if (store.theme === "auto") {
      delete document.documentElement.dataset.theme;
    } else {
      document.documentElement.dataset.theme = store.theme;
    }
  }, [store, ready]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const city: CityId = store.city ?? "ikeja";
  const cityQuests = QUESTS.filter((q) => q.city === city);
  const cityStops = STOPS.filter((s) => s.city === city);

  const questDone = useCallback(
    (q: Quest) => q.stops.filter((id) => store.checkins[id]).length,
    [store.checkins],
  );

  const pickCity = (c: CityId) => {
    setStore((s) => ({ ...s, city: c }));
    setQuestId(null);
    setScreen("discover");
  };

  const openQuest = (id: string) => {
    setQuestId(id);
    setStore((s) =>
      s.started.includes(id) ? s : { ...s, started: [...s.started, id] },
    );
  };

  const cycleTheme = () => {
    const next: Theme =
      store.theme === "auto" ? "light" : store.theme === "light" ? "dark" : "auto";
    setStore((s) => ({ ...s, theme: next }));
    setToast(`Theme: ${next === "auto" ? "Auto (phone setting)" : next}`);
  };

  if (!ready) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md items-center justify-center px-6">
        <p className="text-lg font-bold">Loading Side Quest…</p>
      </main>
    );
  }

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md pb-32">
      <header className="flex items-start justify-between px-5 pt-6">
        <div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white text-shadow-candy-title">
            Side Quest
          </h1>
          <p className="mt-1 text-sm font-bold text-ink/80">
            Test version · {CITIES[city].label}, {CITIES[city].sub}
          </p>
        </div>
        <button
          type="button"
          onClick={cycleTheme}
          aria-label={`Theme ${store.theme}. Tap to change.`}
          className="min-h-11 rounded-full bg-card px-4 py-2 text-sm font-extrabold text-ink shadow-candy-btn"
          style={{ "--d": "var(--card-edge)" } as React.CSSProperties}
        >
          {store.theme === "auto" ? "🌗 Auto" : store.theme === "light" ? "☀️ Light" : "🌙 Dark"}
        </button>
      </header>

      {screen === "pick" && (
        <main className="px-5 pt-8">
          <h2 className="text-2xl font-extrabold">Where is the quest?</h2>
          <p className="mt-2 font-semibold text-ink/80">
            Pick a city. Each one has 12 stops in 4 quests of 3. No account,
            your progress stays on this phone.
          </p>
          <div className="mt-6 grid gap-4">
            {(Object.keys(CITIES) as CityId[]).map((c) => {
              const stops = STOPS.filter((s) => s.city === c);
              const visited = stops.filter((s) => s.visited).length;
              const done = stops.filter((s) => store.checkins[s.id]).length;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => pickCity(c)}
                  className="rounded-[26px] bg-card p-5 text-left shadow-candy-card"
                >
                  <span className="text-4xl" aria-hidden>{CITIES[c].icon}</span>
                  <span className="mt-2 block text-2xl font-extrabold">
                    {CITIES[c].label}, {CITIES[c].sub}
                  </span>
                  <span className="mt-1 block font-semibold text-muted">
                    12 stops · 4 quests · Tunde has been to {visited}
                    {done > 0 ? ` · you have checked in at ${done}` : ""}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-6 rounded-2xl bg-chip p-4 text-sm font-semibold text-ink">
            This is a test build. Costs and times are estimates to verify, and
            stops marked Photo check-in do not have a confirmed location yet, so your photo and note are the proof there.
          </p>
        </main>
      )}

      {screen !== "pick" && questId === null && (
        <main className="px-5 pt-6">
          {screen === "discover" && (
            <Discover
              quests={cityQuests}
              questDone={questDone}
              onOpen={openQuest}
              onSwitchCity={() => setScreen("pick")}
              city={city}
            />
          )}
          {screen === "map" && (
            <QuestMap
              stops={cityStops}
              quests={cityQuests}
              checkins={store.checkins}
              onStop={setStopId}
              onQuest={openQuest}
            />
          )}
          {screen === "progress" && (
            <Progress
              store={store}
              questDone={questDone}
              onOpen={openQuest}
              onReset={() => {
                setStore((s) => ({ ...EMPTY, theme: s.theme }));
                setQuestId(null);
                setScreen("pick");
                setToast("Test data cleared. Fresh start.");
              }}
            />
          )}
        </main>
      )}

      {questId !== null && (
        <QuestView
          quest={questById(questId)}
          checkins={store.checkins}
          feedback={store.feedback[questId]}
          onBack={() => setQuestId(null)}
          onStop={setStopId}
          onFeedback={(fb) =>
            setStore((s) => ({
              ...s,
              feedback: { ...s.feedback, [questId]: fb },
            }))
          }
          toast={setToast}
        />
      )}

      {stopId !== null && (
        <StopSheet
          stop={stopById(stopId)}
          existing={store.checkins[stopId]}
          onClose={() => setStopId(null)}
          onSave={(ci) => {
            setStore((s) => ({
              ...s,
              checkins: { ...s.checkins, [stopId]: ci },
            }));
            setStopId(null);
            setToast(
              ci.status === "verified"
                ? "Checked in. Verified ✓"
                : "Checked in, flagged for the host.",
            );
          }}
        />
      )}

      {toast && (
        <div
          role="status"
          className="fixed inset-x-5 bottom-28 z-50 mx-auto max-w-md rounded-2xl bg-plum px-4 py-3 text-center font-bold text-white shadow-lg"
        >
          {toast}
        </div>
      )}

      <nav
        aria-label="Main"
        className="fixed inset-x-4 bottom-4 z-40 mx-auto grid max-w-md grid-cols-3 gap-1 rounded-[24px] bg-card p-2 shadow-candy-nav"
        style={{ marginBottom: "env(safe-area-inset-bottom)" }}
      >
        {(
          [
            ["discover", "🧭", "Discover"],
            ["map", "🗺️", "Quest map"],
            ["progress", "⭐", "My progress"],
          ] as [Screen, string, string][]
        ).map(([id, icon, label]) => (
          <button
            key={id}
            type="button"
            aria-current={screen === id && questId === null ? "page" : undefined}
            onClick={() => {
              setQuestId(null);
              setScreen(store.city ? id : "pick");
            }}
            className={`min-h-11 whitespace-nowrap rounded-2xl px-1 py-2 text-[13px] font-extrabold ${
              screen === id && questId === null
                ? "bg-purple text-white shadow-candy-btn"
                : "text-muted"
            }`}
          >
            <span aria-hidden>{icon}</span> {label}
          </button>
        ))}
      </nav>
    </div>
  );
}

function Discover({
  quests,
  questDone,
  onOpen,
  onSwitchCity,
  city,
}: {
  quests: Quest[];
  questDone: (q: Quest) => number;
  onOpen: (id: string) => void;
  onSwitchCity: () => void;
  city: CityId;
}) {
  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-2xl font-extrabold">
          Quests in {CITIES[city].label}
        </h2>
        <button
          type="button"
          onClick={onSwitchCity}
          className="min-h-11 rounded-full bg-chip px-4 py-2 text-sm font-extrabold text-ink"
        >
          Switch city
        </button>
      </div>
      <p className="mt-1 font-semibold text-ink/80">
        3 stops each. Start at the meeting point, check in with a photo and a
        note at every stop.
      </p>
      <div className="mt-5 grid gap-4">
        {quests.map((q) => {
          const done = questDone(q);
          const first = stopById(q.stops[0]);
          return (
            <article key={q.id} className="rounded-[26px] bg-card p-5 shadow-candy-card">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="candy-node flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-white text-2xl"
                  style={{ "--c": q.color, "--d": q.shadow } as React.CSSProperties}
                >
                  {q.icon}
                </span>
                <div className="min-w-0">
                  <h3 className="text-xl font-extrabold leading-tight">{q.name}</h3>
                  <p className="text-sm font-bold text-muted">
                    {q.time} · {q.cost}
                  </p>
                </div>
                <span className="ml-auto shrink-0 rounded-full bg-chip px-3 py-1 text-sm font-extrabold">
                  {done}/3
                </span>
              </div>
              <ol className="mt-4 grid gap-1 font-semibold">
                {q.stops.map((id, i) => {
                  const s = stopById(id);
                  return (
                    <li key={id} className="flex flex-wrap items-center gap-2">
                      <span aria-hidden>{s.icon}</span>
                      <span>
                        {i + 1}. {s.name}
                      </span>
                      {s.visited && (
                        <span className="shrink-0 whitespace-nowrap rounded-full bg-perk px-2 py-0.5 text-xs font-extrabold text-perk-ink">
                          Tunde has been here
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
              <p className="mt-3 text-sm font-bold text-muted">
                📍 Meeting point: {first.name}, {first.area}
              </p>
              <button
                type="button"
                onClick={() => onOpen(q.id)}
                className="mt-4 min-h-11 w-full rounded-full py-3 font-extrabold text-white shadow-candy-btn text-shadow-candy-btn"
                style={{ background: q.color, "--d": q.shadow } as React.CSSProperties}
              >
                {done === 3 ? "See finish 🏁" : done > 0 ? "Continue quest" : "Start quest"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function QuestMap({
  stops,
  quests,
  checkins,
  onStop,
  onQuest,
}: {
  stops: Stop[];
  quests: Quest[];
  checkins: Record<string, CheckIn>;
  onStop: (id: string) => void;
  onQuest: (id: string) => void;
}) {
  const ordered = quests.flatMap((q) =>
    q.stops.map((id) => ({ stop: stopById(id), quest: q })),
  );
  const rowH = 118;
  const height = ordered.length * rowH + 40;
  const xs = [30, 68, 42, 74, 28, 62, 38, 70, 30, 66, 44, 72];
  const points = ordered.map((_, i) => ({
    x: xs[i % xs.length],
    y: 50 + i * rowH,
  }));
  const path = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x * 4} ${p.y}`)
    .join(" ");

  return (
    <section>
      <h2 className="text-2xl font-extrabold">Quest map</h2>
      <p className="mt-1 font-semibold text-ink/80">
        All 12 stops on the winding path, grouped by quest. Tap a stop to see
        it and check in.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {quests.map((q) => {
          const done = q.stops.filter((id) => checkins[id]).length;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onQuest(q.id)}
              aria-label={`${q.name}, ${done} of 3 stops done`}
              className="shadow-candy-btn flex min-h-[104px] flex-col items-start justify-between gap-2 rounded-[22px] p-3 text-left text-white transition-transform active:scale-[0.98]"
              style={
                {
                  background: `linear-gradient(145deg, ${q.color}, ${q.shadow})`,
                  "--d": q.shadow,
                } as React.CSSProperties
              }
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/25 text-xl shadow-inner">
                <span aria-hidden>{q.icon}</span>
              </span>
              <span className="text-[15px] font-extrabold leading-tight">
                {q.name}
              </span>
              <span className="flex items-center gap-1.5 text-xs font-bold text-white/90">
                <span className="flex gap-1" aria-hidden>
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className={`h-2 w-2 rounded-full ${i < done ? "bg-white" : "bg-white/35"}`}
                    />
                  ))}
                </span>
                {done}/3 stops
              </span>
            </button>
          );
        })}
      </div>
      <div
        className="world-map-bg relative mt-5 overflow-hidden rounded-[30px] shadow-candy-card"
        style={{ height }}
      >
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox={`0 0 400 ${height}`}
          preserveAspectRatio="none"
          aria-hidden
        >
          <path d={path} fill="none" stroke="#e2ae3a" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" opacity="0.55" />
          <path d={path} fill="none" stroke="#fff1c9" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="2 14" />
        </svg>
        {ordered.map(({ stop, quest }, i) => {
          const ci = checkins[stop.id];
          const p = points[i];
          return (
            <div
              key={stop.id}
              className="absolute flex w-36 -translate-x-1/2 flex-col items-center"
              style={{ left: `${p.x}%`, top: p.y - 34 }}
            >
              <button
                type="button"
                onClick={() => onStop(stop.id)}
                aria-label={`${stop.name}${ci ? `, checked in ${ci.status}` : ""}`}
                className="candy-node relative flex h-[68px] w-[68px] items-center justify-center rounded-full border-4 border-white text-3xl"
                style={
                  {
                    "--c": ci ? (ci.status === "verified" ? "#3BBF5A" : "#FFB020") : quest.color,
                    "--d": ci ? (ci.status === "verified" ? "#23873C" : "#C46F00") : quest.shadow,
                  } as React.CSSProperties
                }
              >
                <span aria-hidden>{ci ? (ci.status === "verified" ? "✓" : "!") : stop.icon}</span>
                <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-extrabold text-plum shadow">
                  {stop.n}
                </span>
              </button>
              <span className="mt-1 rounded-[14px] bg-white/95 px-2 py-0.5 text-center text-xs font-extrabold leading-tight text-plum shadow-candy-label">
                {stop.name}
              </span>
            </div>
          );
        })}
        <span className="sr-only">{stops.length} stops on this map</span>
      </div>
    </section>
  );
}

function Progress({
  store,
  questDone,
  onOpen,
  onReset,
}: {
  store: Store;
  questDone: (q: Quest) => number;
  onOpen: (id: string) => void;
  onReset: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const totalDone = Object.keys(store.checkins).length;
  const flagged = Object.values(store.checkins).filter(
    (c) => c.status === "flagged",
  ).length;
  return (
    <section>
      <h2 className="text-2xl font-extrabold">My progress</h2>
      <div className="mt-4 grid grid-cols-3 gap-3 text-center">
        {[
          [`${totalDone}/24`, "stops done"],
          [`${QUESTS.filter((q) => questDone(q) === 3).length}/8`, "quests finished"],
          [`${flagged}`, "flagged"],
        ].map(([big, small]) => (
          <div key={small} className="rounded-[18px] bg-card p-3 shadow-candy-card">
            <p className="text-xl font-extrabold">{big}</p>
            <p className="text-xs font-bold text-muted">{small}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-3">
        {QUESTS.map((q) => {
          const done = questDone(q);
          const started = store.started.includes(q.id);
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onOpen(q.id)}
              className="flex min-h-11 items-center gap-3 rounded-[20px] bg-card p-4 text-left shadow-candy-card"
            >
              <span aria-hidden className="text-2xl">{q.icon}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold leading-tight">{q.name}</span>
                <span className="block text-sm font-bold text-muted">
                  {CITIES[q.city].label} ·{" "}
                  {done === 3 ? "Finished 🏁" : started ? "Started" : "Not started"}
                </span>
              </span>
              <span className="rounded-full bg-chip px-3 py-1 font-extrabold">{done}/3</span>
            </button>
          );
        })}
      </div>
      <div className="mt-8 rounded-[20px] bg-card p-4 shadow-candy-card">
        <h3 className="font-extrabold">Tester reset</h3>
        <p className="mt-1 text-sm font-semibold text-muted">
          Clears check-ins, photos, notes and feedback on this phone so the
          next group can start clean.
        </p>
        {confirm ? (
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onReset}
              className="min-h-11 rounded-full bg-err py-2 font-extrabold text-white"
            >
              Yes, clear it
            </button>
            <button
              type="button"
              onClick={() => setConfirm(false)}
              className="min-h-11 rounded-full bg-chip py-2 font-extrabold text-ink"
            >
              Keep my progress
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirm(true)}
            className="mt-3 min-h-11 w-full rounded-full bg-chip py-2 font-extrabold text-ink"
          >
            Reset test data
          </button>
        )}
      </div>
    </section>
  );
}

function QuestView({
  quest,
  checkins,
  feedback,
  onBack,
  onStop,
  onFeedback,
  toast,
}: {
  quest: Quest;
  checkins: Record<string, CheckIn>;
  feedback?: Feedback;
  onBack: () => void;
  onStop: (id: string) => void;
  onFeedback: (fb: Feedback) => void;
  toast: (msg: string) => void;
}) {
  const done = quest.stops.filter((id) => checkins[id]).length;
  const finished = done === 3;
  const first = stopById(quest.stops[0]);

  const invite = [
    `Side Quest test: ${quest.name} (${CITIES[quest.city].label}, ${CITIES[quest.city].sub})`,
    `Meeting point: ${first.name}, ${first.area}`,
    `Stops: ${quest.stops.map((id) => stopById(id).name).join(" → ")}`,
    `${quest.time}. ${quest.cost}.`,
    `Check in at each stop with a photo and a note.`,
  ].join("\n");

  const result = [
    `We finished ${quest.name} in ${CITIES[quest.city].label} 🏁`,
    ...quest.stops.map((id) => {
      const s = stopById(id);
      const ci = checkins[id];
      return `${s.name}: ${ci ? (ci.status === "verified" ? "verified ✓" : "flagged for host") : "not done"}${ci?.note ? `, "${ci.note}"` : ""}`;
    }),
  ].join("\n");

  return (
    <main className="px-5 pt-6">
      <button
        type="button"
        onClick={onBack}
        className="min-h-11 rounded-full bg-card px-4 py-2 font-extrabold text-ink shadow-candy-btn"
        style={{ "--d": "var(--card-edge)" } as React.CSSProperties}
      >
        ← Back
      </button>
      <article className="mt-4 rounded-[26px] bg-card p-5 shadow-candy-card">
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="candy-node flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-4 border-white text-3xl"
            style={{ "--c": quest.color, "--d": quest.shadow } as React.CSSProperties}
          >
            {quest.icon}
          </span>
          <div>
            <h2 className="text-2xl font-extrabold leading-tight">{quest.name}</h2>
            <p className="font-bold text-muted">
              {CITIES[quest.city].label}, {CITIES[quest.city].sub} · {done}/3 stops
            </p>
            <p className="text-sm font-bold text-muted">
              {quest.time} · {quest.cost}
            </p>
          </div>
        </div>
        <p className="mt-3 font-semibold">
          📍 Meeting point: {first.name}, {first.area}
        </p>
        <CopyButton text={invite} label="Copy WhatsApp invite" toast={toast} />
      </article>

      <ol className="mt-5 grid gap-4">
        {quest.stops.map((id, i) => {
          const s = stopById(id);
          const ci = checkins[id];
          return (
            <li key={id} className="rounded-[26px] bg-card p-5 shadow-candy-card">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden
                  className="candy-node flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 border-white text-2xl"
                  style={
                    {
                      "--c": ci ? (ci.status === "verified" ? "#3BBF5A" : "#FFB020") : quest.color,
                      "--d": ci ? (ci.status === "verified" ? "#23873C" : "#C46F00") : quest.shadow,
                    } as React.CSSProperties
                  }
                >
                  {ci ? (ci.status === "verified" ? "✓" : "!") : s.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-extrabold leading-tight">
                    {i + 1}. {s.name}
                  </h3>
                  <p className="text-sm font-bold text-muted">
                    {s.area} · {s.category}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${s.visited ? "bg-perk text-perk-ink" : "bg-chip text-ink"}`}>
                      {s.visited ? "Tunde has been here" : "To verify"}
                    </span>
                    <span className="rounded-full bg-chip px-2 py-0.5 text-xs font-extrabold text-ink">
                      {s.lat !== null ? "Location check on" : "Photo check-in"}
                    </span>
                    {ci && (
                      <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${ci.status === "verified" ? "bg-status-ok text-status-ok-ink" : "bg-perk text-perk-ink"}`}>
                        {ci.status === "verified" ? "Verified ✓" : "Flagged for host"}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {ci ? (
                <div className="mt-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ci.photo} alt={`Check-in photo at ${s.name}`} className="max-h-56 w-full rounded-2xl object-cover" />
                  <p className="mt-2 font-semibold">“{ci.note}”</p>
                  <p className="text-sm font-bold text-muted">{ci.reason}</p>
                  <button
                    type="button"
                    onClick={() => onStop(id)}
                    className="mt-3 min-h-11 w-full rounded-full bg-chip py-2 font-extrabold text-ink"
                  >
                    Redo check-in
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onStop(id)}
                  className="mt-4 min-h-11 w-full rounded-full py-3 font-extrabold text-white shadow-candy-btn text-shadow-candy-btn"
                  style={{ background: quest.color, "--d": quest.shadow } as React.CSSProperties}
                >
                  Open stop & check in
                </button>
              )}
            </li>
          );
        })}
      </ol>

      {finished && (
        <Finish quest={quest} checkins={checkins} feedback={feedback} onFeedback={onFeedback} result={result} toast={toast} />
      )}
    </main>
  );
}

function Finish({
  quest,
  checkins,
  feedback,
  onFeedback,
  result,
  toast,
}: {
  quest: Quest;
  checkins: Record<string, CheckIn>;
  feedback?: Feedback;
  onFeedback: (fb: Feedback) => void;
  result: string;
  toast: (msg: string) => void;
}) {
  const [fb, setFb] = useState<Feedback>(feedback ?? { again: "", blocked: "", bring: "" });
  const flagged = quest.stops.filter((id) => checkins[id]?.status === "flagged");
  return (
    <section className="mt-6 rounded-[26px] bg-card p-5 shadow-candy-card">
      <h2 className="text-2xl font-extrabold">Quest finished 🏁</h2>
      <p className="mt-1 font-semibold text-muted">
        {flagged.length === 0
          ? "All 3 stops verified. Clean run."
          : `${flagged.length} stop${flagged.length > 1 ? "s were" : " was"} flagged for the host: ${flagged.map((id) => stopById(id).name).join(", ")}.`}
      </p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {quest.stops.map((id) => (
          <figure key={id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={checkins[id].photo} alt={`Check-in photo at ${stopById(id).name}`} className="h-24 w-full rounded-2xl object-cover" />
            <figcaption className="mt-1 text-center text-xs font-extrabold leading-tight">
              {stopById(id).name}
              <span className="block text-muted">
                {checkins[id].status === "verified" ? "Verified ✓" : "Flagged"}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
      <CopyButton text={result} label="Copy WhatsApp result" toast={toast} />
      <h3 className="mt-6 text-lg font-extrabold">Quick feedback</h3>
      {(
        [
          ["again", "Would you do another quest?"],
          ["blocked", "What nearly stopped you?"],
          ["bring", "Who would you bring next time?"],
        ] as [keyof Feedback, string][]
      ).map(([key, label]) => (
        <div key={key} className="mt-3">
          <label htmlFor={`fb-${key}`} className="font-bold">{label}</label>
          <input
            id={`fb-${key}`}
            value={fb[key]}
            onChange={(e) => setFb({ ...fb, [key]: e.target.value })}
            className="mt-1 min-h-11 w-full rounded-2xl border-2 border-card-edge bg-field px-3 py-2 font-semibold text-field-ink"
          />
        </div>
      ))}
      <button
        type="button"
        onClick={() => {
          onFeedback(fb);
          toast("Feedback saved on this phone. Thank you.");
        }}
        className="mt-4 min-h-11 w-full rounded-full bg-purple py-3 font-extrabold text-white shadow-candy-btn"
      >
        Save feedback
      </button>
      {feedback && (
        <p className="mt-2 text-center text-sm font-bold text-muted">
          Saved feedback is on this phone. You can update and save again.
        </p>
      )}
    </section>
  );
}

function CopyButton({
  text,
  label,
  toast,
}: {
  text: string;
  label: string;
  toast: (msg: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          toast("Copied. Paste it into WhatsApp.");
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          ta.remove();
          toast("Copied. Paste it into WhatsApp.");
        }
      }}
      className="mt-4 min-h-11 w-full rounded-full bg-chip py-2 font-extrabold text-ink"
    >
      📋 {label}
    </button>
  );
}

type GpsState =
  | { kind: "idle" }
  | { kind: "watching"; accuracyM: number | null; distanceM: number | null }
  | { kind: "done"; accuracyM: number; distanceM: number | null }
  | { kind: "denied" }
  | { kind: "unavailable" }
  | { kind: "timeout" };

interface PinCapture {
  stopId: string;
  stopName: string;
  lat: number;
  lng: number;
  accuracyM: number;
  at: string;
}

type CaptureState =
  | { kind: "idle" }
  | { kind: "watching"; best: PinCapture | null }
  | { kind: "done"; best: PinCapture }
  | { kind: "rough"; best: PinCapture }
  | { kind: "denied" }
  | { kind: "unavailable" }
  | { kind: "timeout" };

const CAPTURE_KEY = "sq-pin-captures-v1";

function loadCaptures(): Record<string, PinCapture> {
  try {
    const raw = localStorage.getItem(CAPTURE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, PinCapture>) : {};
  } catch {
    return {};
  }
}

const captureText = (c: PinCapture) =>
  `Pin capture: ${c.stopName}\n${c.lat.toFixed(6)}, ${c.lng.toFixed(6)}\nAccuracy about ${Math.round(c.accuracyM)} m`;

function StopSheet({
  stop,
  existing,
  onClose,
  onSave,
}: {
  stop: Stop;
  existing?: CheckIn;
  onClose: () => void;
  onSave: (ci: CheckIn) => void;
}) {
  const [photo, setPhoto] = useState(existing?.photo ?? "");
  const [note, setNote] = useState(existing?.note ?? "");
  const [gps, setGps] = useState<GpsState>({ kind: "idle" });
  const [error, setError] = useState("");
  const watchRef = useRef<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const captureWatchRef = useRef<number | null>(null);
  const captureTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [capture, setCapture] = useState<CaptureState>({ kind: "idle" });
  const [captures, setCaptures] = useState<Record<string, PinCapture>>({});
  const [copied, setCopied] = useState("");
  const radius = stop.large ? 500 : 300;

  useEffect(() => {
    setCaptures(loadCaptures());
  }, []);

  const stopWatch = useCallback(() => {
    if (watchRef.current !== null) {
      navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
    }
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const stopCapture = useCallback(() => {
    if (captureWatchRef.current !== null) {
      navigator.geolocation.clearWatch(captureWatchRef.current);
      captureWatchRef.current = null;
    }
    if (captureTimerRef.current) {
      clearTimeout(captureTimerRef.current);
      captureTimerRef.current = null;
    }
  }, []);

  useEffect(
    () => () => {
      stopWatch();
      stopCapture();
    },
    [stopWatch, stopCapture],
  );

  const saveCapture = useCallback((c: PinCapture) => {
    setCaptures((prev) => {
      const next = { ...prev, [c.stopId]: c };
      try {
        localStorage.setItem(CAPTURE_KEY, JSON.stringify(next));
      } catch {
        // Capture still shows on screen and can be copied.
      }
      return next;
    });
  }, []);

  const startCapture = () => {
    setCopied("");
    if (!("geolocation" in navigator)) {
      setCapture({ kind: "unavailable" });
      return;
    }
    stopWatch();
    stopCapture();
    let best: PinCapture | null = null;
    setCapture({ kind: "watching", best: null });
    captureWatchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const candidate: PinCapture = {
          stopId: stop.id,
          stopName: stop.name,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyM: pos.coords.accuracy,
          at: new Date().toISOString(),
        };
        if (!best || candidate.accuracyM < best.accuracyM) best = candidate;
        setCapture({ kind: "watching", best });
        if (best.accuracyM <= 15) {
          stopCapture();
          saveCapture(best);
          setCapture({ kind: "done", best });
        }
      },
      (err) => {
        stopCapture();
        if (err.code === err.PERMISSION_DENIED) setCapture({ kind: "denied" });
        else if (err.code === err.TIMEOUT && !best) setCapture({ kind: "timeout" });
        else if (best && best.accuracyM <= 50) {
          saveCapture(best);
          setCapture({ kind: "done", best });
        } else if (best) setCapture({ kind: "rough", best });
        else setCapture({ kind: "unavailable" });
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    );
    captureTimerRef.current = setTimeout(() => {
      stopCapture();
      if (best && best.accuracyM <= 50) {
        saveCapture(best);
        setCapture({ kind: "done", best });
      } else if (best) {
        setCapture({ kind: "rough", best });
      } else {
        setCapture({ kind: "timeout" });
      }
    }, 20000);
  };

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(label);
  };

  const startGps = () => {
    setError("");
    if (!("geolocation" in navigator)) {
      setGps({ kind: "unavailable" });
      return;
    }
    stopWatch();
    stopCapture();
    let best: { accuracyM: number; distanceM: number | null } | null = null;
    setGps({ kind: "watching", accuracyM: null, distanceM: null });
    watchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const distanceM =
          stop.lat !== null && stop.lng !== null
            ? haversineM(pos.coords.latitude, pos.coords.longitude, stop.lat, stop.lng)
            : null;
        if (!best || pos.coords.accuracy < best.accuracyM) {
          best = { accuracyM: pos.coords.accuracy, distanceM };
        }
        setGps({ kind: "watching", accuracyM: best.accuracyM, distanceM: best.distanceM });
        if (best.accuracyM <= 30) {
          stopWatch();
          setGps({ kind: "done", accuracyM: best.accuracyM, distanceM: best.distanceM });
        }
      },
      (err) => {
        stopWatch();
        if (err.code === err.PERMISSION_DENIED) setGps({ kind: "denied" });
        else if (err.code === err.TIMEOUT) setGps({ kind: "timeout" });
        else setGps({ kind: "unavailable" });
      },
      { enableHighAccuracy: true, timeout: 25000, maximumAge: 0 },
    );
    timerRef.current = setTimeout(() => {
      stopWatch();
      if (best) {
        setGps({ kind: "done", accuracyM: best.accuracyM, distanceM: best.distanceM });
      } else {
        setGps({ kind: "timeout" });
      }
    }, 25000);
  };

  const onPhoto = (file: File | undefined) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 900 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
      setPhoto(canvas.toDataURL("image/jpeg", 0.72));
      URL.revokeObjectURL(url);
      setError("");
    };
    img.onerror = () => setError("That photo could not be read. Try another one.");
    img.src = url;
  };

  const gpsNumbers =
    gps.kind === "watching" || gps.kind === "done"
      ? { accuracyM: gps.accuracyM, distanceM: gps.distanceM }
      : { accuracyM: null, distanceM: null };

  const withinRadius =
    gpsNumbers.distanceM !== null && gpsNumbers.distanceM <= radius;

  const submit = (anyway: boolean) => {
    if (!photo) {
      setError("Add a photo first. The photo is your main proof you were here.");
      return;
    }
    if (!note.trim()) {
      setError("Add a short note first, even one line about the stop.");
      return;
    }
    if (!anyway && !withinRadius) {
      setError(
        stop.lat === null
          ? "This is a photo check-in stop, so location cannot verify you here. Use Check in anyway and it will be flagged for the host."
          : gpsNumbers.distanceM === null
            ? "No GPS fix yet. Tap Find my location, or use Check in anyway and it will be flagged for the host."
            : `You look about ${fmtM(gpsNumbers.distanceM)} from this stop, outside the ${radius} m check-in radius. Move closer, or use Check in anyway and it will be flagged for the host.`,
      );
      return;
    }
    stopWatch();
    const verified = !anyway && withinRadius;
    const reason = verified
      ? `Verified by location: about ${fmtM(gpsNumbers.distanceM ?? 0)} away.`
      : stop.lat === null
        ? "Flagged for host: photo check-in stop, photo and note are the proof."
        : gpsNumbers.distanceM !== null
          ? `Flagged for host: checked in anyway at about ${fmtM(gpsNumbers.distanceM)} from the stop.`
          : "Flagged for host: checked in anyway without a GPS fix, photo and note are the proof.";
    onSave({
      photo,
      note: note.trim(),
      status: verified ? "verified" : "flagged",
      distanceM: gpsNumbers.distanceM,
      accuracyM: gpsNumbers.accuracyM,
      reason,
      at: new Date().toISOString(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-scrim" role="dialog" aria-modal="true" aria-label={stop.name}>
      <div className="animate-sheet-up max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-sheet p-5 pb-8">
        <div className="flex items-start gap-3">
          <span aria-hidden className="text-4xl">{stop.icon}</span>
          <div className="min-w-0 flex-1">
            <h2 className="text-2xl font-extrabold leading-tight">{stop.name}</h2>
            <p className="font-bold text-muted">
              {stop.area} · {stop.category}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopWatch();
              stopCapture();
              onClose();
            }}
            aria-label="Close"
            className="min-h-11 min-w-11 rounded-full bg-chip text-lg font-extrabold text-ink"
          >
            ✕
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-1">
          <span className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${stop.visited ? "bg-perk text-perk-ink" : "bg-chip text-ink"}`}>
            {stop.visited ? "Tunde has been here" : "To verify"}
          </span>
          <span className="rounded-full bg-chip px-2 py-0.5 text-xs font-extrabold text-ink">
            {stop.lat !== null ? "Location check on" : "Photo check-in"}
          </span>
          <span className="rounded-full bg-chip px-2 py-0.5 text-xs font-extrabold text-ink">
            Check-in radius {radius} m
          </span>
        </div>

        <p className="mt-3 font-semibold">{stop.tip}</p>
        {!stop.visited && (
          <p className="mt-2 text-sm font-semibold text-muted">
            Tunde has not been here yet, so there is no host note for this
            stop. Your test visit helps verify it.
          </p>
        )}
        {stop.visited && (
          <p className="mt-2 text-sm font-semibold text-muted">
            Tunde has been here. Host note to add after the test.
          </p>
        )}
        <p className="mt-2 text-sm font-bold text-muted">
          Best time: {stop.best} · Cost: {stop.cost}
        </p>
        <a
          href={mapsLink(stop)}
          target="_blank"
          rel="noreferrer"
          className="mt-3 flex min-h-11 items-center justify-center rounded-full bg-chip py-2 font-extrabold text-ink"
        >
          🧭 {stop.lat !== null ? "Directions in Google Maps" : "Find it in Google Maps"}
        </a>

        <section className="mt-6 rounded-3xl border-2 border-dashed border-card-edge p-4" aria-label="Pin capture">
          <h3 className="text-lg font-extrabold">📌 Pin capture</h3>
          <p className="mt-1 text-sm font-semibold text-muted">
            For fixing this stop&apos;s pin. Stand at the entrance, tap capture,
            and keep this open while it settles. Then copy the coordinates and
            paste them into the chat with Rio. Captures save on this phone, so you can copy all of them when you are back.
          </p>
          <button
            type="button"
            onClick={startCapture}
            disabled={capture.kind === "watching"}
            className="mt-3 min-h-11 w-full rounded-full bg-purple py-3 font-extrabold text-white shadow-candy-btn disabled:opacity-60"
          >
            {capture.kind === "watching"
              ? "Capturing… stand at the entrance"
              : captures[stop.id]
                ? "Capture this entrance again"
                : "Capture entrance coordinates"}
          </button>
          <div aria-live="polite" className="mt-2 grid gap-2">
            {capture.kind === "watching" && (
              <div
                className={`rounded-2xl p-3 font-semibold ${capture.best && capture.best.accuracyM <= 50 ? "bg-status-ok text-status-ok-ink" : "bg-perk text-perk-ink"}`}
              >
                {!capture.best ? (
                  <p>Finding your exact spot, keep this open. Target: accuracy 50 m or better.</p>
                ) : capture.best.accuracyM <= 50 ? (
                  <>
                    <p className="text-lg font-extrabold">
                      ✓ Good enough: accuracy about {Math.round(capture.best.accuracyM)} m
                    </p>
                    <p className="text-sm">
                      That is inside the 50 m target. Keep standing here a few
                      more seconds for a tighter fix, or use this capture now.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const best = capture.best;
                        if (!best) return;
                        stopCapture();
                        saveCapture(best);
                        setCapture({ kind: "done", best });
                      }}
                      className="mt-2 min-h-11 w-full rounded-full bg-done py-3 font-extrabold text-white shadow-candy-btn"
                    >
                      Use this capture now
                    </button>
                  </>
                ) : (
                  <p>
                    Not yet: accuracy about {Math.round(capture.best.accuracyM)} m.
                    Target is 50 m or better. Stay just outside the entrance,
                    away from cover, and let it settle.
                  </p>
                )}
              </div>
            )}
            {capture.kind === "done" && (
              <div className="rounded-2xl bg-status-ok p-3 font-semibold text-status-ok-ink">
                <p className="text-lg font-extrabold">
                  ✓ Good enough to send. Captured for {stop.name}:
                </p>
                <p className="mt-1 break-all text-lg font-extrabold">
                  {capture.best.lat.toFixed(6)}, {capture.best.lng.toFixed(6)}
                </p>
                <p className="text-sm">
                  Accuracy about {Math.round(capture.best.accuracyM)} m.
                  {stop.lat !== null &&
                    stop.lng !== null &&
                    ` That is about ${fmtM(haversineM(capture.best.lat, capture.best.lng, stop.lat, stop.lng))} from the pin currently in the app.`}
                </p>
              </div>
            )}
            {capture.kind === "idle" && captures[stop.id] && (
              <p className="rounded-2xl bg-chip p-3 font-semibold text-ink">
                Saved capture for this stop: {captures[stop.id].lat.toFixed(6)},{" "}
                {captures[stop.id].lng.toFixed(6)} (accuracy about{" "}
                {Math.round(captures[stop.id].accuracyM)} m).
              </p>
            )}
            {capture.kind === "rough" && (
              <p className="rounded-2xl bg-perk p-3 font-semibold text-perk-ink">
                Too rough to trust: accuracy about{" "}
                {Math.round(capture.best.accuracyM)} m, so this was not saved.
                Step just outside the entrance, away from cover, and capture
                again. Target is 50 m or better, so this does not count yet.
              </p>
            )}
            {capture.kind === "denied" && (
              <p className="rounded-2xl bg-status-no p-3 font-semibold text-status-no-ink">
                Location permission denied. Allow location for this site in
                your browser settings, then capture again.
              </p>
            )}
            {(capture.kind === "timeout" || capture.kind === "unavailable") && (
              <p className="rounded-2xl bg-perk p-3 font-semibold text-perk-ink">
                No exact fix yet. Step just outside the entrance, away from
                cover, and capture again.
              </p>
            )}
          </div>
          <p className="mt-3 text-center text-sm font-bold text-muted">
            Saved captures on this phone: {Object.keys(captures).length}
            {Object.keys(captures).length > 0 &&
              ` (${Object.values(captures).map((c) => c.stopName).join(", ")})`}
          </p>
          {Object.keys(captures).length === 0 && (
            <p className="mt-2 rounded-2xl bg-chip p-3 text-center text-sm font-semibold text-ink">
              No saved captures yet, so there is nothing to copy. The copy
              buttons appear here after your first green &ldquo;Good enough to
              send&rdquo; capture at an entrance.
            </p>
          )}
          {(capture.kind === "done" || (capture.kind === "idle" && captures[stop.id])) && (
            <button
              type="button"
              onClick={() =>
                copyText(
                  captureText(
                    capture.kind === "done" ? capture.best : captures[stop.id],
                  ),
                  "this stop",
                )
              }
              className="mt-2 min-h-11 w-full rounded-full bg-chip py-3 font-extrabold text-ink"
            >
              📋 Copy coordinates for this stop
            </button>
          )}
          {Object.keys(captures).length > 0 && (
            <button
              type="button"
              onClick={() =>
                copyText(
                  Object.values(captures).map(captureText).join("\n\n"),
                  `all ${Object.keys(captures).length} captures`,
                )
              }
              className="mt-2 min-h-11 w-full rounded-full bg-chip py-3 font-extrabold text-ink"
            >
              📋 Copy all {Object.keys(captures).length} saved captures
            </button>
          )}
          {Object.keys(captures).length > 0 && (
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(CAPTURE_KEY);
                setCaptures({});
                setCapture({ kind: "idle" });
                setCopied("");
              }}
              className="mt-2 min-h-11 w-full rounded-full py-2 text-sm font-extrabold text-muted underline"
            >
              Clear saved captures on this phone
            </button>
          )}
          {copied && (
            <p className="mt-2 text-center text-sm font-bold text-muted">
              Copied {copied}. Paste it into the chat with Rio.
            </p>
          )}
        </section>

        <h3 className="mt-6 text-lg font-extrabold">Check in here</h3>
        <p className="text-sm font-semibold text-muted">
          Photo plus a short note is the main proof. Location is supporting
          evidence, and we show you the numbers before you submit.
        </p>

        <label htmlFor="checkin-photo" className="mt-4 block font-bold">
          1. Photo at this stop
        </label>
        <p className="text-sm font-semibold text-muted">
          Take one now, or choose a photo you already took at this stop.
          Choosing an existing photo helps on phones low on memory.
        </p>
        <input
          id="checkin-photo"
          type="file"
          accept="image/*"
          onChange={(e) => onPhoto(e.target.files?.[0])}
          className="mt-1 min-h-11 w-full rounded-2xl border-2 border-card-edge bg-field px-3 py-2 font-semibold text-field-ink"
        />
        {photo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt="Your check-in photo preview" className="mt-3 max-h-56 w-full rounded-2xl object-cover" />
        )}

        <label htmlFor="checkin-note" className="mt-4 block font-bold">
          2. Short note
        </label>
        <textarea
          id="checkin-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          placeholder="One line is fine. What was it like?"
          className="mt-1 w-full rounded-2xl border-2 border-card-edge bg-field px-3 py-2 font-semibold text-field-ink"
        />

        <p className="mt-4 font-bold">3. Location (supporting evidence)</p>
        <button
          type="button"
          onClick={startGps}
          disabled={gps.kind === "watching"}
          className="mt-1 min-h-11 w-full rounded-full bg-purple py-3 font-extrabold text-white shadow-candy-btn disabled:opacity-60"
        >
          {gps.kind === "watching" ? "Finding you… keep this open" : "📍 Find my location"}
        </button>
        <div aria-live="polite" className="mt-2 grid gap-2">
          {gps.kind === "watching" && (
            <p className="rounded-2xl bg-chip p-3 font-semibold text-ink">
              Finding your location, keep this open.
              {gps.distanceM !== null &&
                ` About ${fmtM(gps.distanceM)} from this stop.`}
            </p>
          )}
          {gps.kind === "done" && (
            <p className={`rounded-2xl p-3 font-semibold ${withinRadius ? "bg-status-ok text-status-ok-ink" : "bg-perk text-perk-ink"}`}>
              Location found.
              {gps.distanceM !== null
                ? withinRadius
                  ? ` You are about ${fmtM(gps.distanceM)} from this stop, inside the ${radius} m radius. You can check in verified.`
                  : ` You look about ${fmtM(gps.distanceM)} from this stop, outside the ${radius} m radius. If you are actually here, your location may still be settling.`
                : " This is a photo check-in stop, so distance cannot be checked here. Your photo and note are the proof."}
              {gps.accuracyM > 150 &&
                " Your location looks rough right now, so treat the distance as approximate. Your photo and note still count."}
            </p>
          )}
          {gps.kind === "denied" && (
            <p className="rounded-2xl bg-status-no p-3 font-semibold text-status-no-ink">
              Location permission denied. Allow location for this site in your
              browser settings and try again, or use Check in anyway below.
            </p>
          )}
          {gps.kind === "timeout" && (
            <p className="rounded-2xl bg-perk p-3 font-semibold text-perk-ink">
              GPS timed out after 25 seconds with no fix. Step outside or near
              a window and try again, or use Check in anyway below.
            </p>
          )}
          {gps.kind === "unavailable" && (
            <p className="rounded-2xl bg-perk p-3 font-semibold text-perk-ink">
              Location is unavailable on this device or browser right now. Use
              Check in anyway below, your photo and note are the proof.
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="mt-3 rounded-2xl bg-status-no p-3 font-semibold text-status-no-ink">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={() => submit(false)}
          className="mt-5 min-h-11 w-full rounded-full bg-done py-3 font-extrabold text-white shadow-candy-btn"
          style={{ "--d": "var(--done-d)" } as React.CSSProperties}
        >
          Check in{withinRadius ? " verified ✓" : ""}
        </button>
        <button
          type="button"
          onClick={() => submit(true)}
          className="mt-2 min-h-11 w-full rounded-full bg-chip py-3 font-extrabold text-ink"
        >
          Check in anyway (flagged for host)
        </button>
        <p className="mt-2 text-center text-sm font-semibold text-muted">
          Flagged check-ins still finish the quest. The host sees which stops
          were flagged, there is no admin queue.
        </p>
      </div>
    </div>
  );
}
