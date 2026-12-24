# Shorts Studio — instructions for Claude

This repo makes and publishes Roblox-style story Shorts for Çınar's YouTube channel.
A scheduled run (or Çınar in chat) asks for "a new Short". Follow this file exactly.

## What a Short looks like (format rules — learned from real analytics)

- **Vertical 720x1280, 45–60 seconds.** 28 s videos felt rushed (Çınar); the popular "In this town" videos run ~75 s. Give the rule time to sink in:
  setup 3–4 lines, the rule being bent 3–4 lines, twist 2–3 lines, ending 1–2 lines (about 14–18 lines).
- **First words are "In this town…" or "In this world…"** (alternate). That phrase is the trend hook.
- **The first frame shows the strange/scary thing itself, in its setting**: a medium/wide shot where the threat, the place and the main character
  are all readable (camera already gliding toward them), *while* the narrator says the opening line and the rule (rule said within 3 s).
  NOT an extreme close-up of a face with nothing else visible. Close-ups only later, for shock moments.
  No establishing shots, no fade from black, no slow pan. 40% of viewers swipe in the first second otherwise.
- **Bright and readable on a phone.** At least half the shots in daylight or well lit. Characters large in frame.
- **High-concept premise** beats generic horror: a strange rule of the world ("everyone has a number above their head",
  "you get one superpower at 13", "the town resets every Sunday"). Then: setup → event → twist that flips the setup → ending.
- **First person**: the main character tells the story ("I", "my mom").
- **Calm camera, steady talk**: the narrator keeps talking (a short breath between lines, no dead air), but shots last 2.5–5 s:
  usually ONE shot per line with a slow glide/push, at most 2 cuts in a long line. ~80% wide or medium shots so characters and
  props read on a phone; 1–2 word captions.
- **Loop ending**: the last line leads back into the first ("…because in this town…" → "In this town…").
- No chat bubbles, no player UI. Characters are classic Roblox/R6 avatars.
- Quoted speech by women/kids uses another voice (`parts` with `v: f / fw / k`).
- The monster/threat must look good. A black box with two eyes did badly (25% stayed). Build monsters with real
  detail in shots.js `setup()`: long limbs, claws, hunched pose, many sharp teeth (ConeGeometry rows), glowing eyes,
  emissive bits that bloom. Never reuse the previous video's monster.

## Lessons from analytics (READ BEFORE WRITING A NEW SHORT — these override taste)

The daily retention review (`analytics/README.md`) appends findings here. Every new Short must respect every lesson below;
if a lesson conflicts with an older rule above, the lesson wins. Do not delete lessons; mark one `(retired: reason)` if data later disproves it.

<!-- lessons:start -->
- (2026-12-21, from Çınar's earlier analytics) 40% swiped in the first second when the video opened on an establishing shot → frame 0 shows the threat itself.
- (2026-12-21, from Çınar's earlier analytics) 67 s video kept only 33 s average → stay 25–40 s. (retired 2026-12-23: Çınar found the 28 s videos rushed and too fast; popular format runs ~75 s → 45–60 s)
- (2026-12-23, Çınar's review of noon-freeze vs popular videos) story developed too fast, voice too deep, hands/arms went through objects, opening was
  an unreadable extreme close-up → 45–60 s, one calm shot per line, narrator voice `am_puck` 1.0 + 2.5 semitones (set in render_story.py),
  medium/wide opening that shows threat + place + hero, and check for limbs/props clipping into anything (see Pipeline).
- (2026-12-21, from Çınar's earlier analytics) black box with two eyes as monster: 25% stayed → detailed, well-built monsters only.
- (2026-12-24, Studio "stayed to watch", 5 of our Shorts, analytics/studio/) the first frame decides the swipe: wide/medium openings with monster +
  place + kid in one frame kept the most viewers (sun-eye 54.6%, pet-tree 51.4%); openings on a monster-face close-up kept the fewest
  (bell-tower 36.2% = face + clock only, noon-freeze 45.8%, snow-builder 46.0%) → frame 0 is ALWAYS a wide/medium shot where the kid, the place
  and the whole monster are readable at once. Never open on a face, a mouth or a prop close-up.
- (2026-12-24, Studio, 8 Shorts) longer Shorts are watched longer: 51–99 s videos averaged 29–51 s watched (stillwater 0:51 of 1:39,
  ice-cream-truck 0:37 of 1:07, pet-tree 0:29 of 0:51) vs 21–24 s for the 28–31 s ones; the two longest also had the best stayed-to-watch
  (58–63%) → keep every Short 45–60 s, never under 45 s.
- (2026-12-24, observation, 1 video, not a rule yet) noon-freeze (twist: the narrator IS the monster) was rewatched: avg 0:49 on a 0:29 video (169%)
  and the most likes (22) → prefer a twist that makes the viewer want to watch again from the start, tied to the loop ending. Promote to a rule
  if a second video shows >120% average viewed.
- (2026-12-24) every video stalled at 1.2–1.9K views after day one and only 1 share in 8 videos → the next push must come from a higher
  stayed-to-watch rate; the first frame and first line matter more than anything later in the video.
<!-- lessons:end -->

## Variety (avoid "mass-produced" look)

Read `rotation.json` first. Every new Short must differ from the last two in: main character, setting,
time of day, threat/premise, opening phrase, ending type, mood. Append the new entry to `rotation.json` when done.

## Pipeline

```bash
bash tools/setup.sh                                   # every fresh session
mkdir stories/<slug>                                  # slug: lowercase-with-dashes
# write stories/<slug>/script.json and stories/<slug>/shots.js (see stories/tall-man for a full example)
python3 tools/render_story.py <slug> --stills         # ALWAYS check work/<slug>/stills_sheet.jpg with Read
# fix every bad shot: camera inside a wall/house, character out of frame, black/blown-out frame, wrong facing,
# ANY arm/hand/claw/prop going through a wall, hedge, ground, mailbox, another character or the camera; props shown at the wrong size
python3 tools/render_story.py <slug>                  # -> videos/<slug>.mp4 + stories/<slug>/timeline.json (~10 s of render per 1 s of video)
```

Then check the WHOLE final video as a contact sheet (`ffmpeg -i videos/<slug>.mp4 -vf "fps=2,scale=144:256,tile=12x8" -frames:v 1 sheet.jpg`, Read it)
and fix any clipping or unreadable frame before publishing; single stills miss the moments between samples.

### shots.js contract

```js
export const cast = { role: 'avatarFolderName', ... };   // avatars: ls assets/avatars (33 Roblox R6 characters)
export async function setup(E) { /* optional: build props/monsters, recolor avatars */ }
export function shots(E) { const { show, place, cam, ... , C } = E; return { shotName(t, D) { ... }, ... }; }
```
`draw()` calls `hideAll()` before every shot, so each shot sets up its own scene from scratch: call `DAY()/NIGHT()/FOG()/INSIDE()`,
`show(C.x, ...)`, `place(c, x, z, yaw, y)`, poses (`walk/run/idle/sit/bedPose`, joints `LA/RA/LL/RL/HD`, faces `c.face('shock')`),
and `cam(pos, target)`. Faces: angry blank cry grin happy neutral sad shock smug sus talk worried, or 'own'.
Sets in engine/common.js: street (road along x, z=0; 16 houses, `houseX(i)`, north houses z=-27 door at z≈-21; south z=+27),
bedroom (`room`, at z=400, beds, window, curtains), hallway with front door (`hall`, z=600, door at z=585), lamps (`lampsOn(x)`).
Add new sets inside your story's `setup()` (e.g. at x=1000 so they never overlap the street). Never place two floors at the same height
(z-fighting flicker); interiors must call `INSIDE()` or `interiorLight()` which hide the street.

## Publishing (Metricool connector, brand blogId 9119509, YouTube channel connected)

1. `git add stories/<slug> videos/<slug>.mp4 rotation.json && git commit -m "Short: <slug>" && git -c push.negotiate=true push origin HEAD`
2. Public URL: `https://raw.githubusercontent.com/lonelyphantom278/shorts-studio/main/videos/<slug>.mp4` (check it returns 200).
3. `createScheduledPost` with providers youtube, `youtubeData.type = "short"`, **`privacy = "private"`** (Çınar approves and makes it public),
   `madeForKids: false`, category FILM_ANIMATION, title = the opening hook line + an emoji + `#roblox #shorts`, date = now + 5 minutes,
   timezone Europe/Istanbul. Voice is our own engine, so no ElevenLabs credit is needed. Set `isAiGeneratedContent: false`
   (stylized 3D animation, not realistic synthetic media).
4. Tell Çınar (PushNotification if available, and in the final message): the title, the story in 2 sentences, and that it is
   waiting as **private** in YouTube Studio for him to make public. Never publish as public unless he says so in that session.

## Compilation every 10 Shorts (Çınar, 2026-12-24)

Every time 10 new Shorts exist that are not in a compilation yet, ALSO make one long compilation video of those 10 stories
(after publishing that run's Short, in the same run). `compilations.json` records which slugs were already used.

```bash
python3 tools/compile.py                 # prints "not yet: k/10" and exits if fewer than 10 new Shorts have an mp4 in videos/
python3 tools/compile.py --thumb a,b     # optional: the two Shorts whose monsters go on the thumbnail (default: the 2 with the best stayed-to-watch in analytics/log.csv, else the first two)
```
It writes `videos/compilation-<n>.mp4` (1280x720 landscape, each Short centred on a blurred copy of itself, a "STORY k/10" tag, under 95 MB so
GitHub takes it), `videos/compilation-<n>.jpg` (1280x720 thumbnail: two monsters + big title) and `compilations.json` (title, description with
chapter timestamps). Check a contact sheet of the mp4 and Read the thumbnail before publishing.
Publish like a Short but as a normal video: commit + push, check both raw URLs return 200, then `createScheduledPost` with youtube,
`youtubeData.type = "video"`, **privacy "private"**, madeForKids false, FILM_ANIMATION, `isAiGeneratedContent: false`, title and description
(chapters) from compilations.json, `videoThumbnailUrl` = raw URL of the jpg (if Metricool rejects the thumbnail, retry without it and tell Çınar
to set the thumbnail by hand), date now + 5 min, Europe/Istanbul. Tell Çınar it is waiting as private, with the title.

## Do not
- Do not commit the voice models (tools/models), work/ files, or any music you did not make (tools/music.py makes royalty-free music).
- Do not copy characters/monsters from other games or films (Doors, FNAF, Siren Head, etc.).
