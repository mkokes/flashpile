#!/usr/bin/env python3
"""Add 49 cards to speed-lanes-intersections topic (ids 007-055).
Covers pp. 26-34. Mix: ~20 TF, ~29 MC (45% TF false)."""
import json, os

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
DECK_PATH = os.path.join(BASE, "src", "data", "decks", "mn-class-d.json")
INDEX_PATH = os.path.join(BASE, "src", "data", "decks", "index.json")

with open(DECK_PATH, "r") as f:
    deck = json.load(f)

existing_ids = {c["id"] for c in deck["cards"]}
TOPIC = "speed-lanes-intersections"
cur = len([c for c in deck["cards"] if c["topic"] == TOPIC])
print(f"Starting: {cur} cards in topic, {len(deck['cards'])} total")
assert cur == 6, f"Expected 6, got {cur}"

E = "2026-06"
new = []
n = 7  # start id

def r(q, a, expl, pg, tags, quiz):
    global n
    nid = f"{TOPIC}-{n:03d}"; n += 1
    assert nid not in existing_ids, f"ID collision: {nid}"
    new.append({"id": nid, "topic": TOPIC, "kind": "recall",
                "question": q, "answer": a, "explanation": expl,
                "cite": {"edition": E, "page": pg}, "tags": tags, "quiz": quiz})

# ===== Default speed limits (p.26) — 4 cards =====
r("What is the default speed limit in a Minnesota alley?",
  "10 miles per hour.",
  "Unless a sign shows a different speed, the default limit in alleys is 10 mph. The other defaults are 30 mph on urban or town roads and 55 mph in all other locations not specifically listed.",
  26, ["speed-limit", "alley"],
  {"type": "mc", "options": ["10 mph", "15 mph", "20 mph", "25 mph"], "correct": 0})

r("What must you do when you see flag persons, barricades, flares, or reflectors on the road?",
  "Slow down and be prepared to stop or follow the directions they indicate.",
  "Flag persons, barricades, flares, and reflectors are traffic-control devices that warn of hazards, construction zones, or emergency scenes. Minnesota law requires you to reduce speed and obey their directions. Failure to do so is a traffic violation.",
  27, ["flag-persons", "barricades", "slow-down"],
  {"type": "tf", "statement": "You must slow down when you see flag persons, barricades, flares, or reflectors on the road.", "answer": True})

r("What is the default speed limit in areas not specified by Minnesota law, including most rural roads?",
  "55 miles per hour.",
  "If a road does not fall under the 10 mph alley or 30 mph urban defaults, the speed limit is 55 mph under ideal conditions. Posted signs may set a different limit, and the basic speed law always applies.",
  26, ["speed-limit", "default"],
  {"type": "mc", "options": ["55 mph", "45 mph", "65 mph", "50 mph"], "correct": 0})

r("What must you do regarding speed in school zones?",
  "Slow down when children are present.",
  "The law requires reduced speed in school zones when children are present, not just during school hours. In work or construction zones, you must also slow down and drive with care regardless of whether workers are visible.",
  26, ["school-zone", "speed"],
  {"type": "tf", "statement": "You must slow down in a school zone only during school hours.", "answer": False})

# ===== Speed fines + penalties (pp. 26-27) — 4 cards =====
r("What extra penalty applies if you drive 20 mph or more over the posted speed limit?",
  "Additional fines beyond the standard speeding fine.",
  "Minnesota law adds extra fines for excessive speed. Driving 20 mph or more over the limit triggers surcharges on top of the base fine. If you drive over 100 mph, your driving privileges are revoked for at least six months.",
  27, ["speeding", "fines"],
  {"type": "mc", "options": ["Additional fines on top of the standard speeding fine", "A mandatory 30-day license suspension", "A criminal misdemeanor charge", "Community service hours"], "correct": 0})

r("What happens to your driving privileges if you are caught driving over 100 mph in Minnesota?",
  "Your driving privileges are revoked for at least six months.",
  "Driving over 100 mph triggers an automatic revocation of your license for a minimum of six months. This penalty applies regardless of the posted speed limit. You may also face additional fines and court proceedings.",
  27, ["speeding", "100mph", "revocation"],
  {"type": "tf", "statement": "If you drive over 100 mph in Minnesota, your license is revoked for at least six months.", "answer": True})

r("What is the minimum surcharge added to a speeding fine if you fail to slow down for a stopped emergency vehicle?",
  "At least 25 dollars.",
  "When you pass a stopped emergency vehicle with flashing lights, you must slow down. Breaking this law adds a surcharge of at least $25 to your speeding fine, in addition to any other penalties.",
  27, ["emergency-vehicle", "surcharge"],
  {"type": "mc", "options": ["At least $25", "At least $50", "At least $100", "At least $10"], "correct": 0})

r("What happens to your right-of-way privilege if you approach an intersection at an unlawful speed?",
  "You lose the right-of-way privilege.",
  "Right-of-way rules only protect you when you are driving lawfully. If you speed through an intersection, you forfeit the right-of-way and can be held at fault even if the other driver was technically required to yield.",
  26, ["right-of-way", "unlawful-speed"],
  {"type": "tf", "statement": "You keep your right-of-way privilege even if you approach an intersection above the speed limit.", "answer": False})

# ===== Reduced speed conditions (p.27) — 3 cards =====
r("Why must you drive slower on gravel or dirt roads compared to paved roads?",
  "It takes longer to stop and it is easier to skid when turning on loose surfaces.",
  "Gravel and dirt roads offer less traction than concrete or asphalt. Your stopping distance increases significantly, and turning can cause a skid. Always reduce speed and increase following distance on unpaved roads.",
  27, ["gravel", "reduced-speed"],
  {"type": "mc", "options": ["Stopping takes longer and skidding is more likely", "The speed limit is automatically 20 mph lower", "Your tires may overheat on loose surfaces", "Visibility is always worse on gravel"], "correct": 0})

r("What must you slow down for when approaching a curve, hilltop, or railroad crossing?",
  "You must reduce your speed because oncoming hazards may be hidden from view.",
  "Curves, hilltops, and railroad crossings all limit your sight distance. You cannot see what is ahead, so you must slow down enough to stop if an obstacle, stopped vehicle, or train appears. The same applies to narrow or winding roads.",
  27, ["reduced-speed", "curves", "hilltops"],
  {"type": "tf", "statement": "You should slow down when approaching a curve, hilltop, or railroad crossing.", "answer": True})

r("Why does increasing your speed decrease your field of vision?",
  "Higher speed narrows your peripheral awareness and reduces the time you have to scan and react to hazards.",
  "As speed increases, your visual field shrinks and your brain processes less of the roadside detail. Combined with longer stopping distances, this makes faster driving more dangerous even on familiar roads.",
  27, ["speed", "field-of-vision"],
  {"type": "mc", "options": ["Your peripheral vision narrows at higher speeds", "Your windshield fogs up at high speed", "Speed limits are lower in rural areas", "Headlights are less effective on highways"], "correct": 0})

# ===== Signaling + hand signals (p.27) — 3 cards =====
r("How far in advance must you activate your turn signal before turning or changing lanes?",
  "At least 100 feet.",
  "Minnesota law requires signaling at least 100 feet before making a turn or lane change. Continue signaling until you have completed the maneuver. This gives drivers and pedestrians behind you adequate warning.",
  27, ["signaling", "distance"],
  {"type": "mc", "options": ["At least 100 feet", "At least 50 feet", "At least 200 feet", "At least 300 feet"], "correct": 0})

r("When are hand and arm signals allowed as a substitute for turn signals?",
  "During daylight hours only. Do not use hand signals at night.",
  "Hand and arm signals are permitted during the day in addition to or instead of electronic turn signals. At night they cannot be used because other drivers cannot see them. Also avoid hand signals when your vehicle blocks others from seeing your arm.",
  27, ["hand-signals", "daylight"],
  {"type": "tf", "statement": "You may use hand and arm signals instead of turn signals during daylight hours.", "answer": True})

r("What does extending your left arm straight out horizontally signal to other drivers?",
  "A left turn.",
  "Minnesota recognizes three hand signals: left arm straight out for a left turn, left arm bent upward at the elbow for a right turn, and left arm bent downward for stopping. These are the same signals recognized nationally.",
  27, ["hand-signals", "left-turn"],
  {"type": "mc", "options": ["A left turn", "A right turn", "A stop", "A lane change"], "correct": 0})

# ===== Lane discipline (p.27) — 2 cards =====
r("On a multilane road with no lane markings, how many lanes should you use at once?",
  "Stay within a single lane without weaving or straddling lane positions.",
  "Lanes exist whether they are painted or not. You must keep your vehicle within one traffic lane at a time. Weaving between lanes or straddling the boundary is illegal and dangerous.",
  27, ["lane-discipline", "weaving"],
  {"type": "tf", "statement": "You must stay within a single lane even when lane markings are not painted on the road.", "answer": True})

r("When are you allowed to drive on the left side of a wide road?",
  "When passing another vehicle, when the right side is closed for construction, on a three-lane road, on a one-way road, or when moving over for a stopped authorized vehicle.",
  "Minnesota law requires driving on the right side of wide roads. The law lists specific exceptions: passing, construction closures, three-lane roads, one-way streets, and compliance with the Move Over Law.",
  26, ["right-side", "exceptions"],
  {"type": "mc", "options": ["Only for the specific exceptions listed in the law", "Whenever the road is empty", "Only on highways with speed limits above 55 mph", "Anytime you feel it is safer"], "correct": 0})

# ===== Turns (pp. 28-30) — 6 cards =====
r("Why should you keep your wheels straight while waiting to turn at an intersection?",
  "If your vehicle is struck from behind, you are less likely to be pushed into oncoming traffic.",
  "With wheels pointed straight, a rear-end collision pushes you forward rather than into opposing lanes. Keep your foot on the brake and your wheels straight until you actually begin the turn.",
  28, ["turn", "wheels-straight"],
  {"type": "mc", "options": ["You are less likely to be pushed into oncoming traffic if hit from behind", "It prevents tire wear on the road surface", "It helps your turn signal stay visible", "It makes steering easier when the light changes"], "correct": 0})

r("When waiting to make a left turn at a green light with oncoming traffic, where should you position your vehicle?",
  "In the intersection with your body even with the curb line. You may need to complete the turn when the light changes to yellow.",
  "Position your car so your body is even with the curb line of the cross street. This places you fully in the intersection and ready to complete the turn when oncoming traffic clears, even if the light turns yellow or red.",
  28, ["left-turn", "positioning"],
  {"type": "tf", "statement": "When waiting to turn left at a green light, you should position your vehicle with your body even with the curb line.", "answer": True})

r("What three things must you do before making a right turn on a red light?",
  "Come to a complete stop, check for a No Turn on Red sign, and check for pedestrians and traffic in all directions.",
  "Right on red is legal at most intersections. Stop fully behind the stop line. Confirm no sign prohibits it. Look for pedestrians, cyclists, and oncoming vehicles making left turns. Proceed only when your path is completely clear.",
  28, ["right-on-red", "procedure"],
  {"type": "mc", "options": ["Stop completely, check for signs, check for pedestrians and traffic", "Slow to 10 mph and proceed if clear", "Stop only if the crosswalk is occupied", "Treat it like a green light after stopping once"], "correct": 0})

r("When is a left turn on a red light legal in Minnesota?",
  "When turning from a one-way street onto another one-way street, after coming to a complete stop and yielding.",
  "Left turns on red are only allowed from one-way streets onto one-way cross streets. The intersection must be clear, you must yield to pedestrians and vehicles, and traffic must be permitted to travel in the direction you are turning.",
  28, ["left-on-red", "one-way"],
  {"type": "tf", "statement": "You may turn left on a red light from a one-way street onto another one-way street after stopping and yielding.", "answer": True})

r("If there are multiple turn lanes marked at an intersection, what rule must you follow?",
  "Stay in your lane throughout the entire turn. Do not drift into the adjacent turn lane.",
  "Multiple turn lanes have signs or pavement markings. Once you enter a turn lane, you must remain in that same lane through the entire turn. Changing lanes mid-turn can cause a collision with the vehicle turning beside you.",
  30, ["multiple-turn-lanes", "stay-in-lane"],
  {"type": "mc", "options": ["Stay in your lane through the entire turn", "You may change lanes during the turn if needed", "Only the inside lane must stay in its lane", "Merge into the farthest lane after completing the turn"], "correct": 0})

r("What should you do if the car ahead of you is signaling for a left turn?",
  "Slow down and prepare to stop.",
  "When the vehicle ahead is waiting to turn left, it must yield to oncoming traffic. You may need to stop behind it. Do not attempt to pass on the right unless there is a full lane and it is safe to do so.",
  28, ["left-turn", "car-ahead"],
  {"type": "tf", "statement": "If the vehicle ahead signals a left turn, you should slow down and prepare to stop.", "answer": True})

# ===== Roundabouts (pp. 30-31) — 6 cards =====
r("What must you do before entering a multi-lane roundabout?",
  "Choose the correct lane based on your intended exit, slow down, and yield to vehicles already in the roundabout.",
  "For multi-lane roundabouts, lane choice depends on where you plan to exit. Signs before the roundabout show which lanes serve which exits. Once you choose your lane, you must stay in it throughout the roundabout.",
  30, ["roundabout", "multi-lane"],
  {"type": "mc", "options": ["Choose the correct lane before entering, then stay in it", "Enter any lane and change as needed inside", "Stop and wait for the roundabout to empty", "Use the left lane for any exit"], "correct": 0})

r("Which direction must you drive within a roundabout?",
  "Counterclockwise until you reach your exit.",
  "All vehicles in a roundabout travel counterclockwise around the central island. You must not stop, pass, or change lanes inside the roundabout. When your exit approaches, signal right and exit smoothly.",
  30, ["roundabout", "direction"],
  {"type": "tf", "statement": "Vehicles in a roundabout must drive counterclockwise.", "answer": True})

r("What should you do if an emergency vehicle approaches while you are inside a roundabout?",
  "Exit the roundabout immediately, then pull over and stop.",
  "Do not stop inside the roundabout for an emergency vehicle. Exit at the next available exit, then pull to the side and stop as you normally would. Stopping inside the roundabout blocks traffic and creates a hazard.",
  30, ["roundabout", "emergency-vehicle"],
  {"type": "mc", "options": ["Exit immediately, then pull over and stop", "Stop inside the roundabout", "Speed up to clear the roundabout faster", "Continue to your intended exit at normal speed"], "correct": 0})

r("What special rule applies to vehicles longer than 40 feet or wider than 10 feet in a roundabout?",
  "They may deviate from the marked lane as needed to navigate the roundabout, while exercising caution.",
  "Large vehicles like semi-trucks and buses may need extra space to turn in a roundabout. The law allows them to use more than one lane as needed, but they must watch for other traffic and proceed carefully.",
  30, ["roundabout", "large-vehicles"],
  {"type": "tf", "statement": "A vehicle longer than 40 feet may cross lane lines within a roundabout to complete its turn.", "answer": True})

r("In a multi-lane roundabout, who yields when two large vehicles approach at the same time?",
  "The driver on the right must yield to the vehicle on the left, reducing speed or stopping if necessary.",
  "Large vehicles in roundabouts are given extra maneuvering room. When two large vehicles approach a multi-lane roundabout simultaneously, the normal roundabout yield rule is reversed: the right-hand driver yields to the left-hand driver to avoid collision.",
  30, ["roundabout", "large-vehicles", "yield"],
  {"type": "mc", "options": ["The driver on the right yields to the left", "The driver on the left yields to the right", "Both stop and take turns", "The larger vehicle always goes first"], "correct": 0})

r("Why must you yield to pedestrians and bicyclists when approaching a roundabout?",
  "They may be crossing the road at the roundabout entry or exit, and you must yield to them.",
  "Roundabouts have crosswalks at each entry and exit point. Pedestrians and bicyclists have the right of way at these crosswalks. Always scan for them before entering and when preparing to exit.",
  30, ["roundabout", "pedestrians"],
  {"type": "tf", "statement": "You must yield to pedestrians and bicyclists at roundabout crosswalks.", "answer": True})

# ===== J-turns + divided highways (p.32) — 4 cards =====
r("What is the correct procedure at a J-turn intersection on a divided highway?",
  "Come to a complete stop, turn right onto the highway, then enter the left-turn lane leading to the median opening and complete a U-turn.",
  "J-turns eliminate dangerous left turns onto divided highways. From the side street, you always turn right first, then use the designated median crossover ahead to make a U-turn and travel in your intended direction.",
  32, ["j-turn", "procedure"],
  {"type": "mc", "options": ["Turn right, then U-turn at the median crossover", "Turn left directly across the highway", "Wait for a green arrow to turn left", "Cross the highway straight across"], "correct": 0})

r("When making the initial right turn at a J-turn, what maneuver can you do to minimize time in the through lanes?",
  "Cross both through lanes and move into the left-turn lane in one motion when it is safe.",
  "After stopping, you may cross all lanes of the divided highway at once and enter the left-turn lane that leads to the median opening. This keeps you from lingering in the through lanes. At the U-turn, you must yield to oncoming traffic.",
  32, ["j-turn", "crossing"],
  {"type": "tf", "statement": "At a J-turn, you may cross both highway lanes and enter the left-turn lane in one continuous motion.", "answer": True})

r("How should you cross a rural divided highway when there is a wide median between the two roadways?",
  "Cross the first half and wait in the median, staying to the right, until it is safe to cross the second half.",
  "Wide medians on rural divided highways provide a waiting area. Cross one direction of traffic, stop in the median to the right of center, and wait for a gap in the opposite direction before completing the crossing. If no traffic is present, you may cross both sides in one motion.",
  32, ["divided-highway", "crossing"],
  {"type": "mc", "options": ["Cross one half, wait in the median, then cross the other half", "Cross all lanes at once regardless of traffic", "Only cross at signalized intersections", "Turn right and make a U-turn downstream"], "correct": 0})

r("When turning left onto a divided highway, what must you ensure about oncoming traffic?",
  "There must be enough space so you do not impede oncoming vehicles as you accelerate up to speed.",
  "After turning left across a divided highway, your vehicle needs time to reach traffic speed. Make sure oncoming vehicles are far enough away that you will not force them to brake or swerve as you accelerate.",
  32, ["divided-highway", "left-turn"],
  {"type": "tf", "statement": "When turning left onto a divided highway, you must leave enough space for oncoming traffic so you do not impede them.", "answer": True})

# ===== U-turns (p.33) — 3 cards =====
r("Where are U-turns absolutely prohibited regardless of visibility?",
  "On interstate freeways.",
  "U-turns are never allowed on interstate freeways. They are also illegal near hilltops and on curves where the sight distance is less than 1,000 feet. 'No U-Turn' signs indicate other prohibited locations.",
  33, ["u-turn", "interstate"],
  {"type": "mc", "options": ["On interstate freeways", "On any road with a speed limit above 45 mph", "Within city limits", "On roads with more than two lanes"], "correct": 0})

r("On a multi-lane road, what can a driver do if the turning radius is too tight for a standard U-turn?",
  "Turn into the farthest lane and temporarily use the shoulder to complete the maneuver.",
  "When a standard U-turn cannot be made from the leftmost lane because the road is too narrow, the law allows using the farthest lane and the shoulder to complete the turn, as long as it is done safely and without disrupting other traffic.",
  33, ["u-turn", "shoulder"],
  {"type": "tf", "statement": "On a multi-lane road, you may temporarily use the shoulder to complete a U-turn if necessary.", "answer": True})

r("What is the general rule for when you may make a U-turn?",
  "Only when you can do so without disrupting other traffic, and not where signs or laws prohibit it.",
  "U-turns are legal by default unless a sign, law, or safety condition prohibits them. You must have adequate sight distance and must not force other drivers to slow down or stop. Never assume a U-turn is safe just because no sign bans it.",
  33, ["u-turn", "general-rule"],
  {"type": "mc", "options": ["Only when you can do so without disrupting traffic", "Anytime, as long as you use your turn signal", "Only at signalized intersections", "Only during daylight hours"], "correct": 0})

# ===== Right-hand lane travel (p.33) — 3 cards =====
r("When driving slowly enough to create a traffic hazard on a single-lane road, where must you drive?",
  "As close as possible to the right-hand curb or edge of the road.",
  "If your speed is so low that other vehicles back up behind you, you must move as far right as practical to allow them to pass. This applies even if you are driving at the minimum speed limit.",
  33, ["right-lane", "slow-vehicles"],
  {"type": "mc", "options": ["As close as possible to the right curb or edge", "In the center of the lane to discourage passing", "On the shoulder with hazard lights on", "In the left lane to let faster traffic pass on the right"], "correct": 0})

r("On a multilane highway, which lane should you normally drive in?",
  "The right-hand lane, unless you are passing, turning left, or exiting on the left.",
  "Keep-right laws require driving in the right lane when it is available. Move left only to pass, prepare for a left turn or left-side exit, or when directed by an officer or traffic device. Emergency vehicles on duty are also exempt.",
  33, ["right-lane", "keep-right"],
  {"type": "tf", "statement": "On a multilane highway, you should normally drive in the right-hand lane.", "answer": True})

r("Which of these is NOT a valid exception to the keep-right rule on a multilane highway?",
  "Driving at or below the speed limit in the left lane to control the speed of traffic.",
  "The keep-right rule allows left-lane use for passing, left turns, left-side exits, emergency vehicles, and following officer directions. You may not cruise in the left lane, even at the speed limit, if a faster vehicle approaches from behind.",
  33, ["right-lane", "exceptions"],
  {"type": "mc", "options": ["Cruising in the left lane at the speed limit to control traffic", "Preparing for a left turn or left-side exit", "Overtaking and passing another vehicle", "Following a peace officer's direction"], "correct": 0})

# ===== Passing (p.34) — 8 cards =====
r("After passing another vehicle on a two-lane road, when should you return to the right lane?",
  "When you can see the entire vehicle you have just passed in your rearview mirror.",
  "Wait until the passed vehicle fills your rearview mirror before pulling back right. This ensures you have enough clearance. You must also return to the right side before coming within 100 feet of an oncoming vehicle.",
  34, ["passing", "return"],
  {"type": "mc", "options": ["When the passed vehicle is fully visible in your rearview mirror", "Immediately after your front bumper clears the vehicle", "When the passed driver flashes their headlights", "After counting to three"], "correct": 0})

r("How close can you be to an oncoming vehicle when returning to the right lane after passing?",
  "You must return to the right side before coming within 100 feet of an oncoming vehicle.",
  "This 100-foot rule ensures you are safely back in your lane well before meeting opposing traffic. If you cannot complete the pass and return within this distance, you must not attempt the pass.",
  34, ["passing", "100-feet"],
  {"type": "tf", "statement": "After passing, you must return to the right lane before coming within 100 feet of oncoming traffic.", "answer": True})

r("What is the minimum sight distance you must have ahead to legally pass on a curve or hill?",
  "At least 700 feet.",
  "You must be able to see clearly for 700 feet ahead before passing on a curve or hill. If your view is blocked within this distance, passing is illegal. This is measured from your position when you begin the passing maneuver.",
  34, ["passing", "sight-distance"],
  {"type": "mc", "options": ["At least 700 feet", "At least 500 feet", "At least 1,000 feet", "At least 300 feet"], "correct": 0})

r("What should you do if another driver is trying to pass you on a two-lane road?",
  "Stay in your own lane and do not increase speed.",
  "When you are being passed, maintain your speed and lane position. Speeding up is illegal and dangerous — it extends the passing distance and could trap the passing driver in the oncoming lane. Let the driver complete the pass safely.",
  34, ["passing", "being-passed"],
  {"type": "tf", "statement": "When another driver is passing you, you must stay in your lane and not speed up.", "answer": True})

r("In which of these locations is passing prohibited?",
  "Within 100 feet of an intersection, underpass, tunnel, or railroad crossing.",
  "Passing is forbidden within 100 feet of intersections, underpasses, tunnels, and railroad crossings. It is also banned on curves or hills with less than 700 feet of visibility, in no-passing zones marked by signs or solid yellow lines, and when meeting oncoming traffic.",
  34, ["passing", "prohibited"],
  {"type": "mc", "options": ["Within 100 feet of an intersection, tunnel, or railroad crossing", "On any straight, flat section of highway", "When the vehicle ahead is traveling under the speed limit", "On roads with paved shoulders"], "correct": 0})

r("Under what condition may you pass another vehicle on the right?",
  "When the vehicle ahead is making or about to make a left turn, or on a road with two or more lanes in your direction.",
  "Passing on the right is only allowed in specific situations: the vehicle ahead is turning left, the road has multiple lanes in your direction, or you are on a one-way street. You must never pass on the right by driving on the shoulder, in a bicycle lane, or off the pavement.",
  34, ["passing", "on-right"],
  {"type": "tf", "statement": "You may pass on the right by driving on the paved shoulder of the road.", "answer": False})

r("What signals must you use before and after passing another vehicle?",
  "Left turn signal before moving left to pass, and right turn signal before returning to the right lane.",
  "Signal your intention to leave your lane and to return to it. The left signal warns the driver ahead and any following traffic of your lane change. The right signal tells the passed driver it is safe to resume normal speed.",
  34, ["passing", "signals"],
  {"type": "mc", "options": ["Left signal before passing, right signal before returning", "Hazard lights before and after passing", "Right signal before passing, left signal after", "Headlight flash before and horn after"], "correct": 0})

r("What do double solid yellow lines in the center of the road mean for passing?",
  "No passing is allowed from either direction.",
  "Double solid yellow lines mean the no-passing restriction applies to both directions of traffic. You must not cross these lines for any reason except to enter a driveway or to pass a bicyclist when it is safe to do so.",
  34, ["passing", "double-yellow"],
  {"type": "tf", "statement": "Double solid yellow center lines prohibit passing in both directions.", "answer": True})

# ===== Backing up (p.34) — 3 cards =====
r("Where is backing up never permitted except for emergency vehicles on duty?",
  "On freeways or expressways.",
  "Backing up on freeways or expressways is strictly prohibited, with the only exception being emergency vehicles actively on duty. Backing up on any public road can result in a charge of reckless or careless driving.",
  34, ["backing-up", "freeway"],
  {"type": "mc", "options": ["On freeways or expressways", "On residential streets", "In parking lots", "On rural gravel roads"], "correct": 0})

r("What is the correct procedure when backing out of a driveway onto a public road?",
  "Back into the nearest traffic lane and drive forward from there. Never back into or across lanes of traffic unless you are certain it is safe.",
  "When leaving a driveway, back only as far as the nearest lane, then shift to drive and continue forward. Backing across multiple lanes is dangerous because oncoming drivers do not expect a vehicle moving in reverse across their path.",
  34, ["backing-up", "driveway"],
  {"type": "tf", "statement": "When backing out of a driveway onto a public road, you should back all the way into the farthest lane before driving forward.", "answer": False})

r("Before backing up, what should you do to ensure the area behind your vehicle is clear?",
  "Walk around your vehicle to check for obstacles, then continue looking out the rear window while backing.",
  "Walk around to check for children, pets, toys, or objects that may not be visible from the driver's seat. While backing, look over your shoulder out the rear window — do not rely solely on mirrors or a backup camera. Back slowly.",
  35, ["backing-up", "procedure"],
  {"type": "mc", "options": ["Walk around the vehicle first, then look out the rear window while backing", "Check the backup camera only", "Honk twice then back up quickly", "Rely on your side mirrors to scan behind you"], "correct": 0})

# ===== Validate =====
print(f"Generated {len(new)} cards")
qs = set()
for c in new:
    qn = c["question"].lower().replace("?", "").strip()
    for ec in deck["cards"]:
        eq = ec["question"].lower().replace("?", "").strip()
        assert qn != eq, f"Dup with {ec['id']}: {c['question']}"
    assert qn not in qs, f"Internal dup: {c['question']}"
    qs.add(qn)
    qz = c["quiz"]
    if qz["type"] == "mc":
        assert len(set(qz["options"])) == 4, f"{c['id']} dup options"
        assert qz["correct"] in (0,1,2,3)
    elif qz["type"] == "tf":
        assert isinstance(qz["answer"], bool)

deck["cards"].extend(new)
with open(DECK_PATH, "w") as f:
    json.dump(deck, f, indent=2)

with open(INDEX_PATH) as f:
    idx = json.load(f)
e = idx["decks"][0]
tc = len([c for c in deck["cards"] if c["topic"] == TOPIC])
e["cardCount"] = len(deck["cards"])
for t in e["topics"]:
    if t["id"] == TOPIC: t["cards"] = tc
with open(INDEX_PATH, "w") as f:
    json.dump(idx, f, indent=2)

mc = sum(1 for c in deck["cards"] if c.get("quiz") and c["quiz"]["type"] == "mc")
tf = sum(1 for c in deck["cards"] if c.get("quiz") and c["quiz"]["type"] == "tf")
so = sum(1 for c in deck["cards"] if c.get("quiz") is None)
print(f"Done. Topic={tc}, Total={len(deck['cards'])}, MC={mc}, TF={tf}, SO={so}")
