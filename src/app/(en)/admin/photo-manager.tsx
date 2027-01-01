"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useAsk } from "@/components/ask-first";
import { PageEditor, type Desk } from "@/components/page-editor";
import { Mascot } from "@/components/mascot";
import { TeamChat } from "@/components/team-chat";
import { Workspace, type Tool } from "@/components/workspace";
import { Bar, Button, SearchBox } from "@/components/ui";
import { groups, memberId, photoSlotsOf, type Group } from "@/lib/data";
import { hangulNames, spellings } from "@/lib/i18n/names";
import { en as t } from "@/lib/i18n/words/en";
import { closeness } from "@/lib/match";
import { MAX_TOTAL, readable, spotOf, spotStyle, type PhotoRow, type Spot } from "@/lib/photo-rules";
import { rememberOwner } from "@/lib/owner";
import { during } from "@/lib/waiting";
import { Applications } from "./applications";
import { AdjustPhoto } from "./adjust-photo";
import { AdminNames } from "./admin-names";
import { GroupPhotos, type ReadyPhoto } from "./group-photos";
import { askAdmin } from "./ask";
import { Messages } from "./messages";
import type { SentMessage } from "@/lib/contact-rules";
import { Posts } from "./posts";
import { Suggestions } from "./suggestions";

async function send<T>(key: string, method: string, query = "", body?: FormData | string): Promise<T> {
  const response = await fetch(`/api/admin/photos${query}`, { method, body, headers: { "x-admin-key": key } });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error ?? "Something went wrong. Please try again.");
  return data;
}
const message = (error: unknown) => (error instanceof Error ? error.message : "Something went wrong. Please try again.");

const TOOLS = [
  { id: "Pages", label: "Pages", icon: "pencil" }, { id: "Photos", label: "All photos", icon: "camera" }, { id: "Suggestions", label: "To check", icon: "inbox" },
  { id: "Posts", label: "Posts", icon: "flag" }, { id: "Fan names", label: "Fan names", icon: "shield" }, { id: "Applications", label: "Applications", icon: "groups" }, { id: "Messages", label: "Messages", icon: "bell" }, { id: "Team chat", label: "Team chat", icon: "chat" },
] satisfies Tool<string>[];
/** A group by its own name or by the name of a member, in any spelling. */
const isFound = (group: Group, typed: string) => !typed.trim() || closeness([group.name, hangulNames[group.slug], ...group.members.flatMap((m) => spellings(memberId(group, m), m.name))], typed) > 0;
type View = (typeof TOOLS)[number]["id"];

export function PhotoManager() {
  const [key, setKey] = useState("");
  const [photos, setPhotos] = useState<Record<string, PhotoRow>>();
  const [busy, setBusy] = useState<string>();
  const [adding, setAdding] = useState<{ group: Group; first?: string }>();
  const [adjusting, setAdjusting] = useState<{ group: Group; label: string; photo: PhotoRow }>();
  const [problem, setProblem] = useState("");
  const [ask, question] = useAsk();
  const [view, setView] = useState<View>("Pages");
  const [typed, setTyped] = useState("");
  const [waiting, setWaiting] = useState(0);

  const headers = useMemo(() => ({ "x-admin-key": key }), [key]);
  const desk = useMemo((): Desk => ({ by: "owner", where: "/api/admin/pages", headers }), [headers]);

  async function load() {
    const data = await during(send<{ photos: PhotoRow[] }>(key, "GET"));
    setPhotos(Object.fromEntries(data.photos.map((p) => [p.slot, p])));
  }

  async function open(e: React.FormEvent) {
    e.preventDefault();
    setProblem("");
    try {
      await load();
      rememberOwner();
      // Only for the number beside Messages, so the page does not wait for it.
      askAdmin<{ messages: SentMessage[] }>(key, "messages").then((d) => setWaiting(d.messages.filter((m) => !m.done).length), () => {});
    } catch (error) {
      setProblem(message(error));
    }
  }

  async function save(slot: string, { sizes }: ReadyPhoto) {
    const form = new FormData();
    form.set("slot", slot);
    for (const [size, blob] of Object.entries(sizes)) form.set(size, blob, `${size}.webp`);
    const saved = await during(send<PhotoRow>(key, "POST", "", form));
    setPhotos((p) => ({ ...p, [slot]: saved }));
  }

  async function adjust({ slot, version }: PhotoRow, spot: Spot) {
    const saved = await during(send<PhotoRow>(key, "PATCH", "", JSON.stringify({ slot, version, spot })));
    setPhotos((p) => ({ ...p, [slot]: saved }));
  }

  async function getPicture(link: string) {
    const response = await fetch("/api/admin/picture", { method: "POST", headers: { "x-admin-key": key, "Content-Type": "application/json" }, body: JSON.stringify({ link }) });
    if (!response.ok) throw new Error((await response.json().catch(() => null))?.error ?? "Something went wrong. Please try again.");
    const picture = await response.blob();
    return new File([picture], "linked", { type: picture.type });
  }

  async function remove(slot: string) {
    setBusy(slot);
    setProblem("");
    try {
      await during(send(key, "DELETE", `?slot=${encodeURIComponent(slot)}`));
      setPhotos((p) => { const { [slot]: _, ...rest } = p ?? {}; return rest; });
    } catch (error) {
      setProblem(message(error));
    }
    setBusy(undefined);
  }

  if (!photos) {
    return (
      <form className="empty admin-key" onSubmit={open}>
        <Mascot size={140} />
        <h1 className="title">Admin</h1>
        <label htmlFor="admin-key">Admin key</label>
        <input id="admin-key" type="password" autoComplete="current-password" required value={key} onChange={(e) => setKey(e.target.value)} />
        <p role="alert">{problem}</p>
        <Button type="submit" look="pink">Open</Button>
      </form>
    );
  }

  const used = Object.values(photos).reduce((sum, p) => sum + p.bytes, 0);
  const work = (tool: ReactNode) => <Workspace role={t.chatOwner} tools={TOOLS.map((x) => (x.id === "Messages" ? { ...x, count: waiting } : x))} open={view} onOpen={setView}>{tool}</Workspace>;
  if (view === "Pages") return work(<PageEditor desk={desk} facts={{ by: "owner", headers }} />);
  if (view === "Team chat") return work(<TeamChat where="/api/admin/chat" headers={headers} />);
  if (view === "Posts") return work(<Posts adminKey={key} />);
  if (view === "Fan names") return work(<AdminNames adminKey={key} />);
  if (view === "Suggestions") return work(<Suggestions adminKey={key} onPhoto={load} />);
  if (view === "Messages") return work(<Messages adminKey={key} onWaiting={setWaiting} />);
  if (view === "Applications") return work(<Applications adminKey={key} />);
  const found = groups.filter((g) => isFound(g, typed));
  return work(
    <>
      <p className="admin-intro">Every photo space on the site, to add many at once or see what is missing. Only upload photos you are allowed to use. To move or zoom a photo, tap Adjust under it. Changes show on the site within about a minute.</p>
      <Bar percent={(used / MAX_TOTAL) * 100} />
      <p className="muted admin-used">{readable(used)} of {readable(MAX_TOTAL)} used</p>
      <div className="admin-find">
        <SearchBox id="find-group" label="Find a group" clear="Clear the search" placeholder="Group or member" value={typed} onChange={setTyped} onEnter={() => (document.activeElement as HTMLElement | null)?.blur()} />
      </div>
      <p role="status" className={found.length ? "vh" : "admin-none"}>{typed.trim() === "" ? "" : found.length ? `${found.length} found` : `No group or member called “${typed.trim()}”.`}</p>
      <p role="alert" className="is-problem">{problem}</p>
      {found.map((group) => {
        const slots = photoSlotsOf(group);
        const done = slots.filter(({ slot }) => photos[slot]).length;
        return (
          <section key={group.slug} className="admin-group">
            <div className="admin-group-head">
              <div><h2>{group.name}</h2><p className="muted">{done} of {slots.length} photos added</p></div>
              <Button look="pink" onClick={() => setAdding({ group })}>Add photos<span className="vh"> for {group.name}</span></Button>
            </div>
            <ul className="admin-spaces">
              {slots.map(({ slot, label }) => {
                const photo = photos[slot];
                return (
                  <li key={slot}>
                    <button type="button" className={photo ? "admin-thumb" : "admin-thumb is-empty"} aria-label={`${photo ? "Replace" : "Add"} ${group.name}, ${label}`} onClick={() => setAdding({ group, first: slot })}>
                      {photo ? <img src={`/photos/${slot}/${photo.version}-480.webp`} alt="" className="photo-img" style={spotStyle(spotOf(photo))} /> : "+"}
                    </button>
                    {label}
                    {photo && <button type="button" className="admin-link" disabled={Boolean(busy)} aria-label={`Adjust ${group.name}, ${label}`} onClick={() => setAdjusting({ group, label, photo })}>Adjust</button>}
                    {photo && <button type="button" className="admin-link" disabled={Boolean(busy)} aria-label={`Remove ${group.name}, ${label}`} onClick={() => ask({ title: "Remove this photo?", text: `${group.name}, ${label}. It goes off the site at once, and the file is deleted.`, yes: "Remove the photo", no: "Keep it", go: () => remove(slot) })}>Remove</button>}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {question}
      {adjusting && <AdjustPhoto {...adjusting} onSave={(spot) => adjust(adjusting.photo, spot)} onClose={() => setAdjusting(undefined)} />}
      {adding && (
        <GroupPhotos
          title={adding.group.name} slots={photoSlotsOf(adding.group)} first={adding.first} taken={(slot) => Boolean(photos[slot])}
          getPicture={getPicture} onSave={save} onClose={() => setAdding(undefined)}
        />
      )}
    </>,
  );
}
