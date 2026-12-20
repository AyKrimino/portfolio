import fs from "node:fs";

const read = (p) => fs.readFileSync(p, "utf8");
const registry = JSON.parse(read("src/lib/immersive-interactables.json"));

// Content entity ids from data files.
const projectsSrc = read("src/data/projects.ts");
const projectSlugs = [...projectsSrc.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);

const expSrc = read("src/data/experience.ts");
const expIds = [...expSrc.matchAll(/id:\s*"([^"]+)"/g)].map((m) => m[1]);

const eduSrc = read("src/data/education.ts");
const eduIds = [...eduSrc.matchAll(/id:\s*"([^"]+)"/g)].map((m) => m[1]);

const skillsSrc = read("src/data/skills.ts");
const skillItemIds = [...skillsSrc.matchAll(/id:\s*"([^"]+)",\s*name:/g)].map((m) => m[1]);

const errors = [];

// Rule 1: every content entity has at least one interactable.
const byTypeEntity = (type, entityId) =>
  registry.find((e) => e.entityType === type && e.entityId === entityId);

// stations: 8 (home + 7)
const stationEntityIds = ["home","about","experience","education","projects","skills","resume","contact"];
for (const eid of stationEntityIds) {
  if (!byTypeEntity("station", eid)) errors.push(`Missing interactable for station entity: ${eid}`);
}
for (const slug of projectSlugs) {
  if (!byTypeEntity("project", slug)) errors.push(`Missing interactable for project: ${slug}`);
}
for (const id of expIds) {
  if (!byTypeEntity("role", id)) errors.push(`Missing interactable for role: ${id}`);
}
for (const id of eduIds) {
  if (!byTypeEntity("education", id)) errors.push(`Missing interactable for education: ${id}`);
}
for (const id of skillItemIds) {
  if (!byTypeEntity("skill", id)) errors.push(`Missing interactable for skill: ${id}`);
}
if (!byTypeEntity("resume", "resume")) errors.push("Missing interactable for resume");
for (const c of ["email","github","linkedin"]) {
  if (!byTypeEntity("contact", c)) errors.push(`Missing interactable for contact: ${c}`);
}

// Rule 2: non-null entityId => non-null descriptionSource.
for (const e of registry) {
  if (e.entityId !== null && e.descriptionSource === null) {
    errors.push(`Interactable ${e.id} has entityId but no descriptionSource`);
  }
}

// Rule 3: decoration/secret may be null (no check).

if (errors.length) {
  console.error("Interaction coverage check FAILED:");
  for (const err of errors) console.error("  - " + err);
  process.exit(1);
} else {
  console.log(`Interaction coverage check passed (${registry.length} interactables, ${projectSlugs.length} projects, ${skillItemIds.length} skills).`);
}
