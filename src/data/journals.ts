import posts from './posts.json';
import env from './env-project.json';
const base = import.meta.env.BASE_URL;
const previews: Record<string, { title: string; summary: string; position?: string }> = {
  'turning-the-ulanzi-tc001-into-a-proper-ambient-display-with-awtrix': {
    title: 'Ulanzi TC001',
    summary: 'Flashing AWTRIX and setting up an LED clock as an ambient display.',
  },
  'endgame-switch-lite': {
    title: 'Endgame Switch Lite',
    summary: 'A Switch Lite rebuild with TMR joysticks, black buttons and a Picofly mod.',
  },
};
const labels: Record<string, string> = {
  'turning-the-ulanzi-tc001-into-a-proper-ambient-display-with-awtrix': 'AWTRIX / AMBIENT DISPLAY',
  'endgame-switch-lite': 'SWITCH LITE / HARDWARE MODIFICATION',
};
const summaries: Record<string, string> = {
  'turning-the-ulanzi-tc001-into-a-proper-ambient-display-with-awtrix': 'Turning a Ulanzi TC001 into an ambient LED display with AWTRIX, from flashing firmware to making the little screen useful day to day.',
  'endgame-switch-lite': 'A Nintendo Switch Lite build with TMR joysticks and black buttons, with notes on the hardware changes and how its Picofly mod works.',
};
const technologies: Record<string, string[]> = {
  'turning-the-ulanzi-tc001-into-a-proper-ambient-display-with-awtrix': ['ESP32', 'Python', 'AWTRIX'],
  'endgame-switch-lite': ['Nintendo Switch Lite', 'TMR', 'Picofly'],
};
// Prepend each new journal here. The homepage uses the first three in this order.
export const entries = [
  {
    preview: { title: 'perch.', summary: 'Milo, a talking robot, shares a tiny screen with an Australian creek that mirrors the weather.', position: '12% center' },
    metadata: 'PERCH. / WAVESHARE ESP32-S3',
    title: 'perch. — A little companion for my desk',
    description: 'I built a tiny desk companion with a pixel art creek and a talking robot called Milo on a 1.54-inch Waveshare screen.',
    href: base + 'projects/perch/',
    image: base + 'projects/perch/card.webp',
    tags: ['ESP32-S3', 'C++', 'ESP-IDF', 'Python'],
  },
  {
    preview: { title: 'vitals.', summary: 'A quieter way to look at sleep, recovery and activity, built around my WHOOP.', position: '0% center' },
    metadata: 'VITALS. / WEARABLE DASHBOARD',
    title: 'Building a personal wearable dashboard',
    description: 'I wore my WHOOP every day and hardly ever opened the app. I built vitals. to bring sleep, recovery, strain and activity together on one page and see how they changed over time.',
    href: base + 'projects/vitals/',
    image: base + 'projects/vitals/card.png',
    tags: ['Python', 'FastAPI', 'SQLite', 'JavaScript'],
  },
  {
    preview: { title: 'minutes.', summary: 'Turn voice memos, spoken drafts and project logs into searchable notes.' },
    metadata: 'MINUTES. / PERSONAL AUDIO NOTEBOOK',
    title: 'Building a personal audio notebook',
    description: 'A Cardputer and an iPhone share a self-hosted library for voice notes, searchable transcripts and summaries.',
    href: `${base}projects/minutes/`,
    image: `${base}projects/minutes/cardputer.webp`,
    tags: ['ESP32', 'Python', 'React', 'SQLite'],
  },
  {
    preview: { title: 'Kindle Dashboard', summary: 'An old Kindle gets a second life showing the weather and the day ahead.' },
    metadata: 'KINDLE / AMBIENT E-INK DASHBOARD',
    title: 'Kindle Dashboard',
    description: 'An unused Kindle displaying weather, an agenda, ENV readings and server health. Python renders the pages on a home server; a lightweight Kindle script manages the display.',
    href: `${base}projects/kindle-dashboard/`,
    image: `${base}projects/kindle-dashboard/workspace.webp`,
    tags: ['Python', 'Pillow', 'Linux', 'E-ink'],
  },
  {
    preview: { title: 'env.', summary: 'A room sensor, an air purifier and a closer look at the air at home.', position: '4% center' },
    metadata: 'ENV. / ENVIRONMENTAL OBSERVATORY',
    title: env.title,
    description: 'Indoor sensors, an air purifier and regional observations brought together in a private environmental observatory, with live readings, interactive history and honest coverage.',
    href: `${base}projects/env/`,
    image: `${base}projects/env/dashboard-card.webp`,
    tags: ['ESP32', 'Python', 'SQLite'],
  },
  ...posts.filter(p => p.type === 'post' && p.tags.some(t => t.slug === 'project-journal')).map(p => ({
    preview: previews[p.slug],
    metadata: labels[p.slug],
    title: p.title,
    description: summaries[p.slug] || p.excerpt,
    tags: technologies[p.slug] || [],
    href: `${base}${p.slug}/`,
    image: p.image ? `${base}${p.image.replace(/^\//, '')}` : undefined,
  })),
];

