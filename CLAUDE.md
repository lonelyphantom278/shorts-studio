# Shorts Studio — instructions for Claude

This repo makes and publishes Roblox-style story Shorts for Çınar's YouTube channel.
A scheduled run (or Çınar in chat) asks for "a new Short". Follow this file exactly.

## What a Short looks like (format rules — learned from real analytics)

- **Vertical 720x1280, 60 fps (Çınar 2026-12-25: a final video is never below 60 fps; compilations too), 45–60 seconds.** 28 s videos felt rushed (Çınar); the popular "In this town" videos run ~75 s. Give the rule time to sink in:
  setup 3–4 lines, the rule being bent 3–4 lines, twist 2–3 lines, ending 1–2 lines (about 14–18 lines).
- **First words are "In this town…" or "In this world…"** (alternate). That phrase is the trend hook.
- **The first frame shows the premise as ONE striking image with the kid in it** (12 candles on a cake + the kid; a kid splashed with paint
  on a grey street; the monster + kid + place if the premise is a monster): medium shot, everything readable on a phone, camera already moving,
  *while* the narrator says the opening line and the rule (rule said within 2–3 s).
  NOT a close-up of a face, a mouth or a prop with nothing else visible. No establishing shots, no fade from black, no slow pan.
- **Bright, colourful, readable on a phone.** Strong colour contrast (saturated toy colours, or a deliberately grey world where the
  important colourful thing pops); no murky grey/dark frames. Characters BIG in frame (head + torso fill much of it), faces change
  expression on almost every beat (`c.face(...)`).
- **High-concept premise** beats generic horror: a strange rule of the world ("everyone has a number above their head",
  "you get one superpower at 13", "the town resets every Sunday"). Then: setup → event → twist that flips the setup → ending.
- **The story is the kid's plan / adventure**, not a monster attack: named people (best friend, grandma, a neighbour, a pet with a name),
  specific funny or relatable details ("that man owes me five dollars", "don't laugh, it was the only plan I had"), a community around them.
  The threat arrives mid-story. Twist/ending is warm, funny or clever (grandma has been pretending for 60 years), not only "it got me".
- **First person**: the main character tells the story ("I", "my mom").
- **Calm story, lively picture** (Çınar approved 2026-12-24, from the popular references): the STORY never rushes (every beat clear,
  45–60 s), but the picture cuts every ~1.5 s: 2–3 simple, mostly static shots per line (`cut(t, D, a, b, c)`), each one showing
  literally what that part of the line says (the clock at "midnight", the name written on the arm, the dog on his foot). Readable
  text on props is great. Mostly medium shots and medium close-ups of the characters; wide shots for place and scale.
- **Audio never stops**: no silence between lines (voice + music continuous).
- **Captions small**: 1–3 words at a time, the spoken word highlighted in yellow (render_story.py does this).
- **Loop ending**: the last line leads back into the first ("…because in this town…" → "In this town…").
- No chat bubbles, no player UI. Characters are classic Roblox/R6 avatars.
- Quoted speech by women/kids uses another voice (`parts` with `v: f / fw / k`).
- A monster is OPTIONAL (Çınar approved 2026-12-24): the rule itself, strange people (lantern men) or a machine can be the threat.
  If there is a monster/creature/robot it must look good: a black box with two eyes did badly (25% stayed). Build it with real
  detail in shots.js `setup()`: readable silhouette, glowing eyes or a face that changes expression, many sharp teeth (ConeGeometry rows),
  emissive bits that bloom. Never reuse the previous video's threat.

## Lessons from analytics (READ BEFORE WRITING A NEW SHORT — these override taste)

The daily retention review (`analytics/README.md`) appends findings here. Every new Short must respect every lesson below;
if a lesson conflicts with an older rule above, the lesson wins. Do not delete lessons; mark one `(retired: reason)` if data later disproves it.

<!-- lessons:start -->
- (2026-12-21, from Çınar's earlier analytics) 40% swiped in the first second when the video opened on an establishing shot → frame 0 shows the threat itself.
- (2026-12-21, from Çınar's earlier analytics) 67 s video kept only 33 s average → stay 25–40 s. (retired 2026-12-23: Çınar found the 28 s videos rushed and too fast; popular format runs ~75 s → 45–60 s)
- (2026-12-23, Çınar's review of noon-freeze vs popular videos) story developed too fast, voice too deep, hands/arms went through objects, opening was
  an unreadable extreme close-up → 45–60 s, one calm shot per line, narrator voice `am_puck` 1.15 + 3.5 semitones = a 12-13 year old boy, chosen by Çınar 2026-12-30 (set in render_story.py),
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
- (2026-12-24, Çınar approved; 2 popular references in analytics/references.md, 2.5M views and 300K likes) the hits open on the premise
  as one striking image with the kid, tell the kid's plan with named people and funny specific details, cut every ~1–1.3 s with simple
  literal shots, keep characters big and expressive, never let the audio go silent, use small 1–3 word captions, and end on a warm or
  funny reveal; the threat comes mid-story and need not be a monster → format rules above updated (calm story, lively picture).
- (2026-12-24, Çınar approved; tips from a creator of this format, analytics/references.md ref3) videos that look like everyone else's stall at
  ~1,000–1,200 views (our exact plateau) → story first with 3 candidates + emotional trigger + rewatch twist, a channel signature (the duck),
  camera that pushes in on hits and pulls out for the town, and ONE good video a day instead of three.
<!-- lessons:end -->


## Camera + caption look: copy ref4 (Çınar 2026-12-27: "KAMERA AÇISI, STILL HERŞEY AYNI OLACAK" — the popular channels' look; analytics/references.md ref4)
This overrides the older "mostly static shots" wording above. (2026-12-28: use lib.fast + lib.angle below; hero is what 'low'/'face' use.) See `stories/ref4-test` for every piece in use.
- **Character shots use `lib.hero(t, D, c, {dist, move, yaw, roll})`**: camera 4–5 studs from the chest, slightly low, wide lens (fov 70),
  head + torso fill the frame. `move`: 'in' (default, fast push-in), 'out' (reveal), 'orbit', 'rise'; `roll: ±.1` on shocks. **No static shots.**
- Every line has 2–3 shots (`lib.cut`), each a different character/angle/move; on every big beat a push-in to a HUGE face (dist ~3.8).
- Wide/place shots use `lib.wideMove(t, D, from, to, target)` (same punchy ease), never a slow drift.
- `lib.bigHead(c, 1.3)` on every character in `setup()` (cartoon proportions); faces change every beat.
- **Show the premise ON the characters** when it fits (`lib.chestText(c, '95%', '#38ff5a')`, a sign, a glowing object) so frame 0 explains the rule.
- Light: `GOLDEN()` (warm sun, blue-to-orange sky) for day scenes; bright and saturated; one dark scene at most.
- Captions are the ref4 style by default (render_story.py `CAPSTYLE=ref4`): 2 lines at 70% height, small white words + one BIG coloured key word.
  In script.json mark 1–2 key words per sentence with `^` (`everyone is ^born with a glowing ^number`); `^r:word` / `^g:word` forces red/green.
  Good words go green, bad words red automatically. The `^` is never spoken.
- Change setting often (a new place every 2–3 lines) and keep characters in many different places, like ref4.

## Pro look: fast cuts, hit-video angles, a real world behind (Çınar 2026-12-28: "no background, graphics bad, no fast cuts, robotic walk-stop-take-give")
- **Cut every ~1 s**: every line uses `lib.fast(t, D, ...shots)` with 3–4 different angles (it splits the line into ~1 s pieces). Never one shot per line.
- **Angles** `lib.angle(t, D, c, kind, o)`: `low` (main: knee-height wide lens looking up), `face` (huge face push-in for every reaction), `wide`
  (body + town behind), `high` (from above), `side` (profile for walks/reaches), `ots` ({from: b} over b's shoulder), `pov` ({at}), `dutch` (shock),
  `hand` ({at}: close on the object/hand). Mix them; the same angle twice in a row is wasted. All of them clear characters out of the lens.
- **One continuous action across lines**: write the scene as `act(g)` of story time `E.now(t)` (see stories/act-demo) so movement never stops and
  restarts at a line boundary; actions overlap (the hand goes out during the last steps, the giver keeps walking into the hand-off, the receiver steps in).
- **A world behind every shot**: outdoor sets get `lib.backdrop(group, {...})` (town of buildings, trees, hills; the street and park have one built in),
  the sky has clouds, depth of field blurs the background (window.DOF = 0 for a shot that must be sharp), a fill light from the camera keeps faces bright.
  Interiors: furnish the walls you see (shelves, pictures, windows with the town outside).

## Faces and surfaces (Çınar 2026-12-28)
- **Classic Roblox faces only** (`tools/make_faces.py` draws them: two black oval eyes, thin mouth lines). The old wide-open "D" mouth smile is gone and
  must never come back: `happy` = classic thin smile, `grin` = wide smile with a thin teeth strip, `talk` = small open mouth for lip flaps. Every
  character's own face is replaced by these. Hair/hats automatically get a hole where the face is (common.js clearFace), so faces are always visible.
- **No flat grey or plain-colour floors and walls.** Use the relief-mapped surfaces `E.surf(name, repeatX, repeatY, tint)` from `tools/make_textures.py`:
  pavers (sidewalks, plazas), brick, cobble (garden paths), planks (wood floors, porches, decks), siding (house walls), shingles (roofs), tiles
  (kitchens, shops, bathrooms). The street already uses them. New sets and story props use them too (scale them so a paver is ~2 studs).

## Why stone-dad still failed (Çınar 2026-12-29: "çok kötü, bir şey eksik") — HARD RULES, they override the rules above
Compared frame by frame with the 2.5M-view ref4:
1. **The rule must be SEEN in every scene, not just said.** ref4 shows a giant glowing "95%" on the chest in frame 0 and a number on someone in almost
   every shot. stone-dad's "turning to stone" was grey trousers that looked like normal trousers. Make the premise a big, glowing, unmistakable visual
   ON the characters (`lib.chestText`, a number/meter above the head, a glow, a crack line that climbs with a hard edge and a stone texture) and let it
   CHANGE on screen at every escalation (95% → 12% → -1,000,000, flash + face push-in + sound).
2. **One rule, one family, one escalating line. 11–13 lines, as long as the story needs, at most 3 named characters.** No side gags (pigeon hotel, tutu dog, whoopee
   cushion, statue). Every line either raises the stakes or is the twist. Stakes are a loved one's life or something that can't be undone.
3. **The twist must be understandable in one sentence AND shown in one image** (ref4: "the luck was taken from your mother" + mom on the floor).
   If the twist needs two lines of explanation ("those weren't my ugly grey pants… mine is just paint"), it is too complicated: pick another.
4. **Faces shout the emotion**: v2 faces (tools/make_faces.py) have brows, white shocked eyes, teeth grins: happy grin laugh talk neutral blank shock
   scared worried sad cry angry smug sus focus love. Change the face on every beat; reaction shots use `lib.angle(...'face')` with shock/scared/cry/laugh.
5. **Mood light per scene**, not one flat bright light: `GOLDEN()` happy, `SUNSET()` dramatic turn, `NIGHT()` fear/the twist. Shadows are allowed.

## Music + research facts (2026-12-29)
- **Music: every Short uses the trend track "dreamcore"** (`"music": "dreamcore"` in script.json; `music_start` picks the second of the track to start
  from, `music_vol` its level). It is NOT our music: the YouTube post text (description) of every video that uses it MUST end with
  `🎵 Music: dreamcore – Crossing Bridges (Forest Kids Collective) | "In this town" dreamcore` (assets/music/CREDITS.md).
- From a study of 12 hits vs 5 flops (fliki.ai, Dec 2026): narration 3.5–4.7 words per second with no pause over 0.8 s (ours was 3.4 → narrator
  speed raised to 1.15), median shot 1.4–2.6 s, the hero readable within 1.5 s, 2+ people in 25–60% of shots, townspeople in the background,
  a lively first-person kid narrator. The biggest hooks are emotional ("the day before you die, your shadow disappears" 7.8M,
  "when someone dies they get one more visit" 16M).

## The first second decides (Çınar 2026-12-30, ref5: a study of 3,098 Shorts from 47 channels — HARD RULES, override everything above)
- **77% of the difference in views = the IDEA + the FIRST SECOND.** Posting time, day of week, length, posting more, breaks: no effect;
  hashtags in the title: +5% (keep them). Same channel, same characters, same animation: 279 views vs 1.5M views — only the idea differed.
- **The 1,000-view wall** (9.3% of all Shorts die at ~1,000 views): a new Short goes to a small group first; if they swipe, it stops there.
  If our Shorts keep dying at ~1K, it is the first second and the idea, not bad luck.
- **Cold open = a question mark in the viewer's head.** Frame 1 must make someone with the SOUND OFF ask "what's going on? why is that strange?"
  before a single word: put the **craziest moment of the story** in the first second (script.json `"cold": {"shot": "<climax shot>", "t": .., "D": ..,
  "len": 1.2–1.5}` → render_story shows that shot under the opening line), explain later. Not a calm setup image, not the place, not a face.
- **Length = as long as the story needs and not one second longer** (35–60 s gave no advantage; padding only loses viewers). Replaces the 45–55 s rule.
- **Keep the format, change the idea**: ours is "a town/world with one strange rule". Never change the format; every video is a NEW idea in it.
- **Hits come in streaks**: after a Short does 3x+ the channel's normal (median of the last 20), make the next 5 exactly like it (same format, same
  kind of idea, new twist). After a row of flops, change the KIND of idea, not the format.
- **Don't judge too early**: 14 of 24 channels got their first 100K Short by Short #7; only 3 needed more than 30. After 20–30 Shorts with no real
  hit on the new channel, change the kind of idea.

## Premise size (Çınar 2026-12-30: "logical and truly intriguing, like: in this world, every year the whole world goes dark")
- The rule changes the WHOLE WORLD, not one household gadget: the sky, the sun, the sea, time, memory, death, the stars ("every year the world goes
  dark for a day", "every lie darkens the sky", "the ocean disappears for one hour a year"). It must sound like a myth people would argue about.
- It must be LOGICAL: the rule has clear limits, the story obeys them, and the twist follows from the rule (on rewatch every clue was there).
- **The twist answers the opening mystery — and it is NOT a family/sentimental reveal** (Çınar 2026-12-30: "no twists from inside the family,
  'so grandpa can say goodnight' is silly; make it creative: a monster or a paradox"). Open on a rule nobody can explain, and the twist REVERSES what
  everyone believed about the world: the thing we feared was protecting us and the safe thing was killing us (Çınar's example: a black zone closes in
  on the town and kills whoever enters — twist: the light zone in the middle is what kills, the black was trying to protect us); a paradox (the knock
  at 3 AM is you from tomorrow); a monster whose real purpose was the opposite of what we thought. Plant 2–3 clues early that make sense on rewatch
  (the plants inside town are dying, the animals run INTO the dark). Family members can be in the story, but they are not the answer.
- Someone the kid loves can still be at risk (that is the emotion), and the first second shows the rule at its strangest
  (a black sky at noon, a dry sea floor full of boats, a whole town holding lanterns).

## Story first (Çınar, 2026-12-24 — the story decides everything, write it before any code)

"Simple animation + great story beats amazing animation + boring story, every time." Before writing any shots.js:
1. Write **3 different complete story candidates** in `stories/<slug>/story.md` (each: the rule in one line, all 14–18 lines, the twist).
   Every candidate must have:
   - a **loved family member at real risk from the start** (grandma, mom, dad, little sister, the old dog) — the emotional trigger that keeps people to the end;
   - **the kid's clever plan** with named people and specific, funny, relatable details (five dollars, the dog called Biscuit, "don't laugh");
   - a **twist that reframes the whole story** and makes people rewatch (grandma was pretending for 60 years), plus the loop back into the first line;
   - a **premise you can show as one striking first image** with the kid in it.
2. **Score each candidate 1–5** on: hook (would I stop scrolling at line 1?), emotion (do I care about the family member?), specificity/humour,
   twist (surprising AND it makes sense on rewatch), first image, and freshness (nothing like rotation.json or a famous video). Write the scores.
3. Pick the best, then do **one rewrite pass**: make the first line stronger, make the twist sharper (darker or warmer), cut any line that does not move
   the story. Only then write script.json from it. Keep story.md in the commit (it shows what was considered).

## Channel signature: the duck (Çınar, 2026-12-24)
Our identity, so the channel doesn't look like everyone else's: a small yellow rubber duck, `lib.duck(scale)`, is hidden in EVERY Short.
- Hide it once, small but findable (a shelf, a windowsill, under a chair, in the crowd), in a mid-story shot.
- Reveal it in the last shot, clearly (in someone's hand, in grandma's hair, on the monster's head, sitting on the bus seat) — people rewatch to find
  where it was. Never mention the duck in the narration. Put it in the story.md plan (where hidden, where revealed).
- On a forward arm (`lib.pose(c,'give')` / `'hold'`): `RA(c).add(duck); duck.position.set(-.5, -1.2, .5); duck.rotation.set(Math.PI/2, 0, 0)` sits it on the palm.
- Our own narrator voice and music are the other half of the signature: never switch to the stock TTS voice or music the other channels use.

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
python3 tools/render_story.py <slug>                  # -> videos/<slug>.mp4 + stories/<slug>/timeline.json (high quality by default: 1.5x supersampling + ambient occlusion, ~60 s of render per 1 s of video at 60 fps; QUALITY=lo for quick tests)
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
**Use the shared library `E.lib` (engine/lib.js) instead of building from bare boxes** — see `stories/lib-demo` for every piece in use:
- Detailed sets (call once in setup, each at its own origin x ≥ 3000, 400 apart): `lib.kitchen(x,z)`, `lib.classroom(x,z,'board text')` (`S.board(text)`
  changes it), `lib.park(x,z)`, `lib.shop(x,z,'NAME')`; in a shot: `S.show(); S.light()` (after `DAY()`), characters at `S.spots.*`
  (seats are `[x,y,z,yaw]` → `place(c,x,z,yaw,y); sit(c)`). `lib.furnishBedroom()` fills the engine bedroom, `lib.decorateStreet()` adds fences,
  flowering bushes, yard trees and parked cars to the street.
- Props: `lib.car(color)`, `lib.sign(text, opts)`, `lib.tree/bush/fence/plant(group, …)`, `lib.txt(text)` (canvas texture for readable text on props).
- Poses (on top of `show()`): `lib.pose(c, name, t, k)` with wave, point, pointUp, armsUp, cheer, crossed, hipHands, headHands, facepalm, shrug, think,
  scared, cry, hold, give, talk, jump, sitFloor, kneel, run, sneak, lookBack. Change `c.face(...)` with the pose.
- **Movement must be real** (Çınar 2026-12-25: "they jump in place, it is not real movement, it looks very bad"): never call `walk()/run()`
  on a character whose position does not change. Use `lib.walkTo(c, [x0,z0], [x1,z1], u, {gait:'walk'|'run'|'sneak'})` (u = 0..1, e.g.
  `clamp01(t/D)`): it travels, eases in/out, faces where it goes and the legs follow the distance (no sliding); let the camera follow or
  frame the whole path. Jumps: `lib.hop(c, u)` (crouch → air → land), never a continuous bounce. Characters standing still use `idle()`.
- **Emotions must be alive** (Çınar 2026-12-25: "emotions are not lively"): on every emotional beat call `lib.react(c, t, at, face)` (face
  switches at `at` seconds with a body jolt) and usually `lib.emote(c, kind, t - at)` ('!', '?', 'heart', 'anger', 'sweat', 'sparkle', 'note',
  'zzz', 'tears'); whoever is speaking a quoted line uses `lib.speak(c, t, mood)` (mouth flaps). Pair every face with a pose that shows the
  same feeling (scared, cry, facepalm, headHands, cheer, shrug, think, crossed…). No character stands blank while something big happens.
- **Recorded motion clips are RETIRED (Çınar 2026-12-28: they don't fit one-block R6 limbs and looked bad in hundred-tree). Never call
  `lib.anim` or `lib.walkClip`.** Animate by hand with the whole-body helpers instead (see `stories/act-demo` for every one in use):
  - `lib.go(c, [x0,z0], [x1,z1], u, {run})`: walk/run that eases in and out, arms swing against the legs, torso twists, body bobs, leans into the start.
  - `lib.life(c, t, k)`: on EVERY character not doing something else (breathing, weight shift foot to foot, head looks around). Never a frozen idle.
  - `lib.pickUp(c, item, u, {from, side, face})`: walk up, look at it, lean + step in (deeper if it's low), the hand really goes to the item,
    grab, straighten up with a small overshoot, item on the palm. `lib.carry(c, item, side)` while walking with it after.
  - `lib.handOver(a, b, item, u)`: giver steps in and holds it out, receiver reaches, takes it at u=.5, pulls it in (surprised lean back).
  - `lib.gesture(c, t, e)` + `lib.speak(c, t, mood)` for anyone talking (beat gestures, torso turns, head nods).
  - `lib.pointAt(c, worldPoint, t)`, `lib.flinch(c, t, at, worldPoint)` (scared jump back), `lib.lookAt(c, P, k)`, `lib.aimArm(c, 'L'|'R', P, k)`,
    `lib.lean(c, fwd, side)` + `lib.plantFeet(c)` (feet stay on the ground) to build new actions the same way.
  Pick the hand that faces the camera (`side`) so the reach is visible, and frame the WHOLE action (body + hand + item) in a medium shot.
- **No arm inside a body**: `lib.unclip` runs on every visible character before each frame and swings arms out of heads/torsos and apart.
  It also pulls arms back out of OTHER nearby characters (2026-12-27), but still keep a small gap between people.
- Shots: `lib.cut(t, D, f0, f1, f2)` / `lib.cutAt(t, D, [.4, .7], …)` for 2–3 shots per line (each fi gets local t, D), `lib.glide(t, D, from, to, target, fov)`,
  `lib.shotOn(t, D, c, {dist, yaw, side})` for a quick medium shot of a character (dist 7 = medium close, 11 = medium, 16 = full body).
Add a new set to engine/lib.js (not only to one story) when it could serve other stories too.
Add story-only sets inside your story's `setup()` (e.g. at x=1000 so they never overlap the street). Never place two floors at the same height
(z-fighting flicker); interiors must call `INSIDE()` or `interiorLight()` which hide the street.

## Publishing (Metricool connector, brand blogId 9119509, YouTube channel connected)

(2026-12-29: Çınar moved to a NEW channel only for these stories (Metricool youtubeData UCDFd3bL-jyD0GRKFJhNCjUA); the old edit channel is retired.
The first post there was a re-upload of noon-freeze. Old slugs already used on the new channel: noon-freeze.)

0. **Final review before publishing** (Çınar, 2026-12-24: videos now go out PUBLIC with no human check, so this is the only check):
   watch the WHOLE final mp4 once more from the start: a contact sheet at 4 fps (`fps=4,scale=144:256,tile=12x10`, several sheets if needed)
   Read in full, plus the first 3 s at full size; listen-check with `silencedetect=noise=-35dB:d=0.4` (no gaps) and check that the
   narration matches the script (no cut-off words). Fix and re-render anything wrong: clipping, unreadable frame, black/blown-out frame,
   wrong caption, frozen shot, a frame that is not the story. Only a video that passes this goes up.
1. `git add stories/<slug> videos/<slug>.mp4 rotation.json && git commit -m "Short: <slug>" && git -c push.negotiate=true push origin HEAD`
2. Public URL: `https://raw.githubusercontent.com/lonelyphantom278/shorts-studio/main/videos/<slug>.mp4` (check it returns 200).
3. `createScheduledPost` with providers youtube, `youtubeData.type = "short"`, **`privacy = "public"`** (Çınar, 2026-12-24: publish public directly),
   `madeForKids: false`, category FILM_ANIMATION, title = the opening hook line + an emoji + `#roblox #shorts`, date = now + 5 minutes,
   timezone Europe/Istanbul. Voice is our own engine, so no ElevenLabs credit is needed. Set `isAiGeneratedContent: false`
   (stylized 3D animation, not realistic synthetic media).
4. Tell Çınar (PushNotification if available, and in the final message): the title, the story in 2 sentences, and that it is
   scheduled as **public** (with the time). If the final review found something you could not fix, publish it **private** instead and say why.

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
`youtubeData.type = "video"`, **privacy "public"** (after the same full final review), madeForKids false, FILM_ANIMATION, `isAiGeneratedContent: false`, title and description
(chapters) from compilations.json, `videoThumbnailUrl` = raw URL of the jpg (if Metricool rejects the thumbnail, retry without it and tell Çınar
to set the thumbnail by hand), date now + 5 min, Europe/Istanbul. Tell Çınar it is scheduled as public, with the title.

## Do not
- Do not commit the voice models (tools/models), work/ files, or any music you did not make (tools/music.py makes royalty-free music) — the one exception is assets/music/dreamcore.m4a, which Çınar asked for (always credited).
- Do not copy characters/monsters from other games or films (Doors, FNAF, Siren Head, etc.).
