import type { ChapterOverview, ChapterStory } from '../../content/chapters/story.ts';
import { openEntry } from '../../content/repository.ts';
import { isBorutoRevealed, type BorutoProgress } from '../../content/spoilers.ts';

/**
 * Some early summaries name someone before their archive opens. Keep the
 * event in the story, using the person's role until their name is available.
 * Replacements are literal phrases in the reviewed prose, never catalogue
 * lookups for alternate names. Restrict them to the chapters concerned.
 */
type Phrase = [string, string];
interface Rule { id: string; chapters: string[]; phrases: Phrase[]; alias?: string }

const rules: Rule[] = [
  {
    id: 'katasuke-tono', chapters: ['nng-1', 'nng-2'],
    phrases: [
      ['Katasuke, a researcher of scientific ninja tools, asks', 'A researcher of scientific ninja tools asks'],
      ['Katasuke, a researcher who builds scientific ninja tools, interrupts', 'A researcher who builds scientific ninja tools interrupts'],
      ['Katasuke reaches', 'The researcher reaches'],
      ['Katasuke', 'the researcher'],
    ],
  },
  {
    id: 'chunin-exams', chapters: ['nng-1', 'nng-2'],
    phrases: [['Chūnin Exams', 'promotion exams']],
  },
  {
    id: 'team-shinki', chapters: ['nng-3'],
    phrases: [['Team Shinki', 'the Sand team']],
  },
  {
    id: 'shinki', chapters: ['nng-3', 'nng-4', 'nng-5'],
    phrases: [['tells Shinki', 'tells a young Sand shinobi'], ['Shinki all win', 'a Sand candidate all win']],
  },
  {
    id: 'eida', alias: 'Ada', chapters: ['nng-56', 'nng-57'],
    phrases: [
      ['containing Ada, a woman', 'containing a woman'],
      ['make Ada do anything', 'make her do anything'],
      ['intimidate Ada', 'intimidate the woman he woke'],
      ['Ada’s eyes', 'Her eyes'],
      ['Ada', 'The woman'],
    ],
  },
  {
    id: 'koharu-utatane', chapters: ['tbv-6'],
    phrases: [['Koharu and Homura', 'Two village elders']],
  },
  {
    id: 'homura-mitokado', chapters: ['tbv-6'],
    phrases: [['Koharu and Homura', 'Two village elders']],
  },
  {
    id: 'tailed-beast-bomb', chapters: ['tbv-9', 'tbv-11'],
    phrases: [['Tailed Beast Bombs', 'chakra blasts'], ['Tailed Beast Bomb', 'chakra blast']],
  },
];

export function protectedWording(id: string, p: BorutoProgress) {
  if (!p.protection) return;
  const phrases: Phrase[] = [];
  for (const rule of rules) {
    if (!rule.chapters.includes(id)) continue;
    const visible = openEntry(rule.id, p);
    if (!visible || (rule.alias && !visible.aliases?.some((a) => a.value === rule.alias && isBorutoRevealed(a.gate, p)))) {
      phrases.push(...rule.phrases);
    }
  }
  if (!phrases.length) return;
  return (input: string) => {
    let line = input;
    for (const [from, to] of phrases) line = line.replaceAll(from, to);
    return line;
  };
}

/** Only modify the fresh view objects. The source arrays and visual slots
 * are shared with the dashboard and are always copied before changing text. */
export function applyWording(wording: (s: string) => string, overview: ChapterOverview | null, story: ChapterStory | null) {
  if (overview) {
    overview.summary = wording(overview.summary);
    overview.developments = overview.developments.map(wording);
    overview.more = overview.more.map(wording);
    if (overview.before) overview.before = wording(overview.before);
    if (overview.significance) overview.significance = wording(overview.significance);
    overview.after = overview.after.map(wording);
  }
  if (story?.intro) story.intro.text = wording(story.intro.text);
  for (const scene of story?.moments ?? []) {
    scene.title = wording(scene.title);
    if (scene.scene) scene.scene = wording(scene.scene);
    if (scene.chronology) scene.chronology = wording(scene.chronology);
    scene.essential = scene.essential.map(wording);
    scene.context = scene.context.map(wording);
    scene.deeper = scene.deeper.map((d) => ({ ...d, text: wording(d.text) }));
    for (const v of scene.visuals) {
      if (v.kind !== 'image') continue;
      v.slot = { ...v.slot, subject: wording(v.slot.subject), ...(v.slot.alt ? { alt: wording(v.slot.alt) } : {}) };
    }
  }
}
