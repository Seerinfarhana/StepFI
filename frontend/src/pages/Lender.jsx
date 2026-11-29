import { useState } from "react";
import { ShieldCheck, ShieldWarning, WarningCircle } from "@phosphor-icons/react";
import { useT } from "../i18n"; import { api } from "../api";
import { ErrorNote, Field } from "../ui";
const QS = ["regulated", "listed", "kfs", "fees", "grievance", "direct", "advance", "permissions", "pressure"];
const LINKS = [["rbi", "https://www.rbi.org.in/"], ["sachet", "https://sachet.rbi.org.in/"], ["rules", "https://www.rbi.org.in/Scripts/BS_CircularIndexDisplay.aspx?Id=12848"]];
export default function LenderCheck() {
  const { t } = useT(), [name, setName] = useState(""), [a, setA] = useState({}), [res, setRes] = useState(null), [err, setErr] = useState(null), [busy, setBusy] = useState(false);
  const run = async e => { e.preventDefault(); setErr(null); if (QS.some(q => !a[q])) return setErr("err.lender"); setBusy(true);
    try { setRes(await api.post("/lender/check", { lender: name, answers: a })); } catch (x) { setErr(x); } setBusy(false); };
  const reset = () => { setRes(null); setA({}); setName(""); };
  const tone = { ok: ["bg-mint text-brand", ShieldCheck], verify: ["bg-page text-ink", WarningCircle], warn: ["bg-page text-danger", ShieldWarning] };
  return <section className="card flex flex-col gap-4" aria-labelledby="lc-h"><div><h2 id="lc-h" className="heading-6">{t("lc.title")}</h2><p className="body-6 mt-1 text-mute">{t("lc.sub")}</p></div>
    {!res ? <form onSubmit={run} className="flex flex-col gap-4" noValidate>
      <Field label={t("lc.name")}><input className="input" maxLength={60} value={name} onChange={e => setName(e.target.value)} /></Field>
      {QS.map(q => <fieldset key={q} className="flex flex-col gap-2 border-t border-line pt-3"><legend className="body-5">{t("lc.q." + q)}</legend>
        <div className="flex flex-wrap gap-2">{["yes", "no", "unsure"].map(v => <button type="button" key={v} className="chip caption-1" aria-pressed={a[q] === v} onClick={() => setA({ ...a, [q]: v })}>{t("lc." + v)}</button>)}</div></fieldset>)}
      <ErrorNote error={err} /><button className="btn btn-primary button-md self-start" disabled={busy}>{t("lc.btn")}</button></form>
    : <div className="flex flex-col gap-4" aria-live="polite">{(() => { const [c, I] = tone[res.level]; return <p className={"flex items-center gap-2 rounded-xl p-3 title-1 " + c}><I size={28} weight="fill" aria-hidden="true" />{t("lc.res." + res.level)}</p>; })()}
      {res.flags.length > 0 && <div><h3 className="title-3">{t("lc.flags")}</h3><ul className="list-disc ps-6 body-6">{res.flags.map(k => <li key={k}>{t("lc.q." + k)}</li>)}</ul></div>}
      {res.unsure.length > 0 && <div><h3 className="title-3">{t("lc.unsure.list")}</h3><ul className="list-disc ps-6 body-6">{res.unsure.map(k => <li key={k}>{t("lc.q." + k)}</li>)}</ul></div>}
      <div><h3 className="title-3">{t("lc.next")}</h3><ul className="list-disc ps-6 body-6"><li>{t("lc.next.1")}</li><li>{t("lc.next.2")}</li><li>{t("lc.next.3")}</li></ul></div>
      <div className="flex flex-wrap gap-2">{LINKS.map(([k, u]) => <a key={k} className="btn btn-ghost button-sm" href={u} target="_blank" rel="noopener noreferrer">{t("lc.link." + k)}</a>)}</div>
      <p className="caption-2 text-mute">{t("lc.disclaimer")}</p><button type="button" className="btn btn-ghost button-md self-start" onClick={reset}>{t("lc.again")}</button></div>}
  </section>;
}
