/**
 * Source-backed corrections to reveal gates in the SHINOBI snapshot, applied
 * only when validating chapter records. Each one is an upstream data error to
 * fix in the ingestion pipeline; the snapshot itself is not changed here.
 * Corrections can only move a gate EARLIER, and only with the chapter page
 * revision that shows the entity on the page.
 */
export interface GateCorrection {
  kind: 'character' | 'jutsu' | 'place';
  id: string;
  chapter: number;
  snapshotGate: number;
  evidence: string;
}

export const GATE_CORRECTIONS: GateCorrection[] = [
  {
    kind: 'jutsu', id: 'sexy-technique', chapter: 1, snapshotGate: 259,
    evidence: 'Narutopedia "Naruto Uzumaki!! (chapter 1)", revision 1466405: Naruto uses the technique in class in chapter 1.',
  },
  {
    kind: 'character', id: 'third-kazekage', chapter: 270, snapshotGate: 690,
    evidence: 'Narutopedia "Miscalculation…!!" (ch. 270), revision 1436898: Sasori fights Sakura with the Third Kazekage puppet. The snapshot gate (690) is the Kazekage\'s later in-person appearance.',
  },
  {
    kind: 'jutsu', id: 'sharingan', chapter: 12, snapshotGate: 15,
    evidence: 'Narutopedia "This is the End!!" (ch. 12), revision 1431487: Kakashi uncovers his Sharingan to face Zabuza.',
  },
  {
    kind: 'jutsu', id: 'water-release-water-dragon-bullet-technique', chapter: 15, snapshotGate: 587,
    evidence: 'Narutopedia "The Sharingan Revived!!" (ch. 15), revision 1437290: Zabuza uses the technique and Kakashi copies it. The snapshot gate (587) is a much later use.',
  },
];
