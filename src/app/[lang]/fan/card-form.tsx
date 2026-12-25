"use client";

import { useState } from "react";
import { AnimalFace, type Animal } from "@/components/art";
import { useWords } from "@/components/lang";
import { Button } from "@/components/ui";
import { ANIMALS, NICKNAME_MAX } from "@/lib/fan-rules";
import { BadNickname } from "@/lib/use-my-fan";

/** Nickname and animal. The nickname is checked on the server. */
export function CardForm({ nickname = "", animal = "bunny", onSave, onCancel }: {
  nickname?: string; animal?: Animal; onSave: (card: { nickname: string; animal: Animal }) => Promise<void>; onCancel?: () => void;
}) {
  const t = useWords();
  const [name, setName] = useState(nickname);
  const [picked, setPicked] = useState(animal);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setProblem("");
    try {
      await onSave({ nickname: name, animal: picked });
    } catch (error) {
      setProblem(error instanceof BadNickname ? t.nicknameProblem[error.problem] : t.didNotWork);
      setBusy(false);
    }
  }

  return (
    <form className="card-form" onSubmit={save}>
      <label htmlFor="nickname">{t.nickname}</label>
      <input id="nickname" required maxLength={NICKNAME_MAX * 2} autoComplete="off" aria-describedby="nickname-hint nickname-problem" value={name} onChange={(e) => setName(e.target.value)} />
      <p id="nickname-hint" className="muted">{t.nicknameHint}</p>
      <p id="nickname-problem" role="alert" className="account-problem">{problem}</p>
      <fieldset>
        <legend>{t.chooseAnimal}</legend>
        {ANIMALS.map((a) => (
          <label key={a} className="animal-pick lively">
            <input type="radio" name="animal" value={a} checked={picked === a} onChange={() => setPicked(a)} />
            <AnimalFace animal={a} size={52} feeling={picked === a ? "happy" : undefined} />
            {t.animals[a]}
          </label>
        ))}
      </fieldset>
      <div className="row">
        <Button type="submit" look="pink" disabled={busy}>{nickname ? t.save : t.makeCard}</Button>
        {onCancel && <Button disabled={busy} onClick={onCancel}>{t.cancel}</Button>}
      </div>
    </form>
  );
}
