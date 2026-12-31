import { type Kind, KINDS, KIND_IDS, MISSING, type Tag, TAG_IDS, TAGS } from "./vocab";

export type SceneRead = {
  kinds: Kind[];
  tags: Tag[];
  avoidKinds: Kind[];
  avoidTags: Tag[];
  /** Keys of MISSING: places asked for that we do not have yet. */
  missing: string[];
};
export const emptyRead = (): SceneRead => ({ kinds: [], tags: [], avoidKinds: [], avoidTags: [], missing: [] });

type Meaning = { type: "kind" | "tag" | "missing"; id: string };
type Phrase = { text: string; regex: RegExp; meanings: Meaning[] };

const LATIN = /^[a-z0-9 ]+$/;

export function normalize(text: string) {
  return text
    .normalize("NFC")
    .toLowerCase()
    .replace(/['’`]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

function build(): Phrase[] {
  const all = new Map<string, Meaning[]>();
  const verbs = new Set<string>();
  const add = (words: string, meaning: Meaning, verb: boolean) => {
    for (const raw of words.split("|")) {
      const text = normalize(raw);
      if (!text) continue;
      const list = all.get(text) ?? [];
      if (!list.some((m) => m.type === meaning.type && m.id === meaning.id)) list.push(meaning);
      all.set(text, list);
      if (verb) verbs.add(text);
    }
  };
  for (const id of KIND_IDS) add(KINDS[id].words, { type: "kind", id }, false);
  for (const id of TAG_IDS) add(TAGS[id].words, { type: "tag", id }, TAGS[id].group === "activity");
  for (const id of Object.keys(MISSING)) add(MISSING[id].words, { type: "missing", id }, false);
  return [...all.entries()]
    .map(([text, meanings]) => {
      // English nouns take s or es, and Telugu speakers add "lo" (in). Telugu and Hindi endings vary, so any ending fits.
      const ending = LATIN.test(text) ? `(?:${verbs.has(text) ? "s|es|ed|ing|lo" : "s|es|lo"})?(?![\\p{L}\\p{M}\\p{N}])` : "[\\p{L}\\p{M}]*";
      return { text, meanings, regex: new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${text}${ending}`, "gu") };
    })
    .sort((a, b) => b.text.length - a.text.length);
}

const PHRASES = build();
const SINGLE = PHRASES.filter((p) => LATIN.test(p.text) && !p.text.includes(" ") && p.text.length >= 5);

const NOT_BEFORE = /(?:^| )(?:no|not|without|avoid|except|dont|isnt|never|nor|minus)(?: (?:a|an|the|any|more|another|real|show|want|use|in|at|like|me|inside|of|old|big|kind))* $/;
const NOT_AFTER = /^ (?:(?:ke|के|से|se|la|లా) )?(?:lekunda|kadu|vaddu|kaadu|nahi|nahin|bina|bagair|లేకుండా|లేని|కాదు|వద్దు|नहीं|बिना|मत)(?: |$)/;
const JOINED = /^ (?:or|nor|and no|and) (?:a |an |the |any )?$/;

/** Words close to ours that mean something else, so spelling repair must leave them alone. */
const NOT_TYPOS = new Set(
  "place places closed other under after about there these those their three world women woman table paper piece peace point prize quite ready right round scene shape share shirt short small smart start state still stock story taken teach thank thing think truth uncle video visit voice watch whole write wrong young youth floor blood brave break brown build carry catch chair cheap check chest chief child class clean clear clock close count cover final first flash fresh front ghost given grade great group guard guest heart heavy horse human image issue large later laugh leave level local lucky lunch magic major marks meets might model month mouth moves named never north offer often order owner parks phone photo plans plant press pretty proud raise range reach relax ring river rough route shall shine since sixth skill sleep solve sound south space speak speed spend sport staff stage stairs stay steel sticks stone store storm strike style sugar sweet swing thick throw tiger tired title today total touch tough tower track trade train treat trial trick truck trust turns twice usual value waits walks waste water wheel where which white wider woods words works worry worse worst worth bridge bottle certain letter better finger single singer second person market father mother sister brother window corner center centre winter summer silver garage planet poster partner master matter battery country counter county course horse mouse force source center charge change chance strange stranger string strong spring statement station flower flowers cooker officer writer waiter hunter rather gather leather weather whether feather".split(" "),
);

/** True when one letter is wrong, missing, extra, or swapped with its neighbour. */
export function oneSlip(a: string, b: string) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return (
    x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) ||
    (x.length > 1 && x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2))
  );
}

/** Reads a scene without any outside service. Longer phrases win, so "wedding hall" is not read as "wedding" plus "hall". */
export function readScene(scene: string): SceneRead {
  const text = normalize(scene.slice(0, 2000));
  const used = new Array<boolean>(text.length).fill(false);
  const hits: { from: number; to: number; meanings: Meaning[] }[] = [];
  const claim = (from: number, to: number, meanings: Meaning[]) => {
    for (let i = from; i < to; i++) if (used[i]) return;
    used.fill(true, from, to);
    hits.push({ from, to, meanings });
  };
  // Preparing a pattern is slow and there are thousands, so only phrases that are in the text get that far.
  for (const p of PHRASES) if (text.includes(p.text)) for (const m of text.matchAll(p.regex)) claim(m.index, m.index + m[0].length, p.meanings);

  for (const m of text.matchAll(/[a-z]{5,}/g)) {
    if (used[m.index] || NOT_TYPOS.has(m[0])) continue;
    const word = m[0].length > 6 ? m[0].replace(/s$/, "") : m[0];
    const near = SINGLE.filter((p) => Math.max(p.text.length, word.length) >= 6 && p.text[0] === word[0] && oneSlip(word, p.text));
    if (near.length === 1) claim(m.index, m.index + m[0].length, near[0].meanings);
  }

  // "Mountains around" describes the view. It does not ask for a hill to stand on.
  if (hits.length > 1) {
    for (const hit of hits) {
      const view = hit.meanings.find((m) => m.type === "kind" && (m.id === "hill" || m.id === "forest"));
      if (view && /^ (?:(?:is|are|all) )?(?:around|behind|beyond|in the (?:background|distance|back)|far away)/.test(text.slice(hit.to))) {
        hit.meanings = [{ type: "tag", id: view.id === "hill" ? "heights" : "greenery" }];
      }
    }
  }

  hits.sort((a, b) => a.from - b.from);
  const wanted = new Set<string>();
  const avoided = new Set<string>();
  let previous: { to: number; negative: boolean } | undefined;
  for (const hit of hits) {
    const negative =
      NOT_BEFORE.test(text.slice(0, hit.from)) ||
      NOT_AFTER.test(text.slice(hit.to)) ||
      Boolean(previous?.negative && JOINED.test(text.slice(previous.to, hit.from)));
    for (const m of hit.meanings) (negative ? avoided : wanted).add(`${m.type}:${m.id}`);
    previous = { to: hit.to, negative };
  }
  const pick = <T extends string>(from: Set<string>, type: Meaning["type"]) =>
    [...from].filter((key) => key.startsWith(`${type}:`)).map((key) => key.slice(type.length + 1) as T);
  const kinds = pick<Kind>(wanted, "kind");
  const tags = pick<Tag>(wanted, "tag");
  return {
    kinds,
    tags,
    avoidKinds: pick<Kind>(avoided, "kind").filter((id) => !kinds.includes(id)),
    avoidTags: pick<Tag>(avoided, "tag").filter((id) => !tags.includes(id)),
    missing: pick<string>(wanted, "missing"),
  };
}

/** The read as one short text for the address bar, such as "fort,night,-temple,?house". */
export function toParam(read: SceneRead) {
  return [
    ...read.kinds,
    ...read.tags,
    ...[...read.avoidKinds, ...read.avoidTags].map((id) => `-${id}`),
    ...read.missing.map((id) => `?${id}`),
  ].join(",");
}

/** Anything we do not know is dropped, so a changed address cannot break the page. */
export function fromParam(param: string): SceneRead {
  const read = emptyRead();
  for (const item of new Set(param.slice(0, 1500).split(","))) {
    const id = item.replace(/^[-?]/, "");
    const isKind = Object.hasOwn(KINDS, id);
    const isTag = Object.hasOwn(TAGS, id);
    if (item.startsWith("?")) {
      if (Object.hasOwn(MISSING, id)) read.missing.push(id);
    } else if (item.startsWith("-")) {
      if (isKind) read.avoidKinds.push(id as Kind);
      else if (isTag) read.avoidTags.push(id as Tag);
    } else if (isKind) read.kinds.push(id as Kind);
    else if (isTag) read.tags.push(id as Tag);
  }
  return read;
}

export const isEmpty = (r: SceneRead) => !r.kinds.length && !r.tags.length && !r.missing.length && !r.avoidKinds.length && !r.avoidTags.length;
