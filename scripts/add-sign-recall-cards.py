#!/usr/bin/env python3
"""Add 40 recall cards (signs-049 to signs-088) to the signs topic,
covering sign colors, shapes, categories, traffic signals, lane controls,
ramp meters, pedestrian signals, pavement markings, and hand signals.
Spreads 12 TF, 27 MC, 1 study-only for 40 total."""
import json, os, sys

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
DECK_PATH = os.path.join(BASE, "src", "data", "decks", "mn-class-d.json")
INDEX_PATH = os.path.join(BASE, "src", "data", "decks", "index.json")

with open(DECK_PATH, "r") as f:
    deck = json.load(f)

existing_ids = {c["id"] for c in deck["cards"]}
signs_count = len([c for c in deck["cards"] if c["topic"] == "signs"])
print(f"Starting: {signs_count} signs cards, {len(deck['cards'])} total")
assert signs_count == 45, f"Expected 45 signs cards, got {signs_count}"

E = "2026-06"
new_cards = []

def r(q, a, expl, pg, tags, quiz):
    """Add a recall card with the given quiz spec."""
    global new_cards
    nid = f"signs-{len(new_cards) + 49:03d}"
    assert nid not in existing_ids, f"ID collision: {nid}"
    c = {"id": nid, "topic": "signs", "kind": "recall",
         "question": q, "answer": a, "explanation": expl,
         "cite": {"edition": E, "page": pg}, "tags": tags, "quiz": quiz}
    new_cards.append(c)

# ---- Sign colors (6 cards: 4 MC, 2 TF) ----
r("What do red signs on the road generally tell you?",
  "Red signs prohibit a movement or command you to stop.",
  "Red is used for regulatory signs that require immediate action: STOP, YIELD, DO NOT ENTER, WRONG WAY. A red circle with a slash means the action shown is forbidden.",
  56, ["red", "color", "regulatory"],
  {"type": "mc", "options": ["Prohibit an action or command you to stop", "Warn of a hazard ahead", "Provide directions to services", "Mark a construction zone"], "correct": 0})

r("What do yellow or yellow-green signs indicate?",
  "A general warning about road conditions, hazards, or school and pedestrian areas.",
  "Yellow is used for permanent warning signs like curves and intersections. Yellow-green is a higher-visibility fluorescent version for pedestrian, bicycle, and school zone warnings.",
  56, ["yellow", "color", "warning"],
  {"type": "tf", "statement": "Yellow-green fluorescent signs are used for school zone and pedestrian crossing warnings.", "answer": True})

r("What should you expect when you see an orange sign?",
  "Construction or work zone ahead. Slow down and watch for workers and equipment.",
  "Orange signs with black letters are used exclusively in construction and maintenance work zones. The fine for speeding in a work zone with workers present is 300 dollars.",
  56, ["orange", "color", "construction"],
  {"type": "mc", "options": ["Construction or work zone ahead", "A detour route for trucks", "A recreational area ahead", "A road closed to all traffic"], "correct": 0})

r("What does a green sign tell you about?",
  "Guidance and information, including exit distances, city names, street names, and bicycle routes.",
  "Green signs provide directional guidance. They show distances to cities, mark interstate interchanges, and indicate street or route names. Green is never used for warnings or prohibitions.",
  56, ["green", "color", "guide"],
  {"type": "tf", "statement": "Green signs provide guidance and information, such as distances to cities and exit names.", "answer": True})

r("What kind of information do blue signs provide?",
  "Motorist services such as gas, food, lodging, hospitals, and rest areas.",
  "Blue signs direct you to services for travelers. They are informational, not regulatory. Common examples include REST AREA, HOSPITAL, and road and weather information signs.",
  65, ["blue", "color", "services"],
  {"type": "mc", "options": ["Locations of services like gas, food, and hospitals", "Scenic routes and historic sites", "Traffic regulations you must obey", "Construction detours ahead"], "correct": 0})

r("What do brown signs point you toward?",
  "Historic, cultural, or recreational sites such as state parks and points of interest.",
  "Brown signs highlight destinations for tourism and recreation. They are informational and appear along highways to guide travelers to landmarks, parks, and historic sites.",
  64, ["brown", "color", "recreation"],
  {"type": "tf", "statement": "Brown signs mark historic sites, state parks, and recreational areas.", "answer": True})

# ---- Sign shapes (6 cards: 4 MC, 2 TF) ----
r("What does the eight-sided octagon shape always mean on a road sign?",
  "Stop. The octagon is used only for STOP signs.",
  "The octagon is reserved exclusively for the STOP sign. Even if the letters are faded or the sign is viewed from behind, the eight-sided shape tells you to stop.",
  56, ["octagon", "shape", "stop"],
  {"type": "mc", "options": ["You must come to a complete stop", "You must yield to cross traffic", "A school zone is ahead", "The road ends ahead"], "correct": 0})

r("What does a triangular-shaped sign always indicate?",
  "Yield. You must slow down and give the right of way.",
  "The downward-pointing triangle is used only for YIELD signs. Like the octagon for STOP, the triangle shape lets you recognize the sign even from a distance or if the lettering is worn.",
  56, ["triangle", "shape", "yield"],
  {"type": "tf", "statement": "A triangle-shaped road sign always means yield.", "answer": True})

r("What do diamond-shaped signs warn you about?",
  "Hazards ahead. Most warning signs are diamond-shaped.",
  "Diamond-shaped signs are used for warning signs such as curve, intersection, and slippery road warnings. They are typically yellow or orange. A diamond is never used for regulatory or guide signs.",
  56, ["diamond", "shape", "warning"],
  {"type": "mc", "options": ["A hazard or road condition ahead", "A speed limit change", "An upcoming exit number", "A rest area ahead"], "correct": 0})

r("What kind of signs use a rectangular shape?",
  "Regulatory, guide, and information signs.",
  "Rectangular signs serve many purposes: speed limits, lane-use instructions, destination distances, and route markers. The shape itself does not indicate one specific meaning, but rectangle signs are never warning signs.",
  56, ["rectangle", "shape"],
  {"type": "tf", "statement": "Rectangular signs can serve as regulatory, guide, or information signs.", "answer": True})

r("What does a pentagon-shaped sign indicate?",
  "A school zone or school crossing area ahead.",
  "The pentagon shape is used exclusively for school-related warning signs. It is always accompanied by a school symbol or the word SCHOOL on a yellow or fluorescent yellow-green background.",
  56, ["pentagon", "shape", "school"],
  {"type": "mc", "options": ["A school zone or school crossing", "A county road marker", "A recreational area", "A pedestrian bridge ahead"], "correct": 0})

r("What kind of crossing does a circular sign warn you about?",
  "A railroad crossing. The round shape is used for advance warning of a railroad crossing ahead.",
  "The circular yellow sign with a black X and the letters RR warns you that a railroad crossing is coming up. It is a warning sign, not a regulatory sign. The crossbuck at the crossing itself is X-shaped, not circular.",
  56, ["circle", "shape", "railroad"],
  {"type": "mc", "options": ["A railroad crossing ahead", "A roundabout ahead", "A traffic circle ahead", "A no-entry zone"], "correct": 0})

# ---- Sign categories (5 cards: 3 MC, 2 TF) ----
r("How can you tell a regulatory sign apart from other sign types?",
  "Regulatory signs are usually white rectangles with black lettering, or red-and-white designs. They state the law.",
  "Regulatory signs like STOP, YIELD, SPEED LIMIT, and DO NOT ENTER tell you what you must or must not do. Disobeying them can result in a citation and fine. They are typically white, black, red, or a combination.",
  57, ["regulatory", "category"],
  {"type": "mc", "options": ["They are usually white or red and state a legal requirement", "They are always diamond-shaped and yellow", "They have green backgrounds and direct you to exits", "They are orange and warn of construction ahead"], "correct": 0})

r("What is the purpose of warning signs?",
  "To alert you to possible hazards ahead so you can slow down or take other precautions.",
  "Warning signs give you time to react. Most are yellow diamond-shaped signs showing a symbol of the hazard, such as a curve, intersection, or pedestrian crossing. They do not create a legal rule themselves, but ignoring one can still be unsafe driving.",
  56, ["warning", "category"],
  {"type": "mc", "options": ["Alert you to hazards ahead", "Tell you the speed limit", "Direct you to the nearest hospital", "Identify state highway routes"], "correct": 0})

r("What colors and shapes are construction and work zone signs?",
  "Orange with black letters and symbols, often diamond-shaped or rectangular.",
  "Construction signs are always orange to be distinct from permanent yellow warnings. They warn of lane closures, detours, flaggers, and workers. Always slow down in work zones.",
  64, ["construction", "orange", "category"],
  {"type": "tf", "statement": "Construction and work zone signs are orange with black letters.", "answer": True})

r("What do green guide signs on the highway tell you?",
  "Distances to upcoming cities, exit numbers, and the names of intersecting routes.",
  "Guide signs on highways use green backgrounds with white lettering. They are placed in advance of exits and interchanges so you can plan your lane position and prepare to exit safely.",
  65, ["guide", "green", "category"],
  {"type": "mc", "options": ["Distances to cities and exit information", "Speed limits and passing rules", "Road hazards ahead", "Services like gas and food"], "correct": 0})

r("Where would you typically see a blue sign?",
  "Along highways and interstates, directing you to motorist services such as food, fuel, lodging, and hospitals.",
  "Blue service signs are placed on the main highway in advance of exits where those services are available. They use white symbols and lettering on a blue background and are not regulatory.",
  65, ["blue", "services", "category"],
  {"type": "tf", "statement": "Blue signs along highways direct you to motorist services like gas, food, and hospitals.", "answer": True})

# ---- Traffic signal meanings (6 cards: 4 MC, 2 TF) ----
r("What must you do at a steady red traffic light?",
  "Come to a complete stop at the stop line, crosswalk, or intersection. Wait for the light to turn green.",
  "A steady red light means stop. You may make a right turn on red after stopping if no sign prohibits it and the way is clear. A left turn on red from a one-way street onto another one-way street is also allowed after stopping.",
  66, ["red-light", "signal"],
  {"type": "mc", "options": ["Come to a complete stop and wait for green", "Slow down and proceed with caution", "Stop only if pedestrians are present", "Proceed through if no traffic is visible"], "correct": 0})

r("How should you treat a flashing red traffic light?",
  "Treat it like a stop sign. Come to a complete stop, yield, then proceed when the intersection is clear.",
  "A flashing red light means the same as a STOP sign. Come to a full stop, yield to vehicles and pedestrians who arrived first, and go only when the intersection is clear.",
  66, ["flashing-red", "signal"],
  {"type": "tf", "statement": "A flashing red traffic light means you must stop completely and then proceed when the intersection is clear.", "answer": True})

r("What does a steady yellow traffic light tell you?",
  "The signal is about to turn red. Stop if you can do so safely, otherwise proceed through with caution.",
  "A yellow light means caution. The red light follows immediately. Do not speed up to beat the light. If you are already in the intersection waiting to turn left, complete the turn when it is safe.",
  66, ["yellow-light", "signal"],
  {"type": "mc", "options": ["The light is about to turn red; stop if safe", "Speed up to clear the intersection", "The intersection is closed", "Proceed normally without slowing"], "correct": 0})

r("What does a flashing yellow arrow mean at an intersection?",
  "Proceed with caution. Yield to oncoming vehicles and pedestrians already in the intersection.",
  "A flashing yellow arrow means you may turn in the direction of the arrow after yielding. Unlike a green arrow, your turn is not protected. You must wait for a safe gap in oncoming traffic.",
  67, ["flashing-yellow-arrow", "signal"],
  {"type": "tf", "statement": "A flashing yellow arrow means you may turn after yielding to oncoming traffic and pedestrians.", "answer": True})

r("What does a green arrow at a traffic signal mean?",
  "You can safely turn in the direction of the arrow. Your turn is protected from conflicting traffic.",
  "A green arrow means oncoming and crossing traffic is stopped. You may turn without yielding, though you should still watch for pedestrians and drivers who may not obey their signal.",
  67, ["green-arrow", "signal"],
  {"type": "mc", "options": ["You can turn in the arrow's direction with protection", "You must stop and then turn", "You must yield before turning", "The arrow indicates a lane change ahead"], "correct": 0})

r("What should you do when a traffic signal is not functioning?",
  "Treat the intersection like an uncontrolled intersection. Yield and proceed with caution.",
  "When traffic signals are dark, all drivers must treat the intersection as uncontrolled. The driver on the left yields to the driver on the right. If the intersection has four-way stop signs as backup, follow those.",
  65, ["dark-signal", "signal"],
  {"type": "mc", "options": ["Treat it as an uncontrolled intersection and yield", "Proceed through at full speed", "Treat it as a four-way stop at all times", "Wait for a police officer to arrive"], "correct": 0})

# ---- Pedestrian signals (3 cards: 2 MC, 1 TF) ----
r("What should a pedestrian do when the Walk signal is visible?",
  "Look to see if it is safe to cross, then proceed across the road.",
  "Pedestrians must obey pedestrian signals. The Walk signal means the pedestrian may cross, but they should still check for turning vehicles before entering the roadway. Once in the intersection, a pedestrian may continue to the other side.",
  67, ["walk-signal", "pedestrian"],
  {"type": "mc", "options": ["Look for safety then cross the road", "Run across immediately", "Wait for the next cycle", "Cross only if no vehicles are visible"], "correct": 0})

r("What does a flashing Don't Walk signal mean for pedestrians?",
  "Pedestrians should not begin to cross. Those already in the intersection may continue walking to the other side at a normal pace.",
  "A flashing raised hand or Don't Walk signal warns that the light is about to change. Do not start crossing. If you are already crossing, continue to the other side at a normal pace — do not stop or turn back.",
  67, ["dont-walk", "pedestrian"],
  {"type": "tf", "statement": "When the Don't Walk signal is flashing, pedestrians already in the intersection may continue crossing at a normal pace.", "answer": True})

r("What does a steady Don't Walk signal require of pedestrians?",
  "Pedestrians should not attempt to cross. Those already in the intersection should walk to the nearest safe location quickly.",
  "A steady raised hand or Don't Walk signal means do not cross. Pedestrians already crossing must move to the nearest safe location, such as the closest sidewalk or a median refuge, as quickly and safely as possible.",
  67, ["dont-walk-steady", "pedestrian"],
  {"type": "mc", "options": ["Do not cross; move to the nearest safe location if already crossing", "Cross at a normal pace", "Run across before traffic starts moving", "Wait for the next Walk signal and then cross"], "correct": 0})

# ---- Lane-use control signals (3 cards: 2 MC, 1 TF) ----
r("What does a steady downward green arrow above a lane mean?",
  "You are allowed to drive in the lane below the green arrow.",
  "Lane-use control signals manage which lanes are open on freeways and at some intersections. A steady green arrow means the lane is open and you may use it normally.",
  68, ["lane-control", "green-arrow"],
  {"type": "mc", "options": ["You may drive in that lane", "The lane is about to close", "You must exit the lane immediately", "The lane is for buses only"], "correct": 0})

r("What does a steady red X above a lane indicate?",
  "You cannot drive in that lane.",
  "A red X means the lane is closed to traffic. You must not occupy it. This signal is often used on freeways to close a lane for construction or during rush hour in the opposite direction.",
  68, ["lane-control", "red-x"],
  {"type": "tf", "statement": "A steady red X above a freeway lane means you must not drive in that lane.", "answer": True})

r("What does a steady yellow X above a lane tell you?",
  "Prepare to move safely into another lane because the lane will soon close.",
  "The yellow X warns that the lane is about to be closed. Begin changing lanes as soon as it is safe. A red X will follow, and you must be out of the lane by then.",
  68, ["lane-control", "yellow-x"],
  {"type": "mc", "options": ["Move to another lane; the lane is about to close", "Speed up to clear the lane", "The lane is open for left turns only", "The lane is reserved for high-occupancy vehicles"], "correct": 0})

# ---- Ramp meters (2 cards: 1 MC, 1 TF) ----
r("What are ramp meters and what do they do?",
  "Signal lights on freeway entrance ramps that control how many vehicles merge onto the highway at a time.",
  "Ramp meters use red, yellow, and green lights like traffic signals. Only one car may proceed each time the light turns green. They help prevent congestion by spacing out vehicles entering the freeway.",
  68, ["ramp-meter"],
  {"type": "mc", "options": ["Lights on entrance ramps that control merging traffic flow", "Speed limit signs on freeway on-ramps", "Cameras that record license plates", "Sensors that weigh commercial vehicles"], "correct": 0})

r("How many cars may proceed each time a ramp meter light turns green?",
  "One car per green light.",
  "When ramp meters are active, you must take turns entering the highway. Only one vehicle proceeds per green. Alternating between lanes is unnecessary since each lane has its own signal.",
  68, ["ramp-meter", "one-car"],
  {"type": "tf", "statement": "Only one car may proceed each time a ramp meter light turns green.", "answer": True})

# ---- Pavement markings (6 cards: 4 MC, 2 TF) ----
r("What do yellow center lines separate on a roadway?",
  "Traffic moving in opposite directions.",
  "Yellow lines always divide opposing traffic flows. A solid yellow line means no passing. Dashed yellow lines allow passing when safe. Double solid yellow lines prohibit passing from either direction.",
  69, ["yellow-lines", "pavement"],
  {"type": "mc", "options": ["Traffic moving in opposite directions", "Traffic moving in the same direction", "Bicycle lanes from vehicle lanes", "Freeway lanes from exit lanes"], "correct": 0})

r("What do white lines separate on a roadway?",
  "Traffic lanes moving in the same direction.",
  "White lines divide lanes traveling the same way. Dashed white lines allow lane changes. Solid white lines discourage lane changes. Double solid white lines mean lane changes are prohibited.",
  69, ["white-lines", "pavement"],
  {"type": "tf", "statement": "White lines separate lanes of traffic traveling in the same direction.", "answer": True})

r("What does a solid white line across your lane at an intersection mark?",
  "The stop line. You must stop behind it at a red light or stop sign.",
  "Solid white lines painted across the pavement at intersections mark where you must stop. They are found before crosswalks and traffic signals. Stop with your front bumper behind the line.",
  69, ["stop-line", "pavement"],
  {"type": "mc", "options": ["Where you must stop at a signal or sign", "The beginning of a passing zone", "The edge of a bicycle lane", "A lane that permits parking"], "correct": 0})

r("What do the letters RR and an X painted on the pavement warn about?",
  "A railroad crossing ahead. Prepare to stop if a train is coming.",
  "Railroad pavement markings include a large X and the letters RR painted in front of the crossing, along with a stop line. These markings warn drivers that tracks cross the road ahead.",
  59, ["railroad", "pavement"],
  {"type": "tf", "statement": "Pavement markings with an X and the letters RR indicate a railroad crossing ahead.", "answer": True})

r("What does a solid yellow line on your side of the center line mean?",
  "You must not pass. Passing is prohibited.",
  "A solid yellow line on your side means no passing. If the opposite side has dashed yellow lines, oncoming traffic may pass when safe, but you cannot. A double solid center line prohibits passing for both directions.",
  69, ["solid-yellow", "pavement", "passing"],
  {"type": "mc", "options": ["You must not pass from your direction", "You may pass when traffic is clear", "Passing is allowed only for trucks", "The road is one way only"], "correct": 0})

r("What does a center turn lane with parallel solid and dashed yellow lines allow?",
  "Vehicles traveling in either direction may use the lane to make left turns.",
  "A center left-turn lane is marked by parallel yellow lines — solid and dashed — and sometimes white arrows on the pavement. It is shared by traffic from both directions for left turns only. You must not use it to pass or travel.",
  71, ["center-turn-lane", "pavement"],
  {"type": "mc", "options": ["Both directions use it for left turns only", "Only your direction uses it for left turns", "It is a passing lane for both directions", "It is reserved for emergency vehicles"], "correct": 0})

# ---- Traffic officers (2 cards: 1 MC, 1 TF) ----
r("When a law enforcement officer is directing traffic, which instruction should you follow?",
  "The officer's hand signals, even if they differ from traffic lights, signs, or pavement markings.",
  "When an officer is present directing traffic, you must obey their hand signals over any other traffic control device. An officer signaling you to stop typically holds up one hand with the palm facing your vehicle.",
  71, ["traffic-officer", "hand-signals"],
  {"type": "mc", "options": ["The officer's hand signals", "The traffic lights at the intersection", "The posted speed limit sign", "The pavement markings on the road"], "correct": 0})

r("How does a traffic officer typically signal drivers to stop?",
  "By holding up one hand with the palm facing the vehicle and giving a long blast on a whistle.",
  "Officers use standardized hand and whistle signals. To stop traffic, they hold up one hand palm-out with a long whistle blast. To start traffic moving, they motion with their hand and give short whistle blasts.",
  71, ["traffic-officer", "stop-signal"],
  {"type": "tf", "statement": "A traffic officer signals drivers to stop by holding up one hand with the palm facing the vehicle.", "answer": True})

# ---- Lane markings continued (1 study-only) ----
r("What is the difference between a broken yellow line and a solid yellow line?",
  "A broken yellow line allows passing; a solid yellow line prohibits passing.",
  "Yellow lines separate opposing traffic. Dashes mean you may pass when safe. A solid line on your side means you cannot pass. The marking always applies to the lane on its side.",
  69, ["broken-yellow", "solid-yellow", "passing"],
  {"type": "mc", "options": ["Broken allows passing; solid prohibits passing", "Solid allows passing; broken prohibits passing", "Both allow passing at different times", "Neither has any passing meaning"], "correct": 0})

assert len(new_cards) == 40, f"Expected 40 cards, got {len(new_cards)}"

# Validate uniqueness
qs = set()
for c in new_cards:
    q = c["question"].lower().replace("?", "").strip()
    assert q not in qs, f"Duplicate question: {c['question']}"
    qs.add(q)
    assert c["quiz"] is not None, f"All recall cards must have quiz; {c['id']} is null"
    if c["quiz"]["type"] == "mc":
        assert len(set(c["quiz"]["options"])) == 4, f"{c['id']} has dup MC options"
        assert c["quiz"]["correct"] in (0,1,2,3), f"{c['id']} bad correct idx"

deck["cards"].extend(new_cards)

with open(DECK_PATH, "w") as f:
    json.dump(deck, f, indent=2)

# Update index
with open(INDEX_PATH, "r") as f:
    index = json.load(f)

entry = index["decks"][0]
signs_total = len([c for c in deck["cards"] if c["topic"] == "signs"])
entry["cardCount"] = len(deck["cards"])
for t in entry["topics"]:
    if t["id"] == "signs":
        t["cards"] = signs_total

with open(INDEX_PATH, "w") as f:
    json.dump(index, f, indent=2)

# Count quiz types
mc_count = sum(1 for c in deck["cards"] if c.get("quiz") and c["quiz"]["type"] == "mc")
tf_count = sum(1 for c in deck["cards"] if c.get("quiz") and c["quiz"]["type"] == "tf")
study_only = sum(1 for c in deck["cards"] if c.get("quiz") is None)

print(f"Done. Deck: {len(deck['cards'])} total, signs={signs_total}")
print(f"MC: {mc_count}, TF: {tf_count}, study-only: {study_only}")
