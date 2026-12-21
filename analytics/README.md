# Retention review (runs as its own scheduled task, before the Short runs)

Goal: find exactly where viewers leave each Short and stop the next Shorts from repeating it.

## Data
- Metricool (brand blogId 9119509), `getAnalyticsDataByMetrics` with the "all videos" metrics:
  YTVV02 published, YTVV17 title, YTVV05 url, YTVV06 views, YTVV08 avg view duration (s), YTVV09 likes, YTVV11 comments, YTVV12 shares.
  Range: last 60 days. Only public videos have data; private ones (waiting for Çınar) return nothing — that is normal.
- Metricool has NO retention curve and NO "viewed vs swiped away". If Çınar puts YouTube Studio screenshots
  (retention graph / "Viewed vs. swiped away") in `analytics/studio/` (any image name containing the slug), read them with Read:
  they are the only exact swipe points. Prefer them over the estimate below.
- Match a video to its story by title (= the hook line in `stories/*/script.json` "title" / first line) or by the YouTube id
  in Metricool's scheduled posts. Length and line timings: `stories/<slug>/timeline.json` (or ffprobe `videos/<slug>.mp4`).

## Method
1. For each video with ≥ 30 views: avg % viewed = avg duration / length. Find the timeline line playing at the avg duration
   (where the typical viewer was when they left) and, from screenshots if present, the steepest drops and the first-second swipe rate.
2. Watch those moments yourself: `ffmpeg -ss T -i videos/<slug>.mp4 -frames:v 1` at the drop and 1 s before it; Read the frames and the
   script line. Name the concrete cause (dead pause, unclear frame, dark shot, slow line, reveal too late, confusing rule, weak monster...).
3. Compare videos: what the best ones share and the worst ones lack (hook phrase, first frame, premise, monster, length, mood).
4. Only write a lesson backed by at least 2 videos, or by one screenshot with a clear drop. Never invent numbers.
5. Append lessons to the `<!-- lessons:start -->` block in CLAUDE.md, one line each: date, evidence (slugs + numbers), rule.
   Append the raw numbers to `analytics/log.csv` (date,slug,views,avg_s,length_s,pct,likes,comments,shares,drop_line).
6. Commit + push ("Retention review <date>").
