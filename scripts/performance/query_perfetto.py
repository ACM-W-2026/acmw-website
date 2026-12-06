import json
import sys
from perfetto.trace_processor import TraceProcessor

trace_path = sys.argv[1]
tp = TraceProcessor(trace=trace_path)

chrome_rows = list(tp.query("""
SELECT
  a.id,
  a.layer_name,
  a.present_type,
  a.on_time_finish,
  a.gpu_composition,
  a.jank_type,
  a.jank_severity_type,
  a.dur / 1e6 AS dur_ms,
  p.name AS proc_name
FROM actual_frame_timeline_slice a
LEFT JOIN process p USING (upid)
WHERE p.name LIKE '%chrome%' OR a.layer_name LIKE '%chrome%'
ORDER BY a.ts
"""))

all_rows = list(tp.query("""
SELECT
  a.on_time_finish,
  a.jank_type,
  a.jank_severity_type,
  a.present_type,
  a.gpu_composition,
  a.dur / 1e6 AS dur_ms
FROM actual_frame_timeline_slice a
"""))

def summarize(rows):
    if not rows:
        return {"count": 0}
    durs = sorted(float(r.dur_ms or 0) for r in rows)
    n = len(durs)
    jank_counts = {}
    missed = 0
    on_time = 0
    gpu_comp = 0
    for r in rows:
        jt = r.jank_type or "None"
        jank_counts[jt] = jank_counts.get(jt, 0) + 1
        if r.on_time_finish == 0 or (jt != "None" and jt != "Self Present" and "App" in str(jt)) or "Jank" in str(jt) or (jt != "None" and "BufferStuffing" not in jt):
            pass
        if r.on_time_finish == 1:
            on_time += 1
        else:
            missed += 1
        if r.gpu_composition == 1:
            gpu_comp += 1
    def pct(p):
        idx = min(n - 1, max(0, int(p * (n - 1))))
        return round(durs[idx], 2)
    return {
        "count": n,
        "onTimeFinish": on_time,
        "notOnTimeFinish": missed,
        "missedDeadlinePct": round((missed / n) * 100, 2),
        "gpuCompositionCount": gpu_comp,
        "jankTypes": jank_counts,
        "p50DurMs": pct(0.5),
        "p95DurMs": pct(0.95),
        "maxDurMs": round(durs[-1], 2),
    }

out = {
    "chromeFrameTimeline": summarize(chrome_rows),
    "allSurfaceFrameTimeline": summarize(all_rows),
}
print(json.dumps(out))
tp.close()
