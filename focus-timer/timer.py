#!/usr/bin/env python3
"""Focus Timer — Pomodoro en la terminal."""

import sys
import time
import os
import json
import signal
import termios
import tty
import select
from datetime import datetime, date
from pathlib import Path

# ── Colores ANSI ──────────────────────────────────────────────────────────────
R  = "\033[31m"
G  = "\033[32m"
Y  = "\033[33m"
B  = "\033[34m"
M  = "\033[35m"
C  = "\033[36m"
W  = "\033[97m"
DIM = "\033[2m"
RESET = "\033[0m"
BOLD  = "\033[1m"
CLEAR = "\033[2J\033[H"

# ── Configuración ─────────────────────────────────────────────────────────────
WORK_MIN   = 25
SHORT_MIN  = 5
LONG_MIN   = 15
LOG_FILE   = Path.home() / ".focus_log.json"

MODES = {
    "work":  (WORK_MIN * 60,  "🍅 ENFOQUE",   G),
    "short": (SHORT_MIN * 60, "☕ DESCANSO",   C),
    "long":  (LONG_MIN * 60,  "🌿 DESCANSO LARGO", B),
}

# ── Registro de sesiones ──────────────────────────────────────────────────────
def load_log():
    if LOG_FILE.exists():
        try:
            return json.loads(LOG_FILE.read_text())
        except Exception:
            pass
    return {}

def save_session(mode, seconds_done):
    if mode != "work" or seconds_done < 60:
        return
    log = load_log()
    today = str(date.today())
    log.setdefault(today, []).append({
        "start": datetime.now().isoformat(timespec="minutes"),
        "minutes": round(seconds_done / 60, 1),
    })
    LOG_FILE.write_text(json.dumps(log, indent=2))

def today_stats():
    log = load_log()
    today = str(date.today())
    sessions = log.get(today, [])
    total = sum(s["minutes"] for s in sessions)
    return len(sessions), total

# ── Barra de progreso ─────────────────────────────────────────────────────────
BAR_WIDTH = 40

def progress_bar(elapsed, total, color):
    frac = min(elapsed / total, 1.0)
    filled = int(frac * BAR_WIDTH)
    bar = "█" * filled + "░" * (BAR_WIDTH - filled)
    pct = int(frac * 100)
    return f"{color}[{bar}]{RESET} {pct:3d}%"

# ── Pantalla principal ────────────────────────────────────────────────────────
def render(mode, elapsed, total, paused, pomodoros):
    label_color = MODES[mode][2]
    label       = MODES[mode][1]
    remaining   = max(0, total - elapsed)
    mm, ss      = divmod(remaining, 60)
    sessions, mins = today_stats()

    print(CLEAR, end="")
    print(f"\n  {BOLD}{label_color}{label}{RESET}\n")
    print(f"  {BOLD}{W}{mm:02d}:{ss:02d}{RESET}{'  ⏸  PAUSADO' if paused else ''}\n")
    print(f"  {progress_bar(elapsed, total, label_color)}\n")
    print(f"  {DIM}Pomodoros hoy: {pomodoros}  │  Sesiones guardadas: {sessions}  │  Minutos: {mins:.0f}{RESET}\n")
    print(f"  {DIM}[p] pausar/reanudar   [r] reiniciar   [n] siguiente modo   [q] salir{RESET}")

# ── Sonido (beep ASCII simple) ────────────────────────────────────────────────
def beep():
    sys.stdout.write("\a")
    sys.stdout.flush()

# ── Lectura de teclado sin bloqueo ────────────────────────────────────────────
def read_key(timeout=0.2):
    rlist, _, _ = select.select([sys.stdin], [], [], timeout)
    if rlist:
        return sys.stdin.read(1)
    return None

# ── Bucle principal ───────────────────────────────────────────────────────────
def run():
    mode_cycle = ["work", "short", "work", "short", "work", "short", "work", "long"]
    cycle_idx  = 0
    pomodoros  = 0

    fd = sys.stdin.fileno()
    old_settings = termios.tcgetattr(fd)

    def cleanup(sig=None, frame=None):
        termios.tcsetattr(fd, termios.TCSADRAIN, old_settings)
        print(f"\n{RESET}  Hasta luego. 👋\n")
        sys.exit(0)

    signal.signal(signal.SIGINT, cleanup)

    try:
        tty.setcbreak(fd)

        while True:
            mode = mode_cycle[cycle_idx % len(mode_cycle)]
            total, _, _ = MODES[mode]
            elapsed  = 0
            paused   = False
            done_secs = 0

            while elapsed < total:
                render(mode, elapsed, total, paused, pomodoros)
                key = read_key(0.25)

                if key == "q":
                    save_session(mode, done_secs)
                    cleanup()
                elif key == "p":
                    paused = not paused
                elif key == "r":
                    save_session(mode, done_secs)
                    elapsed   = 0
                    done_secs = 0
                    paused    = False
                elif key == "n":
                    save_session(mode, done_secs)
                    break

                if not paused:
                    elapsed   += 0.25
                    done_secs += 0.25

            else:
                # Completado naturalmente
                save_session(mode, done_secs)
                if mode == "work":
                    pomodoros += 1
                beep()
                render(mode, total, total, False, pomodoros)
                print(f"\n  {BOLD}{G}¡Completado!{RESET} Presiona cualquier tecla para continuar...")
                read_key(timeout=30)

            cycle_idx += 1

    finally:
        termios.tcsetattr(fd, termios.TCSADRAIN, old_settings)

# ── Historial ─────────────────────────────────────────────────────────────────
def show_history():
    log = load_log()
    if not log:
        print("  Sin sesiones guardadas todavía.")
        return
    print(f"\n  {BOLD}Historial de sesiones{RESET}\n")
    for day in sorted(log.keys(), reverse=True)[:7]:
        sessions = log[day]
        total = sum(s["minutes"] for s in sessions)
        print(f"  {Y}{day}{RESET}  {len(sessions)} pomodoros  {total:.0f} min")
        for s in sessions:
            print(f"    {DIM}{s['start'][-5:]}  {s['minutes']:.0f} min{RESET}")
    print()

# ── Entrada ───────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] in ("--history", "-h"):
        show_history()
    else:
        run()
