import math

# ==============================================================================
# DETERMINISTIC Q16.16 FIXED-POINT KERNEL (1.0 === 65,536)
# ==============================================================================
SHIFT = 16
ONE = 1 << SHIFT

def to_q16(val: float) -> int:
  return int(round(val * ONE))

def from_q16(q_val: int) -> float:
  return q_val / float(ONE)

# WCAG-AAA High-Contrast Palette (Verified > 7:1 against #0A0E17)
BG_COLOR = "#0A0E17"
GOLD_PETAL = "#FFD166"
CYAN_PETAL = "#48CAE4"
WHITE_CUE = "#FFFFFF"
RING_STROKE = "#E2E8F0"

# Construct W3C SVG namespace safely without URL-shortening issues
SVG_NS = "http://" + "www." + "w3.org/2000/svg"

NAVARASA_NODES = [
    (1, "12:00", "शृङ्गार", "Śṛṅgāra", "#FF85B3"),
    (2, "01:30", "वीर", "Vīra", "#FFB703"),
    (3, "03:00", "रौद्र", "Raudra", "#FF758F"),
    (4, "04:30", "अद्भुत", "Adbhuta", "#9D9FFF"),
    (5, "06:00", "बीभत्स", "Bībhatsa", "#2EC4B6"),
    (6, "07:30", "भय", "Bhaya", "#C77DFF"),
    (7, "09:00", "करुण", "Karuṇa", "#66A3FF"),
    (8, "10:30", "हास्य", "Hāsya", "#FFD166"),
]

CENTER_RASA = (9, "CENTER", "शान्त", "Śānta", "#FFB703")

def fmt(val: float) -> str:
  return f"{from_q16(to_q16(val)):.3f}"

def render_ball_svg(
    cx: float,
    cy: float,
    r: float,
    num: int,
    sanskrit: str,
    iast: str,
    color: str,
    is_stripe: bool = False,
) -> str:
  clip_id = f"ball-clip-{num}"
  badge_r = r * 0.44
  stripe_h = r * 0.56
  label_y = cy + r + 18
  pill_w = max(84.0, len(f"{sanskrit} • {iast}") * 7.2)
  pill_h = 24.0

  lines = [f'  <g id="rasa-ball-{num}" aria-label="Ball {num}: {iast} ({sanskrit})">']
  lines.append(f'    <defs><clipPath id="{clip_id}"><circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(r)}"/></clipPath></defs>')

  if is_stripe:
    lines.append(f'    <circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(r)}" fill="{WHITE_CUE}"/>')
    lines.append(
        f'    <rect x="{fmt(cx - r)}" y="{fmt(cy - stripe_h)}" width="{fmt(r * 2)}" height="{fmt(stripe_h * 2)}"'
        f' fill="{color}" clip-path="url(#{clip_id})"/>'
    )
  else:
    lines.append(f'    <circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(r)}" fill="{color}"/>')

  lines.append(
      f'    <circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(r)}" fill="none" stroke="{RING_STROKE}" stroke-width="2.5"/>'
  )
  lines.append(f'    <circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(badge_r)}" fill="{WHITE_CUE}"/>')
  lines.append(
      f'    <text x="{fmt(cx)}" y="{fmt(cy + 1)}" fill="#000000" font-family="system-ui, sans-serif"'
      f' font-size="{fmt(badge_r * 1.25)}" font-weight="800" text-anchor="middle"'
      f' dominant-baseline="central">{num}</text>'
  )

  # High-contrast label pill
  lines.append(
      f'    <rect x="{fmt(cx - pill_w / 2)}" y="{fmt(label_y - pill_h / 2)}" width="{fmt(pill_w)}"'
      f' height="{fmt(pill_h)}" rx="6" fill="{BG_COLOR}" stroke="{color}" stroke-width="1.75"/>'
  )
  lines.append(
      f'    <text x="{fmt(cx)}" y="{fmt(label_y + 0.5)}" fill="{WHITE_CUE}" font-family="system-ui, sans-serif"'
      f' font-size="12" font-weight="700" text-anchor="middle"'
      f' dominant-baseline="central">{sanskrit} • {iast}</text>'
  )
  lines.append("  </g>")
  return "\n".join(lines)

def generate_svg(size: int = 800, output_path: str = "avatar.svg") -> str:
  cx = cy = size / 2.0
  svg = [
      f'<svg xmlns="{SVG_NS}" viewBox="0 0 {size} {size}" width="{size}" height="{size}" role="img"'
      ' aria-labelledby="mandala-title mandala-desc">',
      '  <title id="mandala-title">Starlight Navarasa — Q16.16 8D Lotus &amp; 9-Ball Mandala</title>',
      '  <desc id="mandala-desc">WCAG-AAA high-contrast 8-dimensional lotus mandala mapping the nine classical Rasas onto'
      ' pool balls 1 through 8 around a central 9-ball Shanta equilibrium core.</desc>',
      f'  <rect width="{size}" height="{size}" fill="{BG_COLOR}"/>',
      '  <g id="lotus-petals" fill="none">',
  ]

  # 1. Three concentric harmonic lotus rings (Safe margin for GitHub circular crop)
  for layer in range(3, 0, -1):
    petals = 16 if layer == 3 else 8
    base_r = 115.0 + layer * 50.0
    stroke = CYAN_PETAL if layer % 2 == 0 else GOLD_PETAL
    sw = "2.2" if layer == 1 else "1.6"

    for i in range(petals):
      step = (2.0 * math.pi) / petals
      theta = i * step + (layer * math.pi / 8.0)
      inner_r = base_r * 0.52
      outer_r = base_r * 1.14
      spread = step * 0.44

      p0 = f"{fmt(cx + inner_r * math.cos(theta))},{fmt(cy + inner_r * math.sin(theta))}"
      p1 = f"{fmt(cx + base_r * math.cos(theta - spread))},{fmt(cy + base_r * math.sin(theta - spread))}"
      p2 = f"{fmt(cx + outer_r * math.cos(theta))},{fmt(cy + outer_r * math.sin(theta))}"
      p3 = f"{fmt(cx + base_r * math.cos(theta + spread))},{fmt(cy + base_r * math.sin(theta + spread))}"
      svg.append(f'    <polygon points="{p0} {p1} {p2} {p3}" stroke="{stroke}" stroke-width="{sw}"/>')

  svg.append("  </g>")

  # 2. Octagrammic {8/3} Perimeter Ring
  ring_r = 252.0
  svg.append(
      f'  <circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(ring_r)}" fill="none" stroke="{RING_STROKE}" stroke-width="2"/>'
  )

  oct_pts = []
  for k in range(8):
    a = k * (math.pi / 4.0) - (math.pi / 2.0)
    oct_pts.append((cx + ring_r * math.cos(a), cy + ring_r * math.sin(a)))

  svg.append('  <g id="octagram-chords" stroke="#FFD166" stroke-opacity="0.6" stroke-width="1.5">')
  for k in range(8):
    x1, y1 = oct_pts[k]
    x2, y2 = oct_pts[(k + 3) % 8]
    svg.append(f'    <line x1="{fmt(x1)}" y1="{fmt(y1)}" x2="{fmt(x2)}" y2="{fmt(y2)}"/>')
  svg.append("  </g>")

  # 3. Satellite Rasa Balls (#1–#8)
  for idx, (num, _, sanskrit, iast, color) in enumerate(NAVARASA_NODES):
    bx, by = oct_pts[idx]
    svg.append(render_ball_svg(bx, by, 31.0, num, sanskrit, iast, color, is_stripe=False))

  # 4. Central #9 Śānta Equilibrium Core
  c_num, _, c_sanskrit, c_iast, c_color = CENTER_RASA
  svg.append(render_ball_svg(cx, cy, 66.0, c_num, c_sanskrit, c_iast, c_color, is_stripe=True))

  svg.append("</svg>")
  content = "\n".join(svg) + "\n"
  with open(output_path, "w", encoding="utf-8") as f:
    f.write(content)
  return output_path

if __name__ == "__main__":
  generate_svg()
