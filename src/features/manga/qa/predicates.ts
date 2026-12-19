/**
 * Small English action lexicon for scene search. These are surface forms,
 * not facts. In particular a hit, a defeat, a capture and a death are
 * different predicates. Do not apply a retrieval thesaurus to proof.
 */
const predicates = {
  kill: 'kill kills killed killing slay slays slew slain slaying murder murders murdered murdering execute executes executed executing',
  die: 'die dies dying died perish perishes perished death',
  finish: 'finish finishes finished finishing',
  rescue: 'rescue rescues rescued rescuing save saves saved saving',
  defend: 'defend defends defended defending shield shields shielded shielding protect protects protected protecting guard guards guarded guarding',
  heal: 'heal heals healed healing treat treats treated treating cure cures cured curing',
  revive: 'revive revives revived reviving resurrect resurrects resurrected resurrecting',
  reanimate: 'reanimate reanimates reanimated reanimating',
  fight: 'fight fights fought fighting battle battles battled battling duel duels duelled clash clashes clashed vs versus',
  defeat: 'defeat defeats defeated defeating beat beats beaten beating overpower overpowers overpowered',
  attack: 'attack attacks attacked attacking ambush ambushes ambushed ambushing assault assaults assaulted',
  hit: 'hit hits hitting strike strikes struck striking punch punches punched punching kick kicks kicked kicking',
  stab: 'stab stabs stabbed stabbing impale impales impaled pierce pierces pierced skewer skewers skewered',
  capture: 'capture captures captured capturing catch catches caught catching abduct abducts abducted kidnap kidnaps kidnapped',
  seal: 'seal seals sealed sealing',
  free: 'free frees freed freeing release releases released releasing unseal unseals unsealed',
  stop: 'stop stops stopped stopping prevent prevents prevented preventing interrupt interrupts interrupted',
  destroy: 'destroy destroys destroyed destroying devastate devastates devastated obliterate obliterates obliterated',
  break: 'break breaks broke broken breaking shatter shatters shattered',
  summon: 'summon summons summoned summoning',
  use: 'use uses used using cast casts casting perform performs performed performing activate activates activated activating wield wields wielded unleash unleashes unleashed',
  teach: 'teach teaches taught teaching train trains trained training instruct instructs instructed',
  learn: 'learn learns learned learnt learning master masters mastered mastering',
  give: 'give gives gave given giving hand hands handed offering offer offers offered donate donates donated',
  receive: 'receive receives received receiving accept accepts accepted inherit inherits inherited',
  transfer: 'transfer transfers transferred transplant transplants transplanted implant implants implanted',
  take: 'take takes took taken taking steal steals stole stolen stealing',
  carry: 'carry carries carried carrying',
  leave: 'leave leaves left leaving depart departs departed departing abandon abandons abandoned',
  join: 'join joins joined joining',
  return: 'return returns returned returning',
  arrive: 'arrive arrives arrived arriving reach reaches reached reaching',
  meet: 'meet meets met meeting encounter encounters encountered',
  appear: 'appear appears appeared appearing debut debuts debuted',
  become: 'become becomes became becoming',
  marry: 'marry marries married marrying wed weds wedding',
  hide: 'hide hides hid hidden hiding conceal conceals concealed',
  reveal: 'reveal reveals revealed revealing disclose discloses disclosed',
  find: 'find finds found finding discover discovers discovered discovering notice notices noticed',
  encourage: 'encourage encourages encouraged encouraging reassure reassures reassured comfort comforts comforted console consoles consoled',
  tell: 'tell tells told telling inform informs informed report reports reported reporting announce announces announced explain explains explained',
  say: 'say says said saying speak speaks spoke spoken speaking talk talks talked talking',
  ask: 'ask asks asked asking beg begs begged begging plead pleads pleaded',
  promise: 'promise promises promised vow vows vowed swear swears swore sworn',
  remember: 'remember remembers remembered remembering recall recalls recalled recalling relive relives relived',
  hear: 'hear hears heard hearing',
  read: 'read reads reading',
  refuse: 'refuse refuses refused refusing decline declines declined',
  eat: 'eat eats ate eaten eating swallow swallows swallowed',
  lose: 'lose loses lost losing',
  open: 'open opens opened opening unlock unlocks unlocked',
} as const;
export type Predicate = keyof typeof predicates;
const forms = new Map<string, Predicate>();
for (const [verb, words] of Object.entries(predicates)) {
  for (const word of words.split(' ')) forms.set(word, verb as Predicate);
}
export const predicate = (word: string) => forms.get(word);

export type Modality = 'actual' | 'attempt' | 'failure' | 'intention' | 'threat' | 'prevented' | 'hypothetical';
const modes = new Map<string, Modality>();
function add(mode: Modality, words: string) {
  for (const word of words.split(' ')) modes.set(word, mode);
}
add('attempt', 'try tries tried trying attempt attempts attempted attempting almost nearly');
add('failure', 'fail fails failed failing unable unsuccessfully');
add('intention', 'plan plans planned planning intend intends intended intending hope hopes hoped want wants wanted wish wishes wished decide decides decided aim aims aimed commit commits committed mission goal');
add('threat', 'threat threatens threaten threatened threatening');
add('prevented', 'prevent prevents prevented preventing stop stops stopped stopping interrupt interrupts interrupted');
add('hypothetical', 'would could might may should must will shall if unless apparently seemingly supposed supposed-to');
export const modality = (word: string) => modes.get(word);

