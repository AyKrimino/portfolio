# Interaction Map

Single source of truth for every touchable object and zone in the immersive
world (`/immersive`). This file is the spec; the runtime registry lives in
`src/lib/immersive-interactables.ts` (to be created in slice M).

Branch: `feat/immersive-v3`. Never touch `main`.

## Registry entry shape

Each entry has these fields:

- `id`: stable string (e.g. `project-posify`, `station-about`, `skill-go`).
- `entityType`: `station | project | role | education | skill | resume | contact | decoration | secret`.
- `entityId`: the id in `src/data/*` (or null for decoration/secret).
- `descriptionSource`: a key pointing to the data or copy that feeds the panel
  (e.g. `projects[0]`, `EXPERIENCE[0]`, `ABOUT_PARAGRAPHS`). Null for
  decoration.
- `tapBehavior`: `open-panel | focus-camera | filter-skill | open-link |
  react-only | react-and-bubble | discover-secret`.
- `cameraFocus`: optional focus shot (position + target) for camera tween.
- `animation`: reaction animation name (`squash`, `wobble`, `pulse`, `spin`,
  `pop`).
- `feedback`: list of feedback types (`particle-burst`, `ripple`, `highlight`,
  `speech-bubble`, `sparkle`).
- `hitProxy`: `{ shape, size }` for the invisible hit target (min 44 px
  effective on screen).
- `keyboardOrder`: index in the DOM mirror list.
- `station`: which station this interactable belongs to (0-7).

## Content entities and their touchable objects

### Stations (8 entities, 8 zones)

| id | entityType | entityId | descriptionSource | tapBehavior | station |
|----|-----------|----------|-------------------|-------------|---------|
| `station-home` | station | home | ImmersiveOutline hero section | open-panel | 0 |
| `station-about` | station | about | ABOUT_PARAGRAPHS | open-panel | 1 |
| `station-experience` | station | experience | EXPERIENCE | open-panel | 2 |
| `station-education` | station | education | EDUCATION | open-panel | 3 |
| `station-projects` | station | projects | projects | open-panel | 4 |
| `station-skills` | station | skills | SKILLS | open-panel | 5 |
| `station-resume` | station | resume | resume.pdf link | open-panel | 6 |
| `station-contact` | station | contact | LINK_ITEMS | open-panel | 7 |

Each station also has a zone: `zone-station-<n>` with `entityType: station`,
`tapBehavior: open-panel`, `hitProxy: { shape: box, size: large }` covering
the station's floor and background.

### Projects (7 entities, 7 dioramas)

| id | entityType | entityId | descriptionSource | tapBehavior | station |
|----|-----------|----------|-------------------|-------------|---------|
| `project-posify` | project | posify | projects[0] | focus-camera + open-panel | 4 |
| `project-sysact` | project | sysact | projects[1] | focus-camera + open-panel | 4 |
| `project-ayat-al-haqq` | project | ayat-al-haqq | projects[2] | focus-camera + open-panel | 4 |
| `project-classroom-lms` | project | classroom-lms | projects[3] | focus-camera + open-panel | 4 |
| `project-resume-generator` | project | resume-generator | projects[4] | focus-camera + open-panel | 4 |
| `project-classic-php-store` | project | classic-php-store | projects[5] | focus-camera + open-panel | 4 |
| `project-donation-system` | project | donation-system | projects[6] | focus-camera + open-panel | 4 |

### Experience roles (2 entities, 2 racks)

| id | entityType | entityId | descriptionSource | tapBehavior | station |
|----|-----------|----------|-------------------|-------------|---------|
| `role-asteroidea-freelance` | role | asteroidea-freelance | EXPERIENCE[0] | open-panel (role expanded) | 2 |
| `role-asteroidea-internship` | role | asteroidea-internship | EXPERIENCE[1] | open-panel (role expanded) | 2 |

### Education (2 entities, 1 desk + books)

| id | entityType | entityId | descriptionSource | tapBehavior | station |
|----|-----------|----------|-------------------|-------------|---------|
| `education-masters` | education | isi-masters-ssii | EDUCATION[0] | open-panel | 3 |
| `education-bachelors` | education | isi-bachelors | EDUCATION[1] | open-panel | 3 |

### Skills (35 entities, 35 nodes)

Each skill item in `SKILLS` gets an entry:

| id pattern | entityType | entityId | descriptionSource | tapBehavior | station |
|-----------|-----------|----------|-------------------|-------------|---------|
| `skill-<item.id>` | skill | item.id | SKILLS category + item | filter-skill + highlight | 5 |

Examples: `skill-go`, `skill-python`, `skill-react`, `skill-postgres`, etc.
(35 total: 9 languages + 8 frameworks + 6 databases + 12 tools = 35.)

### Resume (1 entity, 1 lectern)

| id | entityType | entityId | descriptionSource | tapBehavior | station |
|----|-----------|----------|-------------------|-------------|---------|
| `resume-main` | resume | resume | resume.pdf | open-panel | 6 |

### Contact (3 entities, 3 beacons)

| id | entityType | entityId | descriptionSource | tapBehavior | station |
|----|-----------|----------|-------------------|-------------|---------|
| `contact-email` | contact | email | LINK_ITEMS (email) | open-link + open-panel | 7 |
| `contact-github` | contact | github | LINK_ITEMS (github) | open-link + open-panel | 7 |
| `contact-linkedin` | contact | linkedin | LINK_ITEMS (linkedin) | open-link + open-panel | 7 |

### Characters (decoration, no content entity)

| id | entityType | entityId | descriptionSource | tapBehavior | station |
|----|-----------|----------|-------------------|-------------|---------|
| `char-gopher-home` | decoration | null | null | react-and-bubble | 0 |
| `char-gopher-about` | decoration | null | null | react-and-bubble | 1 |
| `char-tux-experience` | decoration | null | null | react-and-bubble | 2 |
| `char-duck-skills` | decoration | null | null | react-and-bubble | 5 |
| `char-robot-skills` | decoration | null | null | react-and-bubble | 5 |
| `char-beetle-skills` | decoration | null | null | react-and-bubble | 5 |
| (more per station) | decoration | null | null | react-and-bubble | varies |

### Secrets (decoration, no content entity)

| id | entityType | entityId | descriptionSource | tapBehavior | station |
|----|-----------|----------|-------------------|-------------|---------|
| `secret-gopher-hidden-1` | secret | null | null | discover-secret | varies |
| `secret-golden-gopher` | secret | null | null | discover-secret | varies |

### Decorative props (decoration, no content entity)

All decorative props (trees, rocks, crates, etc.) have `entityType: decoration`,
`entityId: null`, `descriptionSource: null`, `tapBehavior: react-only`.
They react with wobble/particle pop but show no description.

## Priority order for raycasting

When a tap hits multiple objects, the priority order is:

1. Content objects (projects, roles, education, skills, resume, contact).
2. Station zones (floor + background).
3. Characters (decoration with speech bubble).
4. Decorative props (react-only).
5. Empty space (ripple only).

## DOM mirror list

Every interactable has a corresponding entry in a visually hidden DOM list
(or a compact "Interactive objects" panel) with:
- A button with the interactable's label.
- Enter/Space activates with the same result as a tap.
- Focus moves to the button on Tab.
- The 3D object gets a highlight ring when its button is focused.

## Keyboard order (station order)

1. Station 0 (Home): arch, gopher, zone.
2. Station 1 (About): workbench, gopher, zone.
3. Station 2 (Experience): rack 1, rack 2, Tux, zone.
4. Station 3 (Education): desk, books, zone.
5. Station 4 (Projects): dioramas 0-6, zone.
6. Station 5 (Skills): skill nodes 0-34, duck, robot, beetle, zone.
7. Station 6 (Resume): lectern, zone.
8. Station 7 (Contact): email, github, linkedin beacons, zone.

## Coverage check rules

1. Every content entity in `src/data/*` (projects, experience, education,
   skills, resume, contact, home, about) must have at least one interactable
   entry with a matching `entityType` and `entityId`.
2. Every interactable entry with a non-null `entityId` must have a non-null
   `descriptionSource`.
3. Decoration and secret entries may have null `entityId` and `descriptionSource`.
4. The script reads the registry and the data files, and fails the build if
   any rule is violated.

## New microcopy (to be listed in DECISIONS.md)

- Coachmark: "Tap objects to explore"
- "Show interactive objects" (button label)
- "Interactive objects" (panel heading)
- Speech bubble lines (~30, light dev humor, no claims about the user)
- Discovery messages (e.g. "You found a hidden gopher!")
- "Explore mode" / "Tour mode" (mode labels if needed)
- Tool labels: "Draw", "Fling" (if toys are implemented)
