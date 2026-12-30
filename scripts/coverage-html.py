#!/usr/bin/env python3

from html import escape
from pathlib import Path

coverage_file = Path("coverage/lcov.info")
output_dir = Path("coverage/html")
output_dir.mkdir(parents=True, exist_ok=True)

records = coverage_file.read_text().split("end_of_record")
report = [
    """<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>its-requests coverage</title>
<style>
body { color: #17212b; font: 14px system-ui; margin: 2rem; background: #f4f6f8; }
h1 { font-size: 1.5rem; }
h2 { font-size: 1.1rem; margin: 2rem 0 .4rem; }
table { background: white; border-collapse: collapse; font: 13px ui-monospace, monospace; }
td { padding: 2px 8px; white-space: pre; }
td:first-child { color: #667085; text-align: right; }
.hit { background: #e5f7ea; }
.miss { background: #ffe5e5; }
.neutral { background: #f3f4f6; }
</style>
<h1>its-requests line coverage</h1>"""
]

for record in records:
    lines = record.splitlines()
    source_name = next(
        (line[3:] for line in lines if line.startswith("SF:")),
        None,
    )
    if source_name is None:
        continue

    source = Path(source_name)
    hits = {
        int(line_number): int(count)
        for line_number, count in (
            line[3:].split(",") for line in lines if line.startswith("DA:")
        )
    }
    covered = sum(count > 0 for count in hits.values())
    total = len(hits)
    percentage = covered / total * 100 if total else 100

    report.append(
        f"<h2>{escape(source_name)} — {percentage:.1f}% "
        f"({covered}/{total} lines)</h2><table>"
    )
    for line_number, source_line in enumerate(source.read_text().splitlines(), 1):
        count = hits.get(line_number)
        kind = "hit" if count else "miss" if count == 0 else "neutral"
        display_count = "" if count is None else str(count)
        report.append(
            f'<tr class="{kind}"><td>{line_number}</td>'
            f"<td>{display_count}</td><td>{escape(source_line)}</td></tr>"
        )
    report.append("</table>")

(output_dir / "index.html").write_text("\n".join(report))
