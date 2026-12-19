import { borutoAccess } from '../../universe/access.ts';
import type { ReaderProgress } from '../../database/types.ts';
import { isRevealed } from '../spoilers/spoilers.ts';
import { isBorutoRevealed, type BorutoProgress } from '../../boruto/content/spoilers.ts';

export type World = 'naruto' | 'boruto';
export type Artwork = 'team-seven' | 'cards' | 'stage' | 'festa' | 'volume' | 'vortex' | 'anniversary' | 'english' | 'figure';
export interface Story {
  id: string;
  topic: string;
  category: string;
  world: World | 'both';
  date: string;
  art: Artwork;
  image?: string;
  revision?: string;
  alert?: {
    audience: 'topic' | 'interest' | 'breaking';
    kind: 'news' | 'date' | 'chapter';
    title: string;
    body: string;
  };
  title: string;
  short: string;
  paragraphs: string[];
  source: string;
  sourceLabel: string;
  related: { label: string; href: string }[];
  event: { date: string; label: string; detail: string };
}

const official = 'https://naruto-official.com/en/news/01_';
const naruto = { label: 'Naruto Uzumaki', href: '/characters/naruto' };
const manga = { label: 'Manga Archive', href: '/manga' };
const boruto = { label: 'Boruto chapters', href: '/boruto/chapters' };
const chronicle = { label: 'Boruto Chronicle', href: '/boruto/chronicle' };

// Public copy stays plot-free, including search terms and calendar labels.
// Each entry represents one announcement. Later updates reuse its topic.
export const edition: readonly Story[] = [
  {
    id: 'naruto-2027', topic: 'New Naruto manga', category: 'Manga', world: 'naruto',
    date: '2026-12-19', art: 'team-seven', short: 'Kishimoto returns to Naruto in 2027',
    title: 'Kishimoto returns with a new Naruto manga in 2027',
    paragraphs: [
      'Masashi Kishimoto is drawing Naruto again. At Jump Festa, he announced a limited series for Weekly Shonen Jump in Japan.',
      'The idea grew out of a conversation with his first editor about the live-action film. Kishimoto wanted to give Naruto a challenge that would make him grow. Once he found that story, he wanted to draw it himself.',
      'Kishimoto expects the series to run for about six months. The announcement gives a year, but leaves the first issue and international release dates open.',
    ],
    source: official + '2750', sourceLabel: 'Jump Festa announcement and creator message',
    related: [naruto, manga, { label: 'Character journeys', href: '/chronicle' }],
    event: { date: '2027', label: 'New Naruto manga', detail: 'Weekly Shonen Jump · Japan · Date to come' },
  },
  {
    id: 'card-game-launch', topic: 'Naruto Card Game', category: 'Games', world: 'naruto',
    date: '2026-12-19', art: 'cards', short: 'Naruto Card Game gets a worldwide release date',
    title: 'Naruto Card Game launches worldwide on June 25',
    paragraphs: [
      'The Naruto Card Game will launch worldwide on June 25, 2027. The Jump Festa presentation paired the release date with a new trailer.',
      'Kishimoto also drew an original Naruto illustration for the game. The official recap shows the drawing alongside the finished card.',
    ],
    source: official + '2750', sourceLabel: 'Card reveal and launch trailer',
    related: [naruto, { label: 'Jutsu', href: '/explore?section=jutsu' }],
    event: { date: '2027-06-25', label: 'Naruto Card Game', detail: 'Worldwide launch' },
  },
  {
    id: 'boruto-tbv-40', topic: 'Two Blue Vortex chapters', category: 'Manga', world: 'boruto',
    date: '2026-12-19', art: 'vortex', short: 'Two Blue Vortex Chapter 40 arrives December 21',
    title: 'Two Blue Vortex Chapter 40 arrives December 21',
    paragraphs: [
      'The next chapter of Boruto: Two Blue Vortex goes on sale in Japan on Monday, December 21. Look for the February special issue of V Jump.',
      'The official site shared a second preview on December 18. The link opens a page from Chapter 40 in Japanese, so save it for later if you want to go in spoiler-free.',
      'The date here is for the Japanese magazine. Check your local publisher for the release time in your language.',
    ],
    source: official + '2736', sourceLabel: 'Chapter 40 preview in Japanese · Spoilers',
    related: [boruto, chronicle],
    event: { date: '2026-12-21', label: 'Two Blue Vortex Ch. 40', detail: 'V Jump · Japan' },
  },
  {
    id: 'boruto-festa-2027', topic: 'Boruto 10th Anniversary', category: 'Events', world: 'boruto',
    date: '2026-12-19', art: 'anniversary', short: 'Boruto turns ten at Jump Festa',
    title: 'Jump Festa celebrates ten years of Boruto in ten moments',
    paragraphs: [
      'A decade after the manga began, Jump Festa is looking back at ten moments from Boruto. The anniversary stage runs at 2 pm Japan time on both December 19 and 20.',
      'At Makuhari Messe in Chiba, head to the Mountain Stage in Jump Amusement Island for the retrospective. The Jump Genga World gallery also has original art and signed illustrations on display.',
      'The stage covers the story so far. If you’re still catching up, the gallery is a separate stop.',
    ],
    source: official + '2742', sourceLabel: 'Boruto anniversary stage and gallery schedule',
    related: [chronicle, boruto],
    event: { date: '2026-12-20', label: 'Boruto 10th Anniversary', detail: 'Jump Festa · 14:00 JST' },
  },
  {
    id: 'boruto-english-7', topic: 'Two Blue Vortex in English', category: 'Manga', world: 'boruto',
    date: '2026-12-19', art: 'english', short: 'VIZ sets a date for Volume 7 in English',
    title: 'Two Blue Vortex Volume 7 arrives in English on March 2',
    paragraphs: [
      'VIZ lists March 2, 2027 for the English edition of Boruto: Two Blue Vortex Volume 7. The collection runs to 176 pages, with art by Mikio Ikemoto and supervision by Masashi Kishimoto.',
      'The publisher lists paperback and digital editions. The book page includes the cover and a story summary, so it may reveal events beyond your reading progress.',
    ],
    source: 'https://www.viz.com/manga-books/manga/boruto-two-blue-vortex-volume-7-0/product/9205',
    sourceLabel: 'English Volume 7 listing · Includes synopsis',
    related: [boruto],
    event: { date: '2027-03-02', label: 'Two Blue Vortex Vol. 7', detail: 'VIZ · English edition' },
  },
  {
    id: 'ninja-show', topic: 'Ninja Show', category: 'Stage', world: 'naruto',
    date: '2026-12-14', art: 'stage', short: 'Yuri Takahashi on bringing Naruto to the stage',
    title: 'How Yuri Takahashi came to play Naruto in Kyoto',
    paragraphs: [
      'Watching Live Spectacle Naruto inspired Yuri Takahashi to become an actor. Now he shares the role of Naruto Uzumaki with Ryuma Aoi in Ninja Show Naruto.',
      'The production uses movement and action to tell its story without dialogue. It runs at Kyoto’s Minamiza Theatre from February through June 2027.',
    ],
    source: official + '2725', sourceLabel: 'Interview with Yuri Takahashi',
    related: [naruto, { label: 'Characters', href: '/explore?section=characters' }],
    event: { date: '2027-02', label: 'Ninja Show opens', detail: 'Minamiza Theatre · Kyoto, Japan' },
  },
  {
    id: 'festa-2027', topic: 'Jump Festa', category: 'Events', world: 'both',
    date: '2026-12-11', art: 'festa', short: 'Naruto and Boruto take the stage at Jump Festa',
    title: 'Naruto and Boruto share the spotlight at Jump Festa',
    paragraphs: [
      'Jump Festa 2027 takes place on December 19 and 20, 2026 at Makuhari Messe in Chiba, Japan.',
      'The Japanese voices of Naruto, Sasuke and Sakura join the Naruto Super Stage on Saturday. Both days also feature a ten-part look back at Boruto on the Jump Amusement Island Mountain Stage at 2 pm Japan time.',
    ],
    source: official + '2742', sourceLabel: 'Jump Festa schedule and exhibition guide',
    related: [naruto, boruto],
    event: { date: '2026-12-20', label: 'Boruto 10th Anniversary Stage', detail: 'Jump Festa · 14:00 JST' },
  },
  {
    id: 'two-blue-vortex-9', topic: 'Two Blue Vortex', category: 'Manga', world: 'boruto',
    date: '2026-10-02', art: 'volume', short: 'Boruto: Two Blue Vortex Vol. 9 arrives in Japan',
    title: 'Boruto: Two Blue Vortex Volume 9 arrives in Japan',
    paragraphs: [
      'Shueisha released the ninth collected volume of Boruto: Two Blue Vortex in Japan on October 2, 2026.',
      'The publisher also announced Boruto Star, a campaign inviting readers to design original ninja. The linked announcement includes a plot synopsis and cover art.',
    ],
    source: official + '2688', sourceLabel: 'Japanese volume announcement',
    related: [boruto, chronicle],
    event: { date: '2026-10-02', label: 'Two Blue Vortex Vol. 9', detail: 'Japanese edition' },
  },
  {
    id: 'boruto-anniversary-figure', topic: 'Boruto collectibles', category: 'Merchandise', world: 'boruto',
    date: '2026-04-22', art: 'figure', short: 'From Ikemoto’s sketches to a Boruto figure',
    title: 'How Ikemoto helped sculpt the first Two Blue Vortex figure',
    paragraphs: [
      'For the tenth anniversary, Mikio Ikemoto drew a set of instructions for the team making a 23 cm Boruto figure. His notes show how the accessories should hang and how their weight changes the pose.',
      'The official feature pairs the drawings with photographs of the Masterlise sample. It was offered through V Jump in Japan, and the application period has ended.',
    ],
    source: official + '2583', sourceLabel: 'Ikemoto’s design sketches and sample photos',
    related: [chronicle],
    event: { date: '', label: 'Boruto anniversary figure', detail: '' },
  },
];

export const tabs = ['Latest', 'Following', 'Calendar', 'Saved'] as const;
export type Tab = typeof tabs[number];
// The first combined Jump Festa story belongs to the original Naruto edition.
// Only an explicit Boruto filing is eligible for any Boruto surface.
export const storyWorld = (s: Pick<Story, 'world'>): World => s.world === 'boruto' ? 'boruto' : 'naruto';
export const storiesFor = (world: World, feed = edition) => feed.filter(s => storyWorld(s) === world);
export const byId = (id?: string, stories = edition, world?: World) =>
  stories.find(s => s.id === id && (!world || storyWorld(s) === world));
export function homeStories(world: World, stories = edition) {
  const result: Story[] = [];
  for (const story of stories) {
    if (storyWorld(story) === world) result.push(story);
    if (result.length === 2) break;
  }
  return result;
}
export function publisher(story: Story) {
  if (story.source.startsWith('https://naruto-official.com/')) return story.world === 'boruto' ? 'Official site' : 'Naruto Official';
  if (story.source.startsWith('https://www.viz.com/')) return 'VIZ Media';
  return story.source.split('/')[2]?.replace(/^www\./,'') || 'Source';
}

export const officialSource = (s: Story) =>
  s.source.startsWith('https://naruto-official.com/') || s.source.startsWith('https://www.viz.com/');

export function localDay(now = new Date()) {
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}
// Keep chapter and volume numbers with the word they belong to on small screens.
export const storyText = (title: string) => title.replace(/\b(Ch\.|Vol\.|Chapter|Volume|January|February|March|April|May|June|July|August|September|October|November|December) (\d+)/gi, '$1\u00a0$2');

export function dateLabel(iso: string, year = true) {
  if (iso.length === 4) return iso;
  const [y, m, d] = iso.split('-');
  const month = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(m) - 1];
  if (!d) return month + ' ' + y;
  return month + ' ' + Number(d) + (year ? ', ' + y : '');
}
// A month or year is a release window, never a made-up day.
export function upcoming(day: string, stories = edition, world: World = 'naruto') {
  const sortKey = (date: string) => date.length === 4 ? date + '-13' : date.length === 7 ? date + '-32' : date;
  const seen = new Set<string>();
  return storiesFor(world, stories).filter(({ event, topic }) => {
    if (!event.date || seen.has(topic)) return false;
    seen.add(topic);
    return event.date >= day.slice(0, event.date.length);
  })
    .sort((a, b) => {
      const first = sortKey(a.event.date), second = sortKey(b.event.date);
      return first === second ? 0 : first < second ? -1 : 1;
    });
}
export function fresh(story: Story, today: string) {
  const age = Date.parse(today) - Date.parse(story.date);
  return age >= 0 && age < 14 * 86400000;
}
export interface Library { saved: string[]; followed: string[]; read: string[] }
const searchDocuments = new WeakMap<Story,string>();
function searchDocument(story:Story) {
  let text = searchDocuments.get(story);
  if (!text) {
    text = [story.title, story.short, story.topic, story.category, ...story.paragraphs].join(' ').toLowerCase();
    searchDocuments.set(story,text);
  }
  return text;
}

export function selectStories(world: World, tab: Tab, query: string, library: Library, feed = edition) {
  const term = query.trim().toLowerCase();
  return feed.filter(s => {
    if (storyWorld(s) !== world) return false;
    if (tab === 'Saved' && !library.saved.includes(s.id)) return false;
    if (tab === 'Following' && !library.followed.includes(s.topic)) return false;
    return !term || searchDocument(s).includes(term);
  });
}

export function presentation(s: Story, progress: ReaderProgress, spoilers: BorutoProgress) {
  const finished = isRevealed({ manga: 700, anime: { series: 'shippuden', episode: 500 } }, progress);
  return {
    showArtwork: (s.art !== 'volume' && s.art !== 'english') ||
      (borutoAccess(progress).open && isBorutoRevealed({ tbv: s.art === 'volume' ? 36 : 28 }, spoilers)),
    context: s.id === 'naruto-2027' && finished
      ? 'The story follows Naruto before he becomes Hokage. Team Seven sets out together again and uncovers secrets about the First Hokage.'
      : undefined,
    hiddenContext: s.id === 'naruto-2027' && !finished,
  };
}
