import { useState } from "react";
import { CheckCircle, WarningCircle, Trash, Target, Clock } from "@phosphor-icons/react";
import { useT } from "../i18n"; import { api } from "../api"; import { useData, inr } from "../hooks";
import { Reveal, Skeleton, ErrorNote, Field } from "../ui";
const IDEAS = ["phone", "laptop", "edu", "emerg", "travel"];
const day = d => new Date(d + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
const tomorrow = () => { const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); };
const Stat = ({ label, value }) => <div className="rounded-xl bg-page p-3"><p className="caption-2 text-mute">{label}</p><p className="title-2">{value}</p></div>;

function GoalCard({ g, onChange }) {
  const { t } = useT(), [amt, setAmt] = useState(""), [note, setNote] = useState(""), [err, setErr] = useState(null), [busy, setBusy] = useState(false);
  const act = async fn => { setErr(null); setBusy(true); try { await fn(); onChange(); } catch (x) { setErr(x); } setBusy(false); };
  const save = e => { e.preventDefault(); const n = parseInt(amt, 10); if (!n || n < 1) return setErr("err.amount"); act(async () => { await api.post(`/goals/${g.id}/add`, { amount_inr: n, note }); setAmt(""); setNote(""); }); };
  const good = g.status === "done" || g.status === "on_track", Icon = good ? CheckCircle : WarningCircle;
  return <Reveal as="article" className="card flex flex-col gap-4" aria-label={g.title}>
    <div className="flex flex-wrap items-start justify-between gap-2"><h2 className="heading-6">{g.title}</h2>
      <span className={"tag caption-1 inline-flex items-center gap-1 " + (good ? "" : "!bg-page text-danger")}><Icon size={16} weight="fill" aria-hidden="true" />{t("goals.st." + g.status)}</span></div>
    <div><div className="h-3 w-full overflow-hidden rounded-full bg-line" role="progressbar" aria-label={g.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={g.pct}><div className="h-3 rounded-full bg-brand transition-all duration-500" style={{ width: g.pct + "%" }} /></div>
      <p className="body-5 mt-2"><b>{g.pct}%</b> · {inr(g.saved_inr)} {t("goals.savedof")} {inr(g.target_inr)}</p></div>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4"><Stat label={t("goals.left")} value={inr(g.remaining_inr)} /><Stat label={t("goals.months")} value={g.status === "done" ? "—" : g.months_left} />
      <Stat label={t("goals.monthly")} value={g.status === "done" ? "—" : inr(g.monthly_needed_inr)} /><Stat label={t("goals.due")} value={day(g.deadline)} /></div>
    {g.status !== "done" && <form onSubmit={save} className="flex flex-wrap items-end gap-3" noValidate>
      <div className="min-w-32 flex-1"><Field label={t("goals.amount")}><input className="input" inputMode="numeric" value={amt} onChange={e => setAmt(e.target.value.replace(/\D/g, "").slice(0, 9))} /></Field></div>
      <div className="min-w-40 flex-[2]"><Field label={t("goals.notefld")}><input className="input" maxLength={80} value={note} onChange={e => setNote(e.target.value)} /></Field></div>
      <button className="btn btn-primary button-md" disabled={busy}>{t("goals.addsave")}</button></form>}
    <ErrorNote error={err} />
    <details className="body-6"><summary className="cursor-pointer text-brand">{t("goals.hist")} ({g.entries.length})</summary>
      {g.entries.length ? <ul className="mt-2 flex flex-col gap-1">{g.entries.map(e => <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-line py-1"><span>{day(e.ts)} · <b>{inr(e.amount_inr)}</b>{e.note ? ` · ${e.note}` : ""}</span>
        <button type="button" className="btn btn-ghost button-sm" onClick={() => act(() => api.del(`/goals/${g.id}/entries/${e.id}`))}>{t("goals.undo")}</button></li>)}</ul> : <p className="mt-2 text-mute">{t("goals.nohist")}</p>}</details>
    <button type="button" className="btn btn-ghost button-sm self-start" onClick={() => window.confirm(t("goals.confirm")) && act(() => api.del(`/goals/${g.id}`))}><Trash size={18} aria-hidden="true" />{t("goals.delete")}</button>
  </Reveal>;
}

export default function Goals() {
  const { t } = useT(), list = useData("/goals"), [f, setF] = useState({ title: "", target: "", date: "" }), [err, setErr] = useState(null), [busy, setBusy] = useState(false);
  const add = async e => { e.preventDefault(); setErr(null); const n = parseInt(f.target, 10); if (!f.title.trim() || !n) return setErr("err.goal"); if (!f.date) return setErr("err.goaldate"); setBusy(true);
    try { await api.post("/goals", { title: f.title.trim(), target_inr: n, deadline: f.date }); setF({ title: "", target: "", date: "" }); list.reload(); } catch (x) { setErr(x); } setBusy(false); };
  return <div className="flex flex-col gap-6"><div><h1 className="heading-4 flex items-center gap-2"><Target size={32} aria-hidden="true" />{t("goals.title")}</h1><p className="body-6 mt-2 text-mute">{t("goals.note")}</p></div>
    <form onSubmit={add} className="card flex flex-col gap-4" noValidate><h2 className="title-1">{t("goals.new")}</h2>
      <div className="flex flex-wrap items-center gap-2"><span className="caption-1 text-mute">{t("goals.ideas")}:</span>{IDEAS.map(k => <button type="button" key={k} className="chip caption-1" onClick={() => setF({ ...f, title: t("goals.ex." + k) })}>{t("goals.ex." + k)}</button>)}</div>
      <div className="grid gap-4 md:grid-cols-3"><Field label={t("goals.name")}><input className="input" maxLength={60} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /></Field>
        <Field label={t("goals.target")}><input className="input" inputMode="numeric" value={f.target} onChange={e => setF({ ...f, target: e.target.value.replace(/\D/g, "").slice(0, 9) })} /></Field>
        <Field label={t("goals.date")}><input className="input" type="date" min={tomorrow()} value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></Field></div>
      <ErrorNote error={err} /><button className="btn btn-primary button-md self-start" disabled={busy}>{t("goals.add")}</button></form>
    <ErrorNote error={list.error} />
    {list.loading && !list.data && <Skeleton className="h-40 w-full" />}
    {list.data && !list.data.length && <p className="card body-6 flex items-center gap-2 text-mute"><Clock size={20} aria-hidden="true" />{t("goals.none")}</p>}
    {list.data?.map(g => <GoalCard key={g.id} g={g} onChange={list.reload} />)}
  </div>;
}
