import manrope400 from '@expo-google-fonts/manrope/400Regular/Manrope_400Regular.ttf';
import manrope500 from '@expo-google-fonts/manrope/500Medium/Manrope_500Medium.ttf';
import manrope600 from '@expo-google-fonts/manrope/600SemiBold/Manrope_600SemiBold.ttf';
import manrope700 from '@expo-google-fonts/manrope/700Bold/Manrope_700Bold.ttf';
import mincho500 from '@expo-google-fonts/shippori-mincho/500Medium/ShipporiMincho_500Medium.ttf';
import mincho700 from '@expo-google-fonts/shippori-mincho/700Bold/ShipporiMincho_700Bold.ttf';
import sora600 from '@expo-google-fonts/sora/600SemiBold/Sora_600SemiBold.ttf';
import sora700 from '@expo-google-fonts/sora/700Bold/Sora_700Bold.ttf';
import sora800 from '@expo-google-fonts/sora/800ExtraBold/Sora_800ExtraBold.ttf';

import { fontFamily } from '@/design-system/tokens';

/**
 * The mobile app's three families (Manrope, Sora, Shippori Mincho), from the
 * same @expo-google-fonts files, registered under the exact family names the
 * shared tokens use — so `fontFamily.display` means the same face everywhere.
 * Bundled with the app: no network font requests.
 */
const faces: [family: string, url: string][] = [
  [fontFamily.bodyRegular, manrope400],
  [fontFamily.body, manrope500],
  [fontFamily.bodySemibold, manrope600],
  [fontFamily.bodyBold, manrope700],
  [fontFamily.displaySemibold, sora600],
  [fontFamily.display, sora700],
  [fontFamily.displayHeavy, sora800],
  [fontFamily.jpMedium, mincho500],
  [fontFamily.jp, mincho700],
];

async function register(family: string, url: string, display: FontDisplay) {
  try {
    const face = new FontFace(family, `url(${url})`, { display });
    document.fonts.add(await face.load());
  } catch (e) {
    console.warn(`[fonts] ${family} failed to load`, e);
  }
}

/**
 * Resolves when the Latin faces are ready (or failed — the system fallback
 * then shows). Shippori Mincho carries the full kanji set (~8 MB per weight),
 * so it is registered in the background and swaps in when parsed, instead of
 * holding the first frame.
 */
export async function loadFonts(): Promise<void> {
  const jp = new Set<string>([fontFamily.jp, fontFamily.jpMedium]);
  for (const [family, url] of faces) if (jp.has(family)) void register(family, url, 'swap');
  await Promise.all(faces.filter(([family]) => !jp.has(family)).map(([family, url]) => register(family, url, 'block')));
}
