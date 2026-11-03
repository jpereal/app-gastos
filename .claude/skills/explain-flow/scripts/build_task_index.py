#!/usr/bin/env python3
"""Genera docs/task-commit-index.md a partir del historial git.
 
Convención esperada: los commits de task empiezan con su identificador,
por ejemplo "T001: añade login" o "T001: fix token caducado".
Se admiten varias tasks en un mismo commit: "T003, T004: refactor común".
"""
import re
import subprocess
import sys
from collections import defaultdict
from pathlib import Path
 
# El identificador debe estar al inicio del asunto: "T001:" o "T001, T002:".
PREFIX_RE = re.compile(r"^(T\d+(?:\s*[,+&/]\s*T\d+)*)\s*:\s*(.*)$", re.IGNORECASE)
TASK_ID_RE = re.compile(r"T0*(\d+)", re.IGNORECASE)
 
# Los reverts generados por git tienen la forma: Revert "T001: añade login"
REVERT_RE = re.compile(r'^Revert\s+"(T\d+(?:\s*[,+&/]\s*T\d+)*)\s*:', re.IGNORECASE)
 
FIX_RE = re.compile(
    r"\b(fix|fixup|hotfix|corrige|corregir|correcci[oó]n)\b", re.IGNORECASE
)
 
 
def repo_root() -> Path:
    out = subprocess.check_output(["git", "rev-parse", "--show-toplevel"], text=True)
    return Path(out.strip())
 
 
def git_log(root: Path):
    out = subprocess.check_output(
        [
            "git", "log", "--no-merges", "--reverse",
            "--pretty=format:%h%x1f%ad%x1f%s", "--date=short",
        ],
        text=True,
        cwd=root,
    )
    for line in out.splitlines():
        parts = line.split("\x1f", 2)
        if len(parts) != 3:
            continue  # línea inesperada: se ignora en lugar de romper el script
        yield tuple(parts)
 
 
def esc(text: str) -> str:
    """Evita que el contenido de un commit rompa la tabla Markdown."""
    return text.replace("|", "\\|").replace("\n", " ")
 
 
def classify(subject: str):
    """Devuelve (tipo, [tasks]) donde tipo es original | fix | revert | None."""
    m = REVERT_RE.match(subject)
    if m:
        return "revert", [int(n) for n in TASK_ID_RE.findall(m.group(1))]
 
    m = PREFIX_RE.match(subject)
    if not m:
        return None, []
 
    tasks = [int(n) for n in TASK_ID_RE.findall(m.group(1))]
    kind = "fix" if FIX_RE.search(m.group(2)) else "original"
    return kind, tasks
 
 
def fmt_cell(entries) -> str:
    if not entries:
        return "—"
    return "<br>".join(f"`{s}` {d} {esc(t)}" for s, d, t in entries)
 
 
def main() -> int:
    try:
        root = repo_root()
        commits = list(git_log(root))
    except (subprocess.CalledProcessError, FileNotFoundError) as exc:
        print(f"Error: no se pudo leer el historial git ({exc}).", file=sys.stderr)
        return 1
 
    buckets = {
        "original": defaultdict(list),
        "fix": defaultdict(list),
        "revert": defaultdict(list),
    }
    unmatched = []
 
    for sha, date, subject in commits:
        kind, tasks = classify(subject)
        if kind is None:
            unmatched.append((sha, date, subject))
            continue
        for task in tasks:
            buckets[kind][task].append((sha, date, subject))
 
    all_tasks = sorted(set().union(*(b.keys() for b in buckets.values())))
 
    lines = [
        "# Índice task → commits",
        "",
        "| Task | Commit original | Correcciones posteriores | Reverts |",
        "|------|-----------------|--------------------------|---------|",
    ]
    for task in all_tasks:
        lines.append(
            f"| T{task:03d} "
            f"| {fmt_cell(buckets['original'].get(task))} "
            f"| {fmt_cell(buckets['fix'].get(task))} "
            f"| {fmt_cell(buckets['revert'].get(task))} |"
        )
 
    if unmatched:
        lines += ["", "## Commits sin task identificada", ""]
        lines += [f"- `{s}` {d} {esc(t)}" for s, d, t in unmatched]
 
    out = root / "docs" / "task-commit-index.md"
    out.parent.mkdir(exist_ok=True)
    out.write_text("\n".join(lines) + "\n", encoding="utf-8")
 
    n_fix = sum(map(len, buckets["fix"].values()))
    n_rev = sum(map(len, buckets["revert"].values()))
    print(
        f"Escrito {out} ({len(all_tasks)} tasks, {n_fix} correcciones, "
        f"{n_rev} reverts, {len(unmatched)} sin task)"
    )
    return 0
 
 
if __name__ == "__main__":
    sys.exit(main())