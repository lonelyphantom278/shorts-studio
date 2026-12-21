# Shorts Studio

Roblox-style story Shorts, rendered in the browser with three.js and real R6 avatar meshes, narrated with Kokoro TTS,
published to YouTube through Metricool. See `CLAUDE.md` for the full workflow.

- `engine/` shared 3D engine (avatars, street, bedroom, hallway, lights, helpers)
- `stories/<slug>/` one folder per Short: `script.json` (lines + voices) and `shots.js` (camera and animation per line)
- `tools/render_story.py` renders a story to `videos/<slug>.mp4`; `tools/music.py` synthesizes royalty-free music
- `assets/` avatars and textures from town-story-engine (MIT, see assets/ENGINE_LICENSE_MIT.txt), CC0/royalty-free SFX (assets/sfx/LICENSES.md)
