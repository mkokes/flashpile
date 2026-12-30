#!/usr/bin/env python3
"""Generate 42 MUTCD-based sign SVGs for Flashpile under public/signs/.
Each sign: 200x200 viewBox, shapes only + <text>, no scripts/ext-refs/images.
Excluded: Interstate shield, 511, Scenic Byway, MnDOT-specific designs."""
import os, sys

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "signs")
os.makedirs(OUT, exist_ok=True)

def write(name, svg_body):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">\n{svg_body}\n</svg>'
    with open(os.path.join(OUT, name), "w") as f:
        f.write(svg)
    print(f"  {name}")

def octagon(cx,cy,r):
    pts = [(cx+r*0.924,cy+r*0.383),(cx+r*0.383,cy+r*0.924),(cx-r*0.383,cy+r*0.924),(cx-r*0.924,cy+r*0.383),
           (cx-r*0.924,cy-r*0.383),(cx-r*0.383,cy-r*0.924),(cx+r*0.383,cy-r*0.924),(cx+r*0.924,cy-r*0.383)]
    return f'<polygon points="{" ".join(f"{x},{y}" for x,y in pts)}"/>'

# ============================================================
# 1. wrong-way.svg — red rectangle, white "WRONG WAY"
write("wrong-way.svg", '''
  <rect x="10" y="22" width="180" height="156" rx="8" fill="#B70400" stroke="#7A0200" stroke-width="3"/>
  <text x="100" y="85" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="32" fill="#FFFFFF">WRONG</text>
  <text x="100" y="135" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="32" fill="#FFFFFF">WAY</text>
''')

# 2. no-left-turn.svg — black left-turn arrow with red circle+slash
write("no-left-turn.svg", '''
  <circle cx="100" cy="100" r="88" fill="none" stroke="#000000" stroke-width="8"/>
  <polyline points="130,70 70,70 70,120" fill="none" stroke="#000000" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="52,118 70,138 88,118" fill="none" stroke="#000000" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="38" y1="162" x2="162" y2="38" stroke="#B70400" stroke-width="14" stroke-linecap="round"/>
  <circle cx="100" cy="100" r="94" fill="none" stroke="#B70400" stroke-width="14"/>
''')

# 3. no-right-turn.svg
write("no-right-turn.svg", '''
  <circle cx="100" cy="100" r="88" fill="none" stroke="#000000" stroke-width="8"/>
  <polyline points="70,70 130,70 130,120" fill="none" stroke="#000000" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="112,118 130,138 148,118" fill="none" stroke="#000000" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="38" y1="162" x2="162" y2="38" stroke="#B70400" stroke-width="14" stroke-linecap="round"/>
  <circle cx="100" cy="100" r="94" fill="none" stroke="#B70400" stroke-width="14"/>
''')

# 4. no-u-turn.svg — black U-turn arrow with red circle+slash
write("no-u-turn.svg", '''
  <circle cx="100" cy="100" r="88" fill="none" stroke="#000000" stroke-width="8"/>
  <polyline points="130,55 70,55 70,120 100,148 130,148" fill="none" stroke="#000000" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="112,146 130,132 130,158" fill="none" stroke="#000000" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  <line x1="38" y1="162" x2="162" y2="38" stroke="#B70400" stroke-width="14" stroke-linecap="round"/>
  <circle cx="100" cy="100" r="94" fill="none" stroke="#B70400" stroke-width="14"/>
''')

# 5. no-parking.svg — red circle+slash over P
write("no-parking.svg", '''
  <circle cx="100" cy="100" r="88" fill="none" stroke="#000000" stroke-width="8"/>
  <text x="100" y="130" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="90" fill="#000000">P</text>
  <line x1="38" y1="162" x2="162" y2="38" stroke="#B70400" stroke-width="14" stroke-linecap="round"/>
  <circle cx="100" cy="100" r="94" fill="none" stroke="#B70400" stroke-width="14"/>
''')

# 6. speed-limit.svg — white rectangle, "SPEED LIMIT 30"
write("speed-limit.svg", '''
  <rect x="10" y="15" width="180" height="170" rx="10" fill="#FFFFFF" stroke="#000000" stroke-width="4"/>
  <text x="100" y="55" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="20" fill="#000000">SPEED</text>
  <text x="100" y="80" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="20" fill="#000000">LIMIT</text>
  <text x="100" y="145" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="72" fill="#000000">30</text>
''')

# 7. do-not-pass.svg — white pennant (left-pointing triangle), "DO NOT PASS" / "NO PASSING ZONE"
write("do-not-pass.svg", '''
  <polygon points="180,30 20,100 180,170" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <text x="165" y="80" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="14" fill="#000000" transform="rotate(-90,165,80)">NO</text>
  <text x="140" y="80" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="12" fill="#000000" transform="rotate(-90,140,80)">PASSING</text>
  <text x="115" y="80" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="14" fill="#000000" transform="rotate(-90,115,80)">ZONE</text>
''')

# 8. one-way.svg — black rectangle, white arrow + "ONE WAY"
write("one-way.svg", '''
  <rect x="15" y="30" width="170" height="140" rx="8" fill="#000000"/>
  <polygon points="100,50 140,100 100,100" fill="#FFFFFF"/>
  <rect x="60" y="95" width="80" height="40" fill="#FFFFFF"/>
  <text x="100" y="180" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="16" fill="#000000">ONE WAY</text>
''')

# 9. keep-right.svg — white rectangle, black arrow pointing right with vertical bar on left
write("keep-right.svg", '''
  <rect x="10" y="15" width="180" height="170" rx="10" fill="#FFFFFF" stroke="#000000" stroke-width="4"/>
  <rect x="30" y="40" width="20" height="120" rx="2" fill="#000000"/>
  <polygon points="65,100 160,60 160,140" fill="#000000"/>
''')

# 10. no-turn-on-red.svg — similar to no-right-turn but with text
write("no-turn-on-red.svg", '''
  <circle cx="100" cy="100" r="85" fill="#B70400" stroke="#7A0200" stroke-width="3"/>
  <rect x="40" y="48" width="120" height="28" rx="4" fill="#FFFFFF"/>
  <text x="100" y="68" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="18" fill="#B70400">NO TURN</text>
  <rect x="50" y="100" width="100" height="28" rx="4" fill="#FFFFFF"/>
  <text x="100" y="120" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="18" fill="#B70400">ON RED</text>
  <circle cx="52" cy="152" r="10" fill="#FFFFFF"/>
''')

# 11. center-lane-left-turn.svg — white rectangle, "CENTER LANE" / left-turn arrow / "ONLY"
write("center-lane-left-turn.svg", '''
  <rect x="10" y="10" width="180" height="180" rx="10" fill="#FFFFFF" stroke="#000000" stroke-width="4"/>
  <text x="100" y="42" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="16" fill="#000000">CENTER</text>
  <text x="100" y="62" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="14" fill="#000000">LANE</text>
  <polyline points="140,78 60,78 60,130" fill="none" stroke="#000000" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
  <polyline points="42,128 60,146 78,128" fill="none" stroke="#000000" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="100" y="175" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="18" fill="#000000">ONLY</text>
''')

# 12. reduced-speed-ahead.svg — yellow diamond, "REDUCED SPEED AHEAD"
write("reduced-speed-ahead.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <text x="100" y="86" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="24" fill="#000000">REDUCED</text>
  <text x="100" y="118" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="24" fill="#000000">SPEED</text>
  <text x="100" y="150" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="22" fill="#000000">AHEAD</text>
''')

# 13. railroad-crossing.svg — white X with "RAIL ROAD" on black bars
write("railroad-crossing.svg", '''
  <rect x="10" y="10" width="180" height="180" rx="10" fill="#FFFFFF" stroke="#000000" stroke-width="4"/>
  <line x1="40" y1="40" x2="160" y2="160" stroke="#000000" stroke-width="12"/>
  <line x1="160" y1="40" x2="40" y2="160" stroke="#000000" stroke-width="12"/>
  <rect x="30" y="80" width="140" height="20" fill="#FFFFFF"/>
  <text x="100" y="96" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="14" fill="#000000">RAIL ROAD</text>
''')

# 14. school-zone.svg — yellow pentagon
write("school-zone.svg", '''
  <polygon points="100,12 180,55 164,155 36,155 20,55" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <text x="100" y="108" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="22" fill="#000000">SCHOOL</text>
''')

# 15. school-crossing.svg — yellow pentagon, "SCHOOL" + pedest
write("school-crossing.svg", '''
  <polygon points="100,12 180,55 164,155 36,155 20,55" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <text x="100" y="88" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="20" fill="#000000">SCHOOL</text>
  <text x="100" y="130" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="16" fill="#000000">CROSSING</text>
''')

# 16. pedestrian-crossing.svg — yellow diamond, walking figure
write("pedestrian-crossing.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <circle cx="100" cy="55" r="12" fill="#000000"/>
  <line x1="100" y1="67" x2="100" y2="100" stroke="#000000" stroke-width="8" stroke-linecap="round"/>
  <line x1="100" y1="78" x2="80" y2="95" stroke="#000000" stroke-width="6" stroke-linecap="round"/>
  <line x1="100" y1="78" x2="120" y2="95" stroke="#000000" stroke-width="6" stroke-linecap="round"/>
  <line x1="100" y1="100" x2="78" y2="140" stroke="#000000" stroke-width="6" stroke-linecap="round"/>
  <line x1="100" y1="100" x2="122" y2="140" stroke="#000000" stroke-width="6" stroke-linecap="round"/>
''')

# 17. no-passing-zone.svg — yellow pennant (left-pointing triangle)
write("no-passing-zone.svg", '''
  <polygon points="180,20 20,100 180,180" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <text x="155" y="46" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="12" fill="#000000" transform="rotate(-90,155,46)">NO</text>
  <text x="130" y="62" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="11" fill="#000000" transform="rotate(-90,130,62)">PASSING</text>
  <text x="105" y="78" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="12" fill="#000000" transform="rotate(-90,105,78)">ZONE</text>
''')

# 18. slow-moving-vehicle.svg — orange triangle, red border
write("slow-moving-vehicle.svg", '''
  <polygon points="100,10 190,170 10,170" fill="#FF6600" stroke="#B70400" stroke-width="6" stroke-linejoin="round"/>
  <polygon points="100,10 190,170 10,170" fill="none" stroke="#FF6600" stroke-width="8" stroke-linejoin="round"/>
''')

# 19. crossroad.svg — yellow diamond, black cross
write("crossroad.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <line x1="100" y1="45" x2="100" y2="155" stroke="#000000" stroke-width="10"/>
  <line x1="30" y1="100" x2="170" y2="100" stroke="#000000" stroke-width="10"/>
''')

# 20. side-road.svg — yellow diamond, T shape
write("side-road.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <line x1="100" y1="155" x2="100" y2="65" stroke="#000000" stroke-width="10"/>
  <line x1="170" y1="65" x2="30" y2="65" stroke="#000000" stroke-width="10"/>
''')

# 21. t-intersection.svg
write("t-intersection.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <line x1="100" y1="45" x2="100" y2="155" stroke="#000000" stroke-width="10"/>
  <line x1="100" y1="155" x2="30" y2="155" stroke="#000000" stroke-width="10"/>
  <line x1="100" y1="155" x2="170" y2="155" stroke="#000000" stroke-width="10"/>
''')

# 22. curve.svg — yellow diamond, right-curve arrow
write("curve.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <path d="M130,40 Q170,100 130,155" fill="none" stroke="#000000" stroke-width="10" stroke-linecap="round"/>
  <polygon points="130,155 110,145 115,160" fill="#000000"/>
''')

# 23. winding-road.svg — yellow diamond, snake shape
write("winding-road.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <path d="M40,120 Q70,60 100,120 Q130,180 160,120" fill="none" stroke="#000000" stroke-width="10" stroke-linecap="round"/>
  <polygon points="160,120 140,110 145,130" fill="#000000"/>
''')

# 24. two-way-traffic.svg — yellow diamond, up/down arrows
write("two-way-traffic.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <polygon points="70,50 95,90 45,90" fill="#000000"/>
  <rect x="62" y="85" width="16" height="30" fill="#000000"/>
  <polygon points="130,150 105,110 155,110" fill="#000000"/>
  <rect x="122" y="85" width="16" height="30" fill="#000000"/>
''')

# 25. divided-highway-begins.svg — yellow diamond with divider
write("divided-highway-begins.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <path d="M140,60 Q170,100 140,140" fill="none" stroke="#000000" stroke-width="10" stroke-linecap="round"/>
  <path d="M55,60 Q25,100 55,140" fill="none" stroke="#000000" stroke-width="10" stroke-linecap="round"/>
  <polygon points="55,140 35,130 40,148" fill="#000000"/>
  <polygon points="140,140 160,130 155,148" fill="#000000"/>
''')

# 26. divided-highway-ends.svg
write("divided-highway-ends.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <path d="M55,60 Q25,100 55,140" fill="none" stroke="#000000" stroke-width="10" stroke-linecap="round"/>
  <path d="M140,60 Q170,100 140,140" fill="none" stroke="#000000" stroke-width="10" stroke-linecap="round"/>
  <line x1="95" y1="100" x2="50" y2="135" stroke="#000000" stroke-width="4"/>
  <line x1="105" y1="100" x2="150" y2="135" stroke="#000000" stroke-width="4"/>
''')

# 27. traffic-signal-ahead.svg — yellow diamond, traffic light shape
write("traffic-signal-ahead.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <rect x="82" y="50" width="36" height="100" rx="6" fill="#000000"/>
  <circle cx="100" cy="72" r="10" fill="#B70400"/>
  <circle cx="100" cy="102" r="10" fill="#F7B500"/>
  <circle cx="100" cy="132" r="10" fill="#007A3D"/>
''')

# 28. sharp-turn.svg — yellow diamond, sharp arrow
write("sharp-turn.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <path d="M150,45 L70,45 L70,145" fill="none" stroke="#000000" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
  <polygon points="70,145 50,135 55,155" fill="#000000"/>
''')

# 29. slippery-road.svg — yellow diamond, car + wavy lines
write("slippery-road.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <rect x="65" y="65" width="70" height="40" rx="6" fill="#000000"/>
  <rect x="82" y="50" width="36" height="20" rx="4" fill="#000000"/>
  <circle cx="80" cy="115" r="8" fill="#000000"/>
  <circle cx="120" cy="115" r="8" fill="#000000"/>
  <path d="M50,135 Q70,125 90,135 Q110,145 130,135 Q150,125 160,135" fill="none" stroke="#000000" stroke-width="4" stroke-linecap="round"/>
  <path d="M50,148 Q70,138 90,148 Q110,158 130,148 Q150,138 160,148" fill="none" stroke="#000000" stroke-width="4" stroke-linecap="round"/>
''')

# 30. steep-hill.svg — yellow diamond, truck on incline
write("steep-hill.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <line x1="40" y1="150" x2="160" y2="60" stroke="#000000" stroke-width="3"/>
  <rect x="75" y="80" width="50" height="30" rx="6" fill="#000000" transform="rotate(-37,100,95)"/>
  <circle cx="85" cy="115" r="7" fill="#000000"/>
  <circle cx="115" cy="115" r="7" fill="#000000"/>
''')

# 31. lane-ends.svg — yellow diamond, right lane ending
write("lane-ends.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <line x1="50" y1="70" x2="50" y2="140" stroke="#000000" stroke-width="8"/>
  <path d="M80,70 L140,70 L110,140" fill="none" stroke="#000000" stroke-width="8" stroke-linecap="round"/>
''')

# 32. merging-traffic.svg — yellow diamond, merge arrow
write("merging-traffic.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <path d="M145,70 Q110,100 145,140" fill="none" stroke="#000000" stroke-width="10" stroke-linecap="round"/>
  <line x1="45" y1="70" x2="145" y2="70" stroke="#000000" stroke-width="8"/>
  <line x1="45" y1="140" x2="145" y2="140" stroke="#000000" stroke-width="8"/>
  <polygon points="145,70 165,65 158,80" fill="#000000"/>
''')

# 33. added-lane.svg — yellow diamond, lane being added
write("added-lane.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <line x1="45" y1="70" x2="155" y2="70" stroke="#000000" stroke-width="8"/>
  <line x1="45" y1="110" x2="90" y2="110" stroke="#000000" stroke-width="8"/>
  <path d="M130,110 L155,110 L155,140" fill="none" stroke="#000000" stroke-width="8" stroke-linecap="round"/>
  <line x1="45" y1="140" x2="155" y2="140" stroke="#000000" stroke-width="8"/>
  <polygon points="155,140 140,125 160,125" fill="#000000"/>
''')

# 34. low-clearance.svg — yellow diamond, truck hitting bridge
write("low-clearance.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <rect x="55" y="55" width="90" height="14" fill="#000000"/>
  <text x="100" y="68" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="12" fill="#F7B500">12'6"</text>
  <rect x="70" y="120" width="40" height="30" rx="5" fill="#000000"/>
  <circle cx="80" cy="155" r="7" fill="#000000"/>
  <circle cx="120" cy="155" r="7" fill="#000000"/>
''')

# 35. narrow-bridge.svg — yellow diamond, narrow shape
write("narrow-bridge.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <line x1="40" y1="65" x2="58" y2="65" stroke="#000000" stroke-width="10" stroke-linecap="butt"/>
  <line x1="142" y1="65" x2="160" y2="65" stroke="#000000" stroke-width="10" stroke-linecap="butt"/>
  <line x1="40" y1="135" x2="58" y2="135" stroke="#000000" stroke-width="10" stroke-linecap="butt"/>
  <line x1="142" y1="135" x2="160" y2="135" stroke="#000000" stroke-width="10" stroke-linecap="butt"/>
  <line x1="60" y1="55" x2="60" y2="145" stroke="#000000" stroke-width="10"/>
  <line x1="140" y1="55" x2="140" y2="145" stroke="#000000" stroke-width="10"/>
  <line x1="58" y1="55" x2="58" y2="60" stroke="#000000" stroke-width="10"/>
  <line x1="142" y1="55" x2="142" y2="60" stroke="#000000" stroke-width="10"/>
''')

# 36. flagger-ahead.svg — orange diamond, person with flag
write("flagger-ahead.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#FF6600" stroke="#000000" stroke-width="3"/>
  <circle cx="100" cy="58" r="10" fill="#000000"/>
  <line x1="100" y1="68" x2="100" y2="108" stroke="#000000" stroke-width="6"/>
  <line x1="100" y1="78" x2="78" y2="100" stroke="#000000" stroke-width="5"/>
  <line x1="100" y1="108" x2="80" y2="148" stroke="#000000" stroke-width="5"/>
  <line x1="100" y1="108" x2="120" y2="148" stroke="#000000" stroke-width="5"/>
  <rect x="108" y="78" width="6" height="38" fill="#000000"/>
  <polygon points="114,76 140,60 120,72" fill="#000000"/>
  <polygon points="114,114 140,98 120,100" fill="#000000"/>
  <polygon points="114,28 140,44 120,36" fill="#000000"/>
  <polygon points="114,152 140,168 120,160" fill="#000000"/>
''')

# 37. workers-ahead.svg — orange diamond, worker figure
write("workers-ahead.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#FF6600" stroke="#000000" stroke-width="3"/>
  <circle cx="100" cy="58" r="10" fill="#000000"/>
  <line x1="100" y1="68" x2="100" y2="108" stroke="#000000" stroke-width="6"/>
  <line x1="100" y1="78" x2="78" y2="100" stroke="#000000" stroke-width="5"/>
  <line x1="100" y1="108" x2="80" y2="148" stroke="#000000" stroke-width="5"/>
  <line x1="100" y1="108" x2="120" y2="148" stroke="#000000" stroke-width="5"/>
  <polygon points="60,68 100,40 140,68" fill="none" stroke="#000000" stroke-width="6" stroke-linejoin="round"/>
''')

# 38. roundabout.svg — regulatory roundabout sign
write("roundabout.svg", '''
  <rect x="10" y="10" width="180" height="180" rx="10" fill="#FFFFFF" stroke="#000000" stroke-width="4"/>
  <text x="100" y="55" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="36" fill="#000000">ROUND</text>
  <text x="100" y="100" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="36" fill="#000000">ABOUT</text>
  <circle cx="100" cy="140" r="22" fill="none" stroke="#000000" stroke-width="4"/>
  <path d="M80,118 Q100,90 120,118 Q140,150 120,160 Q100,170 80,160 Q60,150 80,118" fill="none" stroke="#000000" stroke-width="3"/>
''')

# 39. yield-to-pedestrians.svg — yellow diamond with walking figure
write("yield-to-pedestrians.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <circle cx="100" cy="52" r="10" fill="#000000"/>
  <line x1="100" y1="62" x2="100" y2="92" stroke="#000000" stroke-width="7" stroke-linecap="round"/>
  <line x1="100" y1="72" x2="82" y2="88" stroke="#000000" stroke-width="5" stroke-linecap="round"/>
  <line x1="100" y1="72" x2="118" y2="88" stroke="#000000" stroke-width="5" stroke-linecap="round"/>
  <line x1="100" y1="92" x2="80" y2="130" stroke="#000000" stroke-width="5" stroke-linecap="round"/>
  <line x1="100" y1="92" x2="120" y2="130" stroke="#000000" stroke-width="5" stroke-linecap="round"/>
  <line x1="50" y1="155" x2="150" y2="155" stroke="#000000" stroke-width="5"/>
  <line x1="50" y1="166" x2="150" y2="166" stroke="#000000" stroke-width="5"/>
''')

# 40. deer-crossing.svg — yellow diamond, deer
write("deer-crossing.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <ellipse cx="100" cy="78" rx="24" ry="18" fill="#000000"/>
  <ellipse cx="100" cy="56" rx="14" ry="20" fill="#000000"/>
  <line x1="88" y1="48" x2="80" y2="28" stroke="#000000" stroke-width="3"/>
  <line x1="112" y1="48" x2="120" y2="28" stroke="#000000" stroke-width="3"/>
  <line x1="88" y1="88" x2="72" y2="148" stroke="#000000" stroke-width="5"/>
  <line x1="100" y1="90" x2="100" y2="145" stroke="#000000" stroke-width="5"/>
  <line x1="112" y1="88" x2="128" y2="148" stroke="#000000" stroke-width="5"/>
''')

# 41. stop-ahead.svg — yellow diamond with red octagon + "AHEAD"
write("stop-ahead.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <polygon points="100,62 122,71 122,109 100,118 78,109 78,71" fill="#B70400" stroke="#FFFFFF" stroke-width="2"/>
  <text x="100" y="103" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="14" fill="#FFFFFF">STOP</text>
  <text x="100" y="148" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="20" fill="#000000">AHEAD</text>
''')

# 42. signal-ahead.svg — same as traffic-signal-ahead but with "AHEAD"
write("signal-ahead.svg", '''
  <polygon points="100,12 188,100 100,188 12,100" fill="#F7B500" stroke="#000000" stroke-width="3"/>
  <rect x="82" y="44" width="36" height="80" rx="5" fill="#000000"/>
  <circle cx="100" cy="62" r="8" fill="#B70400"/>
  <circle cx="100" cy="84" r="8" fill="#F7B500"/>
  <circle cx="100" cy="106" r="8" fill="#007A3D"/>
  <text x="100" y="155" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="bold" font-size="20" fill="#000000">AHEAD</text>
''')

print(f"Generated {len(os.listdir(OUT))} sign SVGs")
