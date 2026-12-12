// Adds or updates the Comfy Workflow UI project. Safe to run again.
//   npx tsx prisma/projects/comfy-workflow-ui.ts
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const slug = "comfy-workflow-ui";
const images = `/projects/${slug}`; // files in public/projects/comfy-workflow-ui

const project = {
  titleEn: "Comfy Workflow UI",
  titleSv: "Comfy Workflow UI",
  descEn:
    "A picture studio for game art on top of ComfyUI. Describe a card, a hero or a loading screen in a few words, and the app builds a prompt that makes sense, renders it, and exports it framed and at the right size.",
  descSv:
    "En bildstudio för spelgrafik ovanpå ComfyUI. Beskriv ett kort, en hjälte eller en laddningsskärm med några få ord, så bygger appen en genomtänkt prompt, renderar bilden och exporterar den med ram och i rätt storlek.",
  contentEn: `
## The problem

A card game needs hundreds of pictures that look like one set. Writing every prompt by hand lets the set drift apart. Filling the gaps with random tags is worse: landscapes got faces, and action scenes stood still.

## The solution

The app treats the brief as the only source of truth. A **prompt director** works out what the brief already says and adds only what is missing and fits:

- no sunshine at night, no people in a landscape, no standing still in an action scene
- the place is chosen first, then the light that suits it
- a character keeps the same hair and eyes in every render
- the page shows what was added, what was skipped and why

Briefs that will not work get a warning and a one-click fix before any graphics card time is spent.

## How it is built

- **Backend:** Python's standard library, with Pillow for cropping and framing. No web framework.
- **Frontend:** plain JavaScript with no build step. It draws whatever the library contains.
- **Pluggable workflow:** nodes in the ComfyUI graph are found by title, so you can use your own workflow. LoRAs are chained in automatically, and a missing upscaler is replaced by a plain resize.
- **Data-driven:** cards, themes, formats and picture types are JSON files. A new format needs no code.
- **Reproducible:** every render keeps its seed, prompt and settings, so it can be made again.
- **Tested:** 22 automated tests cover prompts, the workflow graph, export sizes and the HTTP API, without needing a graphics card.

It comes with 188 example cards, 57 game screens and 8 themes from a fantasy card game.
`.trim(),
  contentSv: `
## Problemet

Ett kortspel behöver hundratals bilder som ser ut att höra ihop. Skriver man varje prompt för hand glider stilen isär. Att fylla luckorna med slumpade taggar är ännu värre: landskap fick ansikten och actionscener stod stilla.

## Lösningen

Appen utgår alltid från beskrivningen. En **promptregissör** läser av vad beskrivningen redan säger och lägger bara till det som saknas och passar in:

- inget solsken på natten, inga människor i ett landskap, ingen som står stilla i en actionscen
- platsen väljs först, sedan ljuset som passar den
- en karaktär behåller samma hår och ögon i varje rendering
- sidan visar vad som lades till, vad som hoppades över och varför

Beskrivningar som inte kommer att fungera får en varning och en lösning med ett klick, innan någon tid på grafikkortet går åt.

## Så är det byggt

- **Backend:** Pythons standardbibliotek, med Pillow för beskärning och ramar. Inget webbramverk.
- **Frontend:** ren JavaScript utan byggsteg. Sidan ritar upp det som finns i biblioteket.
- **Utbytbart arbetsflöde:** noderna i ComfyUI-grafen hittas via sina titlar, så det går att använda ett eget arbetsflöde. LoRA-modeller kopplas in automatiskt, och saknas uppskalningsmodellen används en vanlig storleksändring.
- **Datadrivet:** kort, teman, format och bildtyper är JSON-filer. Ett nytt format kräver ingen kod.
- **Reproducerbart:** varje rendering sparar seed, prompt och inställningar, så att den kan göras om.
- **Testat:** 22 automatiska tester täcker prompter, arbetsflödesgrafen, exportstorlekar och HTTP-API:et, utan att kräva grafikkort.

Med följer 188 exempelkort, 57 spelskärmar och 8 teman från ett fantasykortspel.
`.trim(),
  previewUrl: `${images}/cover.jpg`,
  previewType: "image",
  repoUrl: "https://github.com/KarWah/ComfyWorkflowUI",
  liveUrl: null,
  techStack: ["Python", "JavaScript", "ComfyUI", "Stable Diffusion XL", "Pillow", "REST API", "WebSocket"],
  featured: true,
  sortOrder: 6,
};

const media = [
  {
    url: `${images}/editor.jpg`,
    captionEn: "The editor: the brief, what the app adds to it, and the finished card.",
    captionSv: "Redigeraren: beskrivningen, det som appen lägger till och det färdiga kortet.",
  },
  {
    url: `${images}/card-frame.jpg`,
    captionEn: "Fitting a render into the card frame before export.",
    captionSv: "En rendering passas in i kortramen före export.",
  },
  {
    url: `${images}/hero-preview.jpg`,
    captionEn: "A hero portrait, previewed with the frame the game draws around it.",
    captionSv: "Ett hjälteporträtt, förhandsvisat med ramen som spelet ritar runt det.",
  },
].map((item, sortOrder) => ({ ...item, type: "image", sortOrder }));

async function main() {
  // One nested write, so the project and its pictures change together or not at all
  const saved = await prisma.project.upsert({
    where: { slug },
    create: { slug, ...project, media: { create: media } },
    update: { ...project, media: { deleteMany: {}, create: media } },
    include: { media: true },
  });
  console.log(`Saved "${saved.titleEn}" with ${saved.media.length} pictures.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
