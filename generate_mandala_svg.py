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

def curved_lotus_petal(cx: float, cy: float, r_in: float, r_out: float, theta: float, spread: float, stroke: str, sw: float) -> str:
  """Generates a smooth cubic-Bezier pointed lotus arch path."""
  x0, y0 = cx + r_in * math.cos(theta), cy + r_in * math.sin(theta)
  x_tip, y_tip = cx + r_out * math.cos(theta), cy + r_out * math.sin(theta)

  r_mid = r_in + (r_out - r_in) * 0.58
  c1_x, c1_y = cx + r_mid * math.cos(theta - spread), cy + r_mid * math.sin(theta - spread)
  c2_x, c2_y = cx + r_mid * math.cos(theta + spread), cy + r_mid * math.sin(theta + spread)

  d = (
      f"M {fmt(x0)},{fmt(y0)} "
      f"Q {fmt(c1_x)},{fmt(c1_y)} {fmt(x_tip)},{fmt(y_tip)} "
      f"Q {fmt(c2_x)},{fmt(c2_y)} {fmt(x0)},{fmt(y0)} Z"
  )
  return f'    <path d="{d}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"/>'

def render_ball_svg(
    cx: float,
    cy: float,
    r: float,
    num: int,
    sanskrit: str,
    iast: str,
    color: str,
    angle: float,
    is_stripe: bool = False,
) -> str:
  clip_id = f"ball-clip-{num}"
  grad_id = f"ball-shade-{num}"
  badge_r = r * 0.45
  stripe_h = r * 0.56

  lines = [f'  <g id="rasa-ball-{num}" aria-label="Ball {num}: {iast} ({sanskrit})">']
  lines.append("    <defs>")
  lines.append(f'      <clipPath id="{clip_id}"><circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(r)}"/></clipPath>')
  lines.append(
      f'      <radialGradient id="{grad_id}" cx="35%" cy="30%" r="70%">'
      '        <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.22"/>'
      '        <stop offset="70%" stop-color="#000000" stop-opacity="0.0"/>'
      '        <stop offset="100%" stop-color="#000000" stop-opacity="0.28"/>'
      "      </radialGradient>"
  )
  lines.append("    </defs>")

  if is_stripe:
    lines.append(f'    <circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(r)}" fill="{WHITE_CUE}"/>')
    lines.append(
        f'    <rect x="{fmt(cx - r)}" y="{fmt(cy - stripe_h)}" width="{fmt(r * 2)}" height="{fmt(stripe_h * 2)}"'
        f' fill="{color}" clip-path="url(#{clip_id})"/>'
    )
  else:
    lines.append(f'    <circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(r)}" fill="{color}"/>')

  # Subtle 3D spherical shading overlay (keeps AAA contrast intact)
  lines.append(f'    <circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(r)}" fill="url(#{grad_id})"/>')
  lines.append(
      f'    <circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(r)}" fill="none" stroke="{RING_STROKE}" stroke-width="3"/>'
  )

  # High-contrast white number badge (21:1 AAA)
  lines.append(f'    <circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(badge_r)}" fill="{WHITE_CUE}"/>')
  lines.append(
      f'    <text x="{fmt(cx)}" y="{fmt(cy + 1)}" fill="#000000" font-family="system-ui, -apple-system, sans-serif"'
      f' font-size="{fmt(badge_r * 1.28)}" font-weight="900" text-anchor="middle"'
      f' dominant-baseline="central">{num}</text>'
  )

  # Large, crisp outer typography positioned cleanly outside the mandala ring
  if is_stripe:
    # Center #9 Śānta label tucked cleanly inside the bottom white curve of the 9-ball
    lines.append(
        f'    <text x="{fmt(cx)}" y="{fmt(cy + r * 0.72)}" fill="#000000" font-family="system-ui, sans-serif"'
        ' font-size="16" font-weight="900" text-anchor="middle" dominant-baseline="central">'
        f"{sanskrit}</text>"
    )
    lines.append(
        f'    <text x="{fmt(cx)}" y="{fmt(cy + r * 0.90)}" fill="#000000" font-family="system-ui, sans-serif"'
        ' font-size="11" font-weight="700" text-anchor="middle" dominant-baseline="central">'
        f"{iast}</text>"
    )
  else:
    # Place Sanskrit + IAST radially outside each satellite ball
    cos_a = math.cos(angle)
    sin_a = math.sin(angle)
    label_dist = r + 34.0
    lx = cx + label_dist * cos_a
    ly = cy + label_dist * sin_a

    # Nudge top/bottom labels slightly for balanced visual breathing room
    if abs(cos_a) < 0.2:
      ly = cy + (r + 36.0) * (1 if sin_a > 0 else -1)

    lines.append(
        f'    <text x="{fmt(lx)}" y="{fmt(ly - 8)}" fill="{WHITE_CUE}" font-family="system-ui, sans-serif"'
        ' font-size="19" font-weight="800" text-anchor="middle" dominant-baseline="central">'
        f"{sanskrit}</text>"
    )
    lines.append(
        f'    <text x="{fmt(lx)}" y="{fmt(ly + 11)}" fill="{color}" font-family="system-ui, sans-serif"'
        ' font-size="13" font-weight="700" text-anchor="middle" dominant-baseline="central">'
        f"{iast}</text>"
    )

  lines.append("  </g>")
  return "\n".join(lines)

def generate_svg(size: int = 800, output_path: str = "avatar.svg") -> str:
  cx = cy = size / 2.0
  svg = [
      f'<svg xmlns="{SVG_NS}" viewBox="0 0 {size} {size}" width="{size}" height="{size}" role="img"'
      ' aria-labelledby="mandala-title mandala-desc">',
      '  <title id="mandala-title">Starlight Navarasa — Q16.16 8D Lotus &amp; 9-Ball Mandala</title>',
      '  <desc id="mandala-desc">WCAG-AAA high-contrast 8-dimensional curved lotus mandala mapping the nine classical'
      ' Rasas onto pool balls 1 through 8 around a central 9-ball Shanta equilibrium core.</desc>',
      f'  <rect width="{size}" height="{size}" fill="{BG_COLOR}"/>',
      '  <g id="lotus-petals" fill="none">',
  ]

  # 1. Three concentric curved lotus petal rings (organic arches matching concept art)
  petal_specs = [
      (16, 108.0, 232.0, math.pi / 16.0, 0.34, GOLD_PETAL, 2.4),
      (8,  98.0,  204.0, 0.0,            0.46, CYAN_PETAL, 2.6),
      (8,  92.0,  168.0, math.pi / 8.0,  0.50, GOLD_PETAL, 2.8),
  ]

  for count, r_in, r_out, offset, spread, stroke, sw in petal_specs:
    step = (2.0 * math.pi) / count
    for i in range(count):
      theta = i * step + offset - (math.pi / 2.0)
      svg.append(curved_lotus_petal(cx, cy, r_in, r_out, theta, spread, stroke, sw))

  svg.append("  </g>")

  # 2. Clean Perimeter Ring & Subtle {8/3} Star Chords
  ring_r = 238.0
  svg.append(
      f'  <circle cx="{fmt(cx)}" cy="{fmt(cy)}" r="{fmt(ring_r)}" fill="none" stroke="{RING_STROKE}" stroke-width="2.5"/>'
  )

  oct_pts = []
  oct_angles = []
  for k in range(8):
    a = k * (math.pi / 4.0) - (math.pi / 2.0)
    oct_angles.append(a)
    oct_pts.append((cx + ring_r * math.cos(a), cy + ring_r * math.sin(a)))

  svg.append('  <g id="octagram-chords" stroke="#48CAE4" stroke-opacity="0.45" stroke-width="2">')
  for k in range(8):
    x1, y1 = oct_pts[k]
    x2, y2 = oct_pts[(k + 3) % 8]
    svg.append(f'    <line x1="{fmt(x1)}" y1="{fmt(y1)}" x2="{fmt(x2)}" y2="{fmt(y2)}"/>')
  svg.append("  </g>")

  # 3. Satellite Rasa Balls (#1–#8) with Outer Labels
  for idx, (num, _, sanskrit, iast, color) in enumerate(NAVARASA_NODES):
    bx, by = oct_pts[idx]
    svg.append(render_ball_svg(bx, by, 33.0, num, sanskrit, iast, color, oct_angles[idx], is_stripe=False))

  # 4. Central #9 Śānta Equilibrium Core
  c_num, _, c_sanskrit, c_iast, c_color = CENTER_RASA
  svg.append(render_ball_svg(cx, cy, 84.0, c_num, c_sanskrit, c_iast, c_color, 0.0, is_stripe=True))

  svg.append("</svg>")
  content = "\n".join(svg) + "\n"
  with open(output_path, "w", encoding="utf-8") as f:
    f.write(content)
  return output_path

if __name__ == "__main__":
  generate_svg()
