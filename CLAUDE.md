# Shorts Studio — instructions for Claude

This repo makes and publishes Roblox-style story Shorts for Çınar's YouTube channel.
A scheduled run (or Çınar in chat) asks for "a new Short". Follow this file exactly.

## What a Short looks like (format rules — learned from real analytics)

- **Vertical 720x1280, 25–40 seconds.** Longer videos lost viewers halfway (avg view 33s of 67s).
- **First words are "In this town…" or "In this world…"** (alternate). That phrase is the trend hook.
- **The first frame shows the strange/scary thing itself**, big and close, *while* the narrator says the opening line.
  No establishing shots, no fade from black, no slow pan. 40% of viewers swipe in the first second otherwise.
- **Bright and readable on a phone.** At least half the shots in daylight or well lit. Characters large in frame.
- **High-concept premise** beats generic horror: a strange rule of the world ("everyone has a number above their head",
  "you get one superpower at 13", "the town resets every Sunday"). Then: setup → event → twist that flips the setup → ending.
- **First person**: the main character tells the story ("I", "my mom").
- **Fast**: no pauses between lines, a new camera angle every 1–1.5 s (2–3 cuts per line), 1–2 word captions.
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
- (2026-12-21, from Çınar's earlier analytics) 67 s video kept only 33 s average → stay 25–40 s.
- (2026-12-21, from Çınar's earlier analytics) black box with two eyes as monster: 25% stayed → detailed, well-built monsters only.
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
# fix every bad shot: camera inside a wall/house, character out of frame, black/blown-out frame, wrong facing
python3 tools/render_story.py <slug>                  # -> videos/<slug>.mp4 + stories/<slug>/timeline.json (~10 s of render per 1 s of video)
```

Then look at 4–6 stills of the final video (`ffmpeg -ss T -i videos/<slug>.mp4 -frames:v 1 x.png`) before publishing.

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

## Do not
- Do not commit the voice models (tools/models), work/ files, or any music you did not make (tools/music.py makes royalty-free music).
- Do not copy characters/monsters from other games or films (Doors, FNAF, Siren Head, etc.).
