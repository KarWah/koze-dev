// Adds cover images to the older projects, a full write-up and gallery to
// JPNovel Practice, and fixes the HackSim screenshots (they were stored as
// "embed", so the page tried to load them in a video frame).
//
//   npx tsx prisma/projects/covers-and-details.ts
//
// Safe to run again. Existing YouTube videos are left alone. Deploy the files
// in public/projects first, or the pages will show broken images.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

type Picture = { url: string; captionEn: string; captionSv: string };

const jpnovel = {
  previewUrl: "/projects/jpnovel/cover.jpg",
  previewType: "image",
  techStack: [
    "Next.js",
    "React",
    "TypeScript",
    "Tailwind CSS",
    "Prisma",
    "PostgreSQL",
    "Groq",
    "bcryptjs",
    "PWA",
    "Vercel",
  ],
  descEn:
    "Learn Japanese through the words in a novel you actually want to read. Pick a book, study its vocabulary with spaced repetition, watch how each kanji is written, and ask the built-in AI tutor when something is unclear.",
  descSv:
    "Lär dig japanska genom orden i en roman du faktiskt vill läsa. Välj en bok, plugga dess ordförråd med spaced repetition, se hur varje kanji skrivs och fråga den inbyggda AI-läraren när något är oklart.",
  contentEn: `## The idea

Most vocabulary apps teach words from a general list. JPNovel Practice starts from a book instead: you learn the words that novel uses, with the most frequent ones first, so the study time goes to words you will meet when you read it.

## How it works

1. **Pick a novel.** Each book has its own vocabulary list, sorted by how often the words appear in it.
2. **Study a session.** Choose 10, 20 or 50 cards. Each card shows the word first, then its readings, meanings and, where there is one, an example sentence.
3. **Grade yourself.** Again, Hard, Good or Easy decides when the word comes back.
4. **Skip what you know.** Words you already know can be passed over, so the session stays on new ones.

You can try all of this without an account. Guest progress is stored in the browser; with an account it is saved on the server.

## Features

- **Spaced repetition** based on the SM-2 algorithm. A word you miss comes back in the same session, and again the next day.
- **Kanji stroke order**, animated one stroke at a time, with a breakdown of the radicals and parts of each character.
- **AI tutor** that knows which word you are looking at. Answers stream in as they are written and show furigana above the kanji.
- **Pronunciation** for words and example sentences, using a neural Japanese voice.
- **Progress page** with study streak, daily reviews and how much of the vocabulary you have covered.
- **Installable** as an app on a phone or computer.

## Under the hood

The site is a Next.js app with PostgreSQL and Prisma. Guests and signed-in users share the same scheduling code; only the storage differs (the browser or the database).

The AI tutor runs on Groq, and the server streams its reply to the page piece by piece. Stroke data comes from the open KanjiVG project. Audio is cached, so a word that has been played before does not have to be generated again.

The vocabulary lists were collected with a Python script and imported through an admin page.`,
  contentSv: `## Idén

De flesta ordförrådsappar lär ut ord från en allmän lista. JPNovel Practice utgår i stället från en bok: du lär dig orden som romanen använder, med de vanligaste först, så att plugget läggs på ord du möter när du läser den.

## Så fungerar det

1. **Välj en roman.** Varje bok har en egen ordlista, sorterad efter hur ofta orden förekommer i den.
2. **Plugga ett pass.** Välj 10, 20 eller 50 kort. Varje kort visar först ordet, sedan läsningar, betydelser och, om det finns, en exempelmening.
3. **Bedöm dig själv.** Again, Hard, Good eller Easy avgör när ordet kommer tillbaka.
4. **Hoppa över det du kan.** Ord du redan kan går att hoppa över, så att passet handlar om nya ord.

Allt detta går att prova utan konto. Som gäst sparas framstegen i webbläsaren, och med ett konto sparas de på servern i stället.

## Funktioner

- **Spaced repetition** enligt algoritmen SM-2. Ett ord du missar kommer tillbaka i samma pass, och igen nästa dag.
- **Streckordning för kanji**, animerad ett streck i taget, med en uppdelning av tecknets radikaler och delar.
- **AI-lärare** som vet vilket ord du tittar på. Svaren visas medan de skrivs, med furigana ovanför kanji.
- **Uttal** av ord och exempelmeningar med en neural japansk röst.
- **Framstegssida** med pluggsvit, repetitioner per dag och hur stor del av ordförrådet du har täckt.
- **Går att installera** som app på mobil eller dator.

## Under huven

Sidan är en Next.js-app med PostgreSQL och Prisma. Gäster och inloggade användare delar samma schemaläggningskod; bara lagringen skiljer sig (webbläsaren eller databasen).

AI-läraren körs på Groq, och servern strömmar svaret till sidan bit för bit. Streckdatan kommer från det öppna projektet KanjiVG. Ljudet cachas, så ett ord som redan har spelats upp behöver inte genereras igen.

Ordlistorna samlades in med ett Python-skript och importerades via en adminsida.`,
};

const jpnovelPictures: Picture[] = [
  {
    url: "/projects/jpnovel/study.jpg",
    captionEn: "A study card after showing the answer. The grade decides when the word comes back.",
    captionSv: "Ett kort efter att svaret har visats. Betyget avgör när ordet kommer tillbaka.",
  },
  {
    url: "/projects/jpnovel/word.jpg",
    captionEn: "A word page with readings, meanings and pronunciation. The AI tutor opens from the corner.",
    captionSv: "En ordsida med läsningar, betydelser och uttal. AI-läraren öppnas från hörnet.",
  },
  {
    url: "/projects/jpnovel/vocabulary.jpg",
    captionEn: "The vocabulary list, searchable by kanji, kana or meaning, with the most frequent words first.",
    captionSv: "Ordlistan, sökbar på kanji, kana eller betydelse, med de vanligaste orden först.",
  },
];

const hubPictures: Picture[] = [
  {
    url: "/projects/my-companion-hub/chat.jpg",
    captionEn: "Memory in a conversation: the companion recalls a promotion mentioned earlier.",
    captionSv: "Minne i en konversation: följeslagaren minns en befordran som nämndes tidigare.",
  },
];

const blob = "https://6nmypp1fapxzsrli.public.blob.vercel-storage.com";
const hacksimPictures: Picture[] = [
  {
    url: `${blob}/HackSim_showcase_6.png`,
    captionEn: "Choosing a save slot before logging in.",
    captionSv: "Val av sparplats före inloggning.",
  },
  {
    url: `${blob}/HackSim_showcase_4.png`,
    captionEn: "The desktop, with the nano manual, mission notes and the in-game browser.",
    captionSv: "Skrivbordet, med nano-manualen, uppdragsanteckningar och webbläsaren i spelet.",
  },
  {
    url: `${blob}/HackSim_showcase_3.png`,
    captionEn: "Terminal, DarkWire chat and browser side by side.",
    captionSv: "Terminal, DarkWire-chatt och webbläsare sida vid sida.",
  },
  {
    url: `${blob}/HackSim_showcase_2.png`,
    captionEn: "A mission target: a login form on a simulated site.",
    captionSv: "Ett uppdragsmål: ett inloggningsformulär på en simulerad webbplats.",
  },
  {
    url: `${blob}/HackSim_showcase%20_1.png`,
    captionEn: "A simulated SQL injection, from network scan to result.",
    captionSv: "En simulerad SQL-injektion, från nätverksskanning till resultat.",
  },
];

// Replace only the pictures this script owns, matched by address
function pictures(list: Picture[], firstOrder: number) {
  return {
    deleteMany: { url: { in: list.map((p) => p.url) } },
    create: list.map((p, i) => ({ ...p, type: "image", sortOrder: firstOrder + i })),
  };
}

async function main() {
  await prisma.$transaction([
    prisma.project.update({
      where: { slug: "JPNovel" },
      data: { ...jpnovel, media: pictures(jpnovelPictures, 0) },
    }),
    prisma.project.update({
      where: { slug: "MyCompanionHub" },
      data: {
        previewUrl: "/projects/my-companion-hub/cover.jpg",
        previewType: "image",
        media: pictures(hubPictures, 10),
      },
    }),
    prisma.project.update({
      where: { slug: "camera-tracking-system" },
      data: { previewUrl: "/projects/camera-tracking-system/cover.jpg", previewType: "image" },
    }),
    prisma.project.update({
      where: { slug: "koze-dev" },
      data: { previewUrl: "/projects/koze-dev/cover.jpg", previewType: "image" },
    }),
    prisma.project.update({
      where: { slug: "hacksim-os" },
      data: { previewUrl: hacksimPictures[4].url, previewType: "image" },
    }),
    ...hacksimPictures.map(({ url, captionEn, captionSv }) =>
      prisma.projectMedia.updateMany({
        where: { url, project: { slug: "hacksim-os" } },
        data: { type: "image", captionEn, captionSv },
      })
    ),
  ]);

  const saved = await prisma.project.findMany({
    orderBy: { sortOrder: "asc" },
    include: { media: { orderBy: { sortOrder: "asc" } } },
  });
  for (const p of saved) {
    console.log(`${p.slug}: ${p.previewUrl ?? "no cover"} | ${p.media.map((m) => m.type).join(", ") || "no media"}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
