/*
 * Every app page under /apps/[slug], from Figma (Visualsby_shivam › Portfolio ›
 * Section 2: v9–v17 · App page). One template: a reel in the hero, Concept and
 * Platform, one or two chapters with a carousel, then the next app.
 */
import type { Shot } from "./case";

export type Mark = { kind: "appstore" | "web"; href: string; label: string };

export type Chapter = {
  id: string;
  /** Label on the chapter dial */
  label: string;
  h: string;
  p: string;
  kind: "phones" | "wide";
  shots: Shot[];
};

export type AppPage = {
  slug: string;
  title: string;
  lede: string;
  cta: { label: string; href: string };
  pills: string[];
  year: string;
  concept: string;
  /** Store marks, or a line of text where no store applies */
  platform: Mark[] | string;
  reel: { src: string; poster: string; w: number; h: number; instagram?: string };
  chapters: Chapter[];
  next: { name: string; line: string; href: string };
};

const APP_STORE = {
  waterLoop: "https://apps.apple.com/in/app/water-ring-hoop/id6800396544",
  windChime: "https://apps.apple.com/in/app/windchime-widget/id6798361376?mt=12",
  cursorTravel: "https://apps.apple.com/in/app/cursor-travel/id6807822415?mt=12",
  penFight: "https://apps.apple.com/in/app/pen-fight-ledge/id6804413432",
  scriptFloww: "https://apps.apple.com/in/app/scriptfloww/id6807385527",
};
const WEB = {
  commitFont: "https://shivam230.github.io/commit-art/",
  stampFont: "https://shivam230.github.io/poste/",
  clockIt: "https://clockitcounter.netlify.app",
};

const appStore = (href: string): Mark => ({ kind: "appstore", href, label: "On the App Store" });
const web = (href: string): Mark => ({ kind: "web", href, label: "On the web" });

const reel = (slug: string, landscape = false, instagram?: string) => ({
  src: `/apps/${slug}/reel.mp4`,
  poster: `/apps/${slug}/reel-poster.webp`,
  w: landscape ? 1280 : 720,
  h: landscape ? 720 : 1280,
  instagram,
});

const shots = (slug: string, kind: "phone" | "wide" | "still", alts: string[], dir = "shots"): Shot[] =>
  alts.map((alt, i) => ({
    src: `/apps/${slug}/${dir}/${String(i + 1).padStart(2, "0")}.webp`,
    w: kind === "wide" ? 1680 : kind === "still" ? 720 : 660,
    h: kind === "wide" ? 1050 : kind === "still" ? 1280 : 1428,
    alt,
  }));

export const APP_PAGES: AppPage[] = [
  {
    slug: "water-loop",
    title: "Water Loop Game",
    lede: "The water-filled ring-toss toy from childhood, rebuilt for a real phone and taken somewhere new.",
    cta: { label: "App Store", href: APP_STORE.waterLoop },
    pills: ["iOS", "Game"],
    year: "2026",
    concept: "A water ring-toss game for your phone. Pump the water to float rings onto two pegs.",
    platform: [appStore(APP_STORE.waterLoop)],
    reel: { ...reel("water-loop", false, "https://www.instagram.com/reel/Da40FDjIV_n/") },
    chapters: [
      {
        id: "liquids",
        label: "Liquids",
        h: "Each score changes the game environment",
        p: "Every ring you land turns the water into a new liquid, each with its own physics. Water is light and floaty, soda fizzy and chaotic, honey thick and slow, and so on.",
        kind: "phones",
        shots: [
          ["Water", "light and floaty"],
          ["Soda", "fizzy and chaotic"],
          ["Honey", "thick and slow"],
          ["Oil & Water", "two layers, two rules"],
          ["Space Gel", "near zero gravity"],
          ["Lava", "heavy and molten"],
          ["Mercury", "fast, heavy, wild"],
        ].map(([name, feel], i) => ({
          src: `/apps/water-loop/liquids/${String(i + 1).padStart(2, "0")}.webp`,
          w: 660,
          h: 1428,
          alt: `${name}: ${feel}. The game with ${i} of 8 rings landed.`,
        })),
      },
      {
        id: "play",
        label: "Play",
        h: "Pump & Tilt it, like the actual one",
        p: "Pump the jets to float all 8 rings onto the pegs, but mash too hard and the turbulence knocks landed rings back off. Switch on Tilt mode and lean the phone to steer, just like the real toy.",
        kind: "phones",
        shots: shots("water-loop", "phone", [
          "App Store screenshot: Toss rings through 7 living liquids.",
          "App Store screenshot: Pump the jets and land all 8 rings.",
          "App Store screenshot: Each liquid has its own physics.",
          "App Store screenshot: You can tilt to steer as well.",
        ]),
      },
    ],
    next: { name: "Cursor Travel", line: "How far your cursor went in real life.", href: "/apps/cursor-travel" },
  },
  {
    slug: "wind-chime",
    title: "Wind Chime",
    lede: "A tiny widget that quietly lives on your screen while you work.",
    cta: { label: "App Store", href: APP_STORE.windChime },
    pills: ["macOS", "Lifestyle"],
    year: "2026",
    concept: "A wind chime that sits on your Mac’s desktop and rings softly while you work.",
    platform: [appStore(APP_STORE.windChime)],
    reel: reel("wind-chime"),
    chapters: [
      {
        id: "sound",
        label: "Sound",
        h: "Responds to wind, and it rings",
        p: "A tiny widget that quietly lives on your screen while you work. It gently sways in the breeze, plays the soothing sounds of a real wind chime, responds to your cursor, and even reacts if you blow into your microphone.",
        kind: "wide",
        shots: shots("wind-chime", "wide", [
          "Mac App Store screenshot: a wind chime that sits on your desktop and plays on its own.",
          "Mac App Store screenshot: blow at your mic or hover over the bells to make them ring.",
          "Mac App Store screenshot: control its frequency and loudness, and pin it on your screen.",
        ]),
      },
    ],
    next: { name: "Water Loop Game", line: "Ring toss, but you tilt to steer.", href: "/apps/water-loop" },
  },
  {
    slug: "cursor-travel",
    title: "Cursor Travel",
    lede: "A menu-bar app that measures how far your pointer actually moves, in real centimetres, not pixels.",
    cta: { label: "App Store", href: APP_STORE.cursorTravel },
    pills: ["macOS", "Productivity"],
    year: "2026",
    concept: "Measures how far your mouse cursor travels in real distance, and maps the route it took.",
    platform: [appStore(APP_STORE.cursorTravel)],
    reel: reel("cursor-travel", true),
    chapters: [
      {
        id: "route",
        label: "Route",
        h: "An activity photo of your route",
        p: "When a session ends, View opens a photo of the route your cursor took across the display, the way a running app maps a run. It lives in the notch and the menu bar, needs no Accessibility permission.",
        kind: "wide",
        shots: shots("cursor-travel", "wide", [
          "Mac App Store screenshot: share and flex your journey, just like Strava.",
          "Mac App Store screenshot: see how far your cursor travelled in real life, 4.26 metres.",
          "Mac App Store screenshot: it lives in the notch, so you can see your progress live.",
        ]),
      },
    ],
    next: { name: "Pen Fight", line: "The last bench sport, on a cliff.", href: "/apps/pen-fight" },
  },
  {
    slug: "pen-fight",
    title: "Pen Fight",
    lede: "If a Pen Fight game was made by Nvidia and Ubisoft.",
    cta: { label: "App Store", href: APP_STORE.penFight },
    pills: ["iOS", "Game"],
    year: "2026",
    concept: "A cinematic version of the pen fight game that we used to play in our school days.",
    platform: [appStore(APP_STORE.penFight)],
    reel: reel("pen-fight"),
    chapters: [
      {
        id: "arenas",
        label: "Arenas",
        h: "Four arenas, never the same twice",
        p: "A Himalayan granite ledge, a lava caldera, a monsoon rooftop and an ice field. The rock, the hazards and the weather are generated fresh for every match, and the ledge crumbles in if you stall.",
        kind: "phones",
        shots: shots("pen-fight", "phone", [
          "App Store screenshot: The last bench sport, on a cliff.",
          "App Store screenshot: Drag back. Let go. Don’t overdo it.",
          "App Store screenshot: Three arenas. Never the same twice.",
          "App Store screenshot: Two pens. One ledge. One winner.",
        ]),
      },
    ],
    next: { name: "ScriptFloww", line: "A writing tool with a 7-second reset.", href: "/apps/scriptfloww" },
  },
  {
    slug: "scriptfloww",
    title: "ScriptFloww",
    lede: "The most irritating text editor app, it refreshes if you stop typing for more than 7 secs.",
    cta: { label: "App Store", href: APP_STORE.scriptFloww },
    pills: ["iOS", "Writing"],
    year: "2026",
    concept: "A text editor app that wipes the page if you stop typing for 7 seconds. You cannot use backspace, nor can you copy paste.",
    platform: [appStore(APP_STORE.scriptFloww)],
    reel: reel("scriptfloww"),
    chapters: [
      {
        id: "why",
        label: "Why",
        h: "But, how does this help",
        p: "Made for reel scripts you would rather record raw than rehearse, journal entries you keep censoring, hooks and freewriting. When the countdown runs out the session is captured, so you can name it and export it.",
        kind: "phones",
        shots: shots("scriptfloww", "phone", [
          "App Store screenshot: Stop typing for more than 7 secs, and everything vanishes.",
          "App Store screenshot: You get only one chance to save it.",
          "App Store screenshot: You cannot use backspace, nor can you copy paste.",
          "App Store screenshot: A tiny app that helps you write without overthinking.",
        ]),
      },
    ],
    next: { name: "Commit Font", line: "Type a word, get a year of contributions that spells it.", href: "/apps/commit-font" },
  },
  {
    slug: "commit-font",
    title: "Commit Font",
    lede: "A font inspired by GitHub’s commit calendar.",
    cta: { label: "Open site", href: WEB.commitFont },
    pills: ["Web", "Typography"],
    year: "2026",
    concept: "Type a word and it becomes a GitHub contribution graph that spells it out.",
    platform: [web(WEB.commitFont)],
    reel: reel("commit-font"),
    chapters: [
      {
        id: "themes",
        label: "Themes",
        h: "GitHub or Claude",
        p: "Two themes, and the whole interface borrows its accent from the one you pick. Download it as a PNG.",
        kind: "wide",
        shots: shots("commit-font", "wide", [
          "Commit Font in the GitHub theme, spelling HIRE ME across a year of contributions.",
          "Commit Font in the Claude theme, spelling SHIP IT.",
          "A phrase too long for one year, running across the graph.",
        ]),
      },
    ],
    next: { name: "Stamp Font", line: "A postage stamp alphabet.", href: "/apps/stamp-font" },
  },
  {
    slug: "stamp-font",
    title: "Stamp Font",
    lede: "A font where every letter is made from a real postage stamp.",
    cta: { label: "Open site", href: WEB.stampFont },
    pills: ["Web", "Font"],
    year: "2026",
    concept: "A font where each glyph comes from a country that begins with that letter. For example, I → India.",
    platform: [web(WEB.stampFont)],
    reel: reel("stamp-font"),
    chapters: [
      {
        id: "route",
        label: "Route",
        h: "Around the world, one stamp at a time",
        p: "Type a word and a vintage globe carries it around the world, drawing the red airmail route from country to country. Slide the age of the stamps to turn a fresh sheet old: postmarks, fading, foxing and worn corners.",
        kind: "wide",
        shots: shots("stamp-font", "wide", [
          "POSTE spelling VOYAGE in stamps, with the globe on Egypt.",
          "POSTE spelling HELLO, the globe drawing the airmail route.",
          "The full alphabet: twenty six countries and ten numbers.",
        ]),
      },
    ],
    next: { name: "PSP Spidey", line: "An old PSP turned desk buddy.", href: "/apps/psp-spidey" },
  },
  {
    slug: "psp-spidey",
    title: "PSP Spidey",
    lede: "Revived my old PSP 3004 turned desk buddy, with giant expressive eyes and moods of its own.",
    cta: { label: "Instagram", href: "https://www.instagram.com/reel/DbVVnLtIU-M/" },
    pills: ["PSP", "Experiment"],
    year: "2026",
    concept: "An old PSP turned into a desk pet, with animated eyes and moods of its own.",
    platform: "PSP 3004, running a Lua script. Prototyped in the browser first.",
    reel: reel("psp-spidey", false, "https://www.instagram.com/reel/DbVVnLtIU-M/"),
    chapters: [
      {
        id: "reacts",
        label: "Reacts",
        h: "How it reacts",
        p: "He blinks, gets bored, looks around the room, and turns to face whichever button I press. Praise him, poke him, boop him, and he answers back in glitchy little voice lines. Annoy him and you’ll know. Double tap Start and he dances.",
        kind: "phones",
        shots: shots("psp-spidey", "still", [
          "Still from the reel: the buddy’s eyes glowing in the dark.",
          "Still from the reel: loading the script onto the PSP.",
          "Still from the reel: the PSP on the desk next to the code.",
          "Still from the reel: the buddy in my hands.",
          "Still from the reel: the illustrated ending.",
        ]),
      },
    ],
    next: { name: "Clock It", line: "Count your “clock it”s in 30 seconds.", href: "/apps/clock-it" },
  },
  {
    slug: "clock-it",
    title: "Clock It",
    lede: "A gesture counter for the Gen Z “clock it” move.",
    cta: { label: "Try on Web", href: WEB.clockIt },
    pills: ["Web", "Work in progress"],
    year: "2026",
    concept: "Counts how many times you tap your index finger to your thumb in 30 seconds, using your camera.",
    platform: [web(WEB.clockIt)],
    reel: reel("clock-it"),
    chapters: [
      {
        id: "play",
        label: "Play",
        h: "Thirty seconds, go",
        p: "Enable the camera, wait for READY, and clock it as fast as you can. Save your score and go again.",
        kind: "phones",
        shots: shots("clock-it", "still", [
          "Still from the reel: READY? on the laptop screen.",
          "Still from the reel: the counter at 10.",
          "Still from the reel: the counter at 37.",
          "Still from the reel: the counter at 45.",
        ]),
      },
    ],
    next: { name: "Chairside", line: "Dental photos that file themselves to Drive.", href: "/work/chairside" },
  },
];

export const appPage = (slug: string) => APP_PAGES.find((a) => a.slug === slug);
