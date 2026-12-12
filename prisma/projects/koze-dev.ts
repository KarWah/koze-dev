// Updates the write-up for the koze.dev project itself. Safe to run again.
//   npx tsx prisma/projects/koze-dev.ts
// The cover image is set in covers-and-details.ts.
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

const data = {
  techStack: [
    "Next.js 16",
    "React 19",
    "TypeScript",
    "Tailwind CSS",
    "Prisma",
    "PostgreSQL",
    "next-intl",
    "Framer Motion",
    "Resend",
    "Vercel",
  ],
  descEn:
    "The site you are looking at: my portfolio, in English and Swedish. The projects live in a database, so I can add or rewrite one without redeploying the site.",
  descSv:
    "Sajten du tittar på just nu: min portfolio, på svenska och engelska. Projekten ligger i en databas, så jag kan lägga till eller skriva om ett projekt utan att driftsätta sajten på nytt.",
  contentEn: `## What it does

koze.dev collects my projects in one place, with a short page about me, a contact form and a page about the technology behind the site. Each project has its own page with a write-up, screenshots or video, and links to the live version and source code where they exist.

## Features

- **Two languages.** Every page has an English and a Swedish address, and the switch in the menu keeps you on the page you were reading.
- **Projects from a database.** Titles, texts, technologies and pictures are stored in PostgreSQL, with separate fields for each language.
- **Flexible project pages.** A project can be a short description or a full write-up in Markdown, followed by a gallery of images, video clips and YouTube videos.
- **Cards that always have a picture.** If a project has no cover, the card shows an automatic screenshot of its live site. If that is missing too, it shows the first letter of the title.
- **Contact form** that sends the message to my inbox, where I can reply straight to the sender.
- **Light and dark mode**, following the setting on your device.

## Under the hood

The site uses the Next.js App Router. Pages are built on the server for each visit and read the projects directly from the database through Prisma, so there is no separate API to maintain and an edit shows up on the next page load.

Menus, buttons and the other fixed texts come from one translation file per language, handled by next-intl. The contact form runs as a server action and sends email through Resend, which keeps the API key on the server.

## Deployment

A push to GitHub starts a new build on Vercel. The build applies any pending database migrations before it compiles the site, so the database structure and the code are updated together.`,
  contentSv: `## Vad den gör

koze.dev samlar mina projekt på ett ställe, tillsammans med en kort sida om mig, ett kontaktformulär och en sida om tekniken bakom sajten. Varje projekt har en egen sida med en beskrivning, skärmbilder eller video, och länkar till liveversion och källkod där det finns.

## Funktioner

- **Två språk.** Varje sida har en svensk och en engelsk adress, och språkknappen i menyn låter dig stanna kvar på sidan du läste.
- **Projekt från en databas.** Titlar, texter, tekniker och bilder lagras i PostgreSQL, med separata fält för varje språk.
- **Flexibla projektsidor.** Ett projekt kan vara en kort beskrivning eller en längre text i Markdown, följd av ett galleri med bilder, videoklipp och YouTube-videor.
- **Kort som alltid har en bild.** Om ett projekt saknar omslag visar kortet en automatisk skärmbild av dess livesajt. Saknas även den visas titelns första bokstav.
- **Kontaktformulär** som skickar meddelandet till min inkorg, där jag kan svara avsändaren direkt.
- **Ljust och mörkt läge** som följer inställningen på din enhet.

## Under huven

Sajten använder App Router i Next.js. Sidorna byggs på servern vid varje besök och läser projekten direkt från databasen via Prisma. Därför finns det inget separat API att underhålla, och en ändring syns nästa gång sidan laddas.

Menyer, knappar och övriga fasta texter kommer från en översättningsfil per språk, som hanteras av next-intl. Kontaktformuläret körs som en server action och skickar e-post via Resend, så att API-nyckeln stannar på servern.

## Driftsättning

En push till GitHub startar ett nytt bygge på Vercel. Bygget kör eventuella nya databasmigreringar innan sajten kompileras, så att databasstrukturen och koden uppdateras tillsammans.`,
};

async function main() {
  const saved = await prisma.project.update({ where: { slug: "koze-dev" }, data });
  console.log(`Saved "${saved.titleEn}".`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
