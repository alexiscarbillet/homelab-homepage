"""Writes public/item-icons/*.svg: one self-contained icon per homepage item and section.

Local files, so the icons show without Font Awesome's kit (a CDN with page-view limits) or any
other CDN: conf.yml refers to them by file name (icon: chess.svg). Each icon is a coloured tile
with a white line symbol on a 64x64 grid. Run after adding a service:
    python tools/make_icons.py
"""
from pathlib import Path

LINE = 'fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"'

ICONS = {
    # Household apps
    "notes": ("#e0a100", f'<path {LINE} d="M18 16h28v20L36 46H18z M46 36H36v10 M24 25h16 M24 31h10"/>'),
    "journal": ("#7c5cd6", f'<path {LINE} d="M20 14h24a2 2 0 0 1 2 2v32a2 2 0 0 1-2 2H20z M26 14v36 M34 14v12l4-3 4 3V14"/>'),
    "workout": ("#e4572e", '<rect x="17" y="20" width="7" height="24" rx="2" fill="#fff"/><rect x="40" y="20" width="7" height="24" rx="2" fill="#fff"/>'
                           '<rect x="11" y="26" width="5" height="12" rx="1.5" fill="#fff"/><rect x="48" y="26" width="5" height="12" rx="1.5" fill="#fff"/>'
                           f'<path {LINE} d="M24 32h16"/>'),
    "bucketlist": ("#2a9d8f", f'<path {LINE} d="M17 22l3 3 6-6 M32 22h15 M17 38l3 3 6-6 M32 38h15"/>'),
    "one-chicago": ("#c0392b", f'<path {LINE} d="M16 22h32a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H16a2 2 0 0 1-2-2V24a2 2 0 0 1 2-2z M26 50h12 M32 44v6 M25 12l7 9 7-9"/>'),
    "map": ("#1e88e5", f'<circle cx="32" cy="32" r="16" {LINE}/><path {LINE} d="M32 16c-8 8-8 24 0 32 M32 16c8 8 8 24 0 32 M16 32h32 M19 24h26 M19 40h26"/>'),
    "games": ("#d81b60", f'<rect x="16" y="16" width="32" height="32" rx="6" {LINE}/>'
              '<circle cx="24" cy="24" r="3" fill="#fff"/><circle cx="32" cy="32" r="3" fill="#fff"/><circle cx="40" cy="40" r="3" fill="#fff"/>'
              '<circle cx="40" cy="24" r="3" fill="#fff"/><circle cx="24" cy="40" r="3" fill="#fff"/>'),
    "chess": ("#4e7c31", '<path fill="#fff" d="M21 49h23v-4c0-6-3-10-3-16 0-8-5-13-12-14l-2-4-3 5c-4 2-7 6-8 11l-2 6 3 3 5-2 4-2c1 4-2 6-5 9-3 3-3 5-3 8z"/>'
                          '<circle cx="28" cy="21" r="2" fill="#4e7c31"/><path fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" d="M18 52h28"/>'),
    "sudoku": ("#3949ab", f'<rect x="15" y="15" width="34" height="34" rx="2" {LINE}/>'
                          '<path fill="none" stroke="#fff" stroke-width="2" d="M26.3 15v34 M37.7 15v34 M15 26.3h34 M15 37.7h34"/>'
                          '<text x="32" y="36" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#fff" text-anchor="middle">9</text>'
                          '<text x="20.6" y="24.6" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#fff" text-anchor="middle">4</text>'
                          '<text x="43.4" y="47.4" font-family="Arial, sans-serif" font-size="10" font-weight="700" fill="#fff" text-anchor="middle">1</text>'),
    # Not deployed yet
    "recipes": ("#ef6c00", f'<path {LINE} d="M22 14v11a5 5 0 0 0 10 0V14 M27 14v36 M43 14c-6 4-6 15 0 19v17"/>'),
    "inventory": ("#8d6e63", f'<path {LINE} d="M14 33h17v16H14z M33 33h17v16H33z M23.5 15h17v16h-17z"/>'),
    "library": ("#00897b", f'<path {LINE} d="M32 20c-5-4-12-5-18-4v28c6-1 13 0 18 4 5-4 12-5 18-4V16c-6-1-13 0-18 4z M32 20v28"/>'),
    "career": ("#5e35b1", f'<circle cx="18" cy="46" r="3" {LINE}/><path {LINE} d="M22 45c8-2 6-11 13-12 6-1 7-5 8-9 M43 14v16 M43 14h9l-3 4 3 4h-9"/>'),
    # Cluster
    "grafana": ("#f46800", f'<path {LINE} d="M16 16v32h32 M21 40l8-11 7 6 11-15"/>'),
    "alerts": ("#e53935", f'<path {LINE} d="M22 41V30a10 10 0 0 1 20 0v11l4 4H18z M28 49a4 4 0 0 0 8 0"/>'),
    "victoriametrics": ("#5c4ee5", f'<ellipse cx="32" cy="20" rx="14" ry="5" {LINE}/><path {LINE} d="M18 20v24c0 3 6 5 14 5s14-2 14-5V20 M18 32c0 3 6 5 14 5s14-2 14-5"/>'),
    "logs": ("#00838f", f'<path {LINE} d="M20 14h24a2 2 0 0 1 2 2v32a2 2 0 0 1-2 2H20a2 2 0 0 1-2-2V16a2 2 0 0 1 2-2z M24 23h16 M24 30h16 M24 37h16 M24 44h8"/>'),
    "workflows": ("#ef7b4d", f'<circle cx="19" cy="20" r="5" {LINE}/><circle cx="45" cy="20" r="5" {LINE}/><circle cx="32" cy="45" r="5" {LINE}/>'
                              f'<path {LINE} d="M24 20h16 M22 24l8 16 M42 24l-8 16"/>'),
    "argocd": ("#ef7b4d", f'<path {LINE} d="M45 26a14 14 0 0 0-25-5 M19 38a14 14 0 0 0 25 5 M18 13v8h8 M46 51v-8h-8"/>'
                           '<circle cx="32" cy="32" r="4" fill="#fff"/>'),
    # Section headers
    "section-apps": ("#455a64", f'<path {LINE} d="M16 16h13v13H16z M35 16h13v13H35z M16 35h13v13H16z M35 35h13v13H35z"/>'),
    "section-pending": ("#78909c", f'<path {LINE} d="M20 14h24 M20 50h24 M22 14c0 10 10 12 10 18s-10 8-10 18 M42 14c0 10-10 12-10 18s10 8 10 18"/>'),
    "section-cluster": ("#37474f", f'<path {LINE} d="M32 12l17 10v20L32 52 15 42V22z M15 22l17 10 17-10 M32 32v20"/>'),
}


def main() -> None:
    out = Path(__file__).resolve().parents[1] / "public" / "item-icons"
    out.mkdir(parents=True, exist_ok=True)
    for name, (color, body) in ICONS.items():
        svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="{name}">'
               f'<rect width="64" height="64" rx="14" fill="{color}"/>{body}</svg>\n')
        (out / f"{name}.svg").write_text(svg, encoding="utf-8", newline="\n")
    print(f"{len(ICONS)} icons in {out}")


if __name__ == "__main__":
    main()
