"use client";

import { useState } from "react";
import { AnimalFace, type Animal } from "@/components/art";
import { colorsOf, FanLook } from "@/components/fan-look";
import { useLang, useWords } from "@/components/lang";
import { Button } from "@/components/ui";
import { memberId } from "@/lib/data";
import { ANIMALS, COLORS, NICKNAME_MAX, PLAIN, SAYINGS, WEARS, type FanStyle } from "@/lib/fan-rules";
import { groupsIn } from "@/lib/i18n/names";
import { BadNickname } from "@/lib/use-my-fan";

/** Nickname, animal and style. The server checks all of it. */
export function CardForm({ fan, saveWord, onSave, onCancel }: {
  fan?: { nickname: string; animal: Animal } & FanStyle | null; saveWord?: string; onSave: (card: { nickname: string; animal: Animal } & FanStyle) => Promise<void>; onCancel?: () => void;
}) {
  const t = useWords();
  const groups = groupsIn(useLang());
  const [name, setName] = useState(fan?.nickname ?? "");
  const [picked, setPicked] = useState<Animal>(fan?.animal ?? "bunny");
  const [style, setStyle] = useState<FanStyle>(fan ? { color: fan.color, wears: fan.wears, says: fan.says, favorite: fan.favorite } : PLAIN);
  const choose = (part: Partial<FanStyle>) => setStyle((s) => ({ ...s, ...part }));
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setProblem("");
    try {
      await onSave({ nickname: name, animal: picked, ...style });
    } catch (error) {
      setProblem(error instanceof BadNickname ? t.nicknameProblem[error.problem] : t.didNotWork);
      setBusy(false);
    }
  }

  return (
    <form className="card-form" onSubmit={save}>
      <FanLook animal={picked} {...style} />
      <label htmlFor="nickname">{t.nickname}</label>
      <input id="nickname" required maxLength={NICKNAME_MAX * 2} autoComplete="off" aria-describedby="nickname-hint nickname-problem" value={name} onChange={(e) => setName(e.target.value)} />
      <p id="nickname-hint" className="muted">{t.nicknameHint}</p>
      <p id="nickname-problem" role="alert" className="account-problem">{problem}</p>
      <fieldset>
        <legend>{t.chooseAnimal}</legend>
        {ANIMALS.map((a) => (
          <label key={a} className="animal-pick lively">
            <input type="radio" name="animal" value={a} checked={picked === a} onChange={() => setPicked(a)} />
            <AnimalFace animal={a} wears={style.wears} size={52} feeling={picked === a ? "happy" : undefined} />
            {t.animals[a]}
          </label>
        ))}
      </fieldset>
      <fieldset className="pick-color">
        <legend>{t.chooseColor}</legend>
        {COLORS.map((c) => (
          <label key={c} className="animal-pick" title={t.colors[c]}>
            <input type="radio" name="color" value={c} checked={style.color === c} onChange={() => choose({ color: c })} />
            <span className="color-dot" style={{ background: colorsOf(c).ring }} /><span className="vh">{t.colors[c]}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="pick-wears">
        <legend>{t.chooseWears}</legend>
        {WEARS.map((w) => (
          <label key={w} className="animal-pick lively">
            <input type="radio" name="wears" value={w} checked={style.wears === w} onChange={() => choose({ wears: w })} />
            <AnimalFace animal={picked} wears={w} size={52} />
            {t.wears[w]}
          </label>
        ))}
      </fieldset>
      <label htmlFor="favorite">{t.myFavorite}</label>
      <select id="favorite" value={style.favorite ?? ""} onChange={(e) => choose({ favorite: e.target.value || null })}>
        <option value="">{t.wears.none}</option>
        {groups.map((g) => <optgroup key={g.slug} label={g.name}>{g.members.map((m) => <option key={m.slug} value={memberId(g, m)}>{m.name}</option>)}</optgroup>)}
      </select>
      <label htmlFor="says">{t.myLine}</label>
      <select id="says" value={style.says} onChange={(e) => choose({ says: e.target.value as FanStyle["says"] })}>
        {SAYINGS.map((s) => <option key={s} value={s}>{s === "none" ? t.wears.none : t.sayings[s]}</option>)}
      </select>
      <p className="muted">{t.styleSeen}</p>
      <div className="row">
        <Button type="submit" look="pink" disabled={busy}>{saveWord ?? (fan ? t.save : t.makeCard)}</Button>
        {onCancel && <Button disabled={busy} onClick={onCancel}>{t.cancel}</Button>}
      </div>
    </form>
  );
}
