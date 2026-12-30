#!/usr/bin/env python3
"""Add 39 cards to school-bus-emergency-pedestrians topic (ids 007-045).
Covers pp. 41-48 of the manual. Mix: ~15 TF, ~24 MC."""
import json, os

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
DECK_PATH = os.path.join(BASE, "src", "data", "decks", "mn-class-d.json")
INDEX_PATH = os.path.join(BASE, "src", "data", "decks", "index.json")

with open(DECK_PATH, "r") as f:
    deck = json.load(f)

existing_ids = {c["id"] for c in deck["cards"]}
topic = "school-bus-emergency-pedestrians"
current_topic = len([c for c in deck["cards"] if c["topic"] == topic])
print(f"Starting: {current_topic} cards in topic, {len(deck['cards'])} total")
assert current_topic == 6, f"Expected 6, got {current_topic}"

E = "2026-06"
new_cards = []

def r(q, a, expl, pg, tags, quiz):
    nid = f"{topic}-{len(new_cards) + 7:03d}"
    assert nid not in existing_ids, f"ID collision: {nid}"
    new_cards.append({
        "id": nid, "topic": topic, "kind": "recall",
        "question": q, "answer": a, "explanation": expl,
        "cite": {"edition": E, "page": pg}, "tags": tags, "quiz": quiz
    })

# ===== School bus yellow lights (p.41) — 2 cards =====
r("At what distance must a school bus activate its flashing yellow lights in a speed zone over 35 mph?",
  "At least 300 feet before stopping.",
  "Bus drivers activate amber lights at 100 feet in zones of 35 mph or less, and 300 feet in faster zones. These lights warn other drivers that the bus is about to stop. Passing on the right side of a school bus with flashing yellow or red lights is illegal.",
  41, ["school-bus", "yellow-lights", "distance"],
  {"type": "mc", "options": ["At least 300 feet", "At least 100 feet", "At least 500 feet", "At least 200 feet"], "correct": 0})

r("Is it legal to pass a school bus on its right side while its yellow lights are flashing?",
  "No. Passing on the right side of a school bus displaying red or yellow flashing lights is against the law.",
  "The law prohibits passing a school bus on the right when its lights are flashing, regardless of whether the lights are yellow (about to stop) or red (already stopped). This protects children who may be walking along the right side of the bus.",
  41, ["school-bus", "passing", "yellow-lights"],
  {"type": "tf", "statement": "It is legal to pass a school bus on the right side while its yellow lights are flashing.", "answer": False})

# ===== School bus red lights + penalties (p.42) — 4 cards =====
r("What is the minimum fine for a first conviction of failing to stop for a school bus with flashing red lights?",
  "At least 500 dollars, plus loss of driving privileges.",
  "Violating the school bus stop law is a misdemeanor. A conviction carries a minimum fine of $500 and suspension of your driver's license. Law enforcement can arrest you within four hours of the violation based on probable cause.",
  42, ["school-bus", "fine", "penalty"],
  {"type": "mc", "options": ["At least $500", "At least $200", "At least $100", "At least $1,000"], "correct": 0})

r("Within how many hours can a law enforcement officer arrest you for illegally passing a school bus?",
  "Within four hours of the violation, based on probable cause.",
  "This four-hour arrest window allows officers to act on witness reports or video evidence. The same four-hour window applies to failure-to-yield violations for emergency vehicles.",
  42, ["school-bus", "arrest", "penalty"],
  {"type": "tf", "statement": "A police officer can arrest you within four hours of illegally passing a stopped school bus.", "answer": True})

r("On a multilane road that is not divided by a physical barrier, must drivers in all lanes stop for a school bus with flashing red lights?",
  "Yes. All lanes in both directions must stop on a non-divided roadway.",
  "On any undivided road, regardless of the number of lanes, traffic traveling in BOTH directions must stop for a school bus with flashing red lights. The divided-highway exception only applies when there is a physical median or barrier separating opposing traffic.",
  42, ["school-bus", "multilane", "nondivided"],
  {"type": "mc", "options": ["Yes, all lanes in both directions must stop", "No, only the lane closest to the bus must stop", "Yes, but only lanes going the same direction", "No, only school zones require stopping"], "correct": 0})

r("How long must you remain stopped after a school bus stops flashing its red lights?",
  "Until the red lights stop flashing, then proceed with caution.",
  "You must remain stopped and not move until the bus deactivates its flashing red lights and retracts the stop arm. Proceed only when it is safe and watch for children who may still be in the area.",
  42, ["school-bus", "red-lights", "duration"],
  {"type": "tf", "statement": "You may proceed as soon as the school bus retracts its stop arm, even if its red lights are still flashing.", "answer": False})

# ===== Vehicle owner liability + safety patrol (p.43) — 5 cards =====
r("If your car is used to illegally pass a school bus but you were not driving, who is charged?",
  "The driver is charged if you can prove someone else was driving. Otherwise, the owner faces a petty misdemeanor.",
  "Minnesota Statute 169.444 makes the vehicle owner liable for school bus stop-arm violations. If the owner proves another person was driving, that driver is charged instead. When you apply for a license, you certify that you understand the school bus stop law and its penalties.",
  43, ["school-bus", "owner-liability"],
  {"type": "mc", "options": ["The driver is charged if the owner proves who was driving", "The owner is always responsible", "Only the person who filed the complaint can be charged", "No one is charged if the owner wasn't present"], "correct": 0})

r("What must you do when you see a student safety patrol helping schoolmates cross a street?",
  "Come to a complete stop and wait until they have crossed.",
  "You must stop for student safety patrol members and for adult crossing guards displaying a stop sign or flag. Driving through a line of children crossing the road, even without a patrol present, is a misdemeanor. A second violation within a year is a gross misdemeanor.",
  43, ["safety-patrol", "stop"],
  {"type": "tf", "statement": "You must stop for a student safety patrol helping children cross the road.", "answer": True})

r("What is the penalty for a second violation within one year of failing to stop for a school safety patrol?",
  "A gross misdemeanor.",
  "Violating the school safety patrol stop requirement is a misdemeanor on first offense. A second violation within a year elevates to a gross misdemeanor, which carries more severe penalties including potential jail time and larger fines.",
  43, ["safety-patrol", "penalty"],
  {"type": "mc", "options": ["A gross misdemeanor", "A petty misdemeanor", "A felony", "A civil infraction"], "correct": 0})

r("What must you do when stopped by a school bus flagger directing traffic on school property?",
  "Stop and do not proceed until directed by the flagger or a police officer.",
  "School bus flaggers control traffic to allow buses to leave school property safely. You must obey their directions and remain stopped until the flagger or a police officer signals you to proceed.",
  43, ["school-bus-flagger", "stop"],
  {"type": "tf", "statement": "You may proceed past a school bus flagger as soon as the bus has cleared your path.", "answer": False})

r("What do you certify when you sign your Minnesota driver's license application?",
  "That you understand the requirement to stop for a school bus and are aware of the penalties.",
  "When applying for a driver's license, you must sign a certification acknowledging the school bus stop law. This makes you legally accountable for understanding the rules before you even get behind the wheel.",
  43, ["license", "certification", "school-bus"],
  {"type": "mc", "options": ["That you understand the school bus stop law and penalties", "That you have completed driver education", "That you have never received a traffic citation", "That you own a registered vehicle"], "correct": 0})

# ===== Right of way and yielding (p.43) — 5 cards =====
r("At an all-way stop, who must yield when two drivers arrive at the same time?",
  "The driver on the left must yield to the driver on the right.",
  "At intersections with all-way stop signs or flashing red lights, the left-yields-to-right rule applies. This is the same rule that applies at uncontrolled intersections. Always make eye contact with the other driver to confirm they see you.",
  43, ["all-way-stop", "yield"],
  {"type": "mc", "options": ["The driver on the left yields to the right", "The driver on the right yields to the left", "The driver going straight yields", "The larger vehicle goes first"], "correct": 0})

r("When making a left turn at an intersection, who must you yield to?",
  "Vehicles approaching from the opposite direction that are close enough to pose a hazard.",
  "Left-turning drivers must yield to oncoming traffic that is already in the intersection or near enough to create a crash risk. This applies with or without traffic signals. Wait for a safe gap before completing your turn.",
  43, ["left-turn", "yield"],
  {"type": "tf", "statement": "When making a left turn, you must yield to oncoming vehicles that are close enough to be a hazard.", "answer": True})

r("At an uncontrolled T-intersection, who must yield?",
  "The driver who is turning must yield to all cross traffic.",
  "At a T-intersection with no signs or signals, the driver on the road that ends must yield to vehicles on the through road. Cross traffic has the right of way because they are continuing straight and are not required to stop.",
  43, ["t-intersection", "yield"],
  {"type": "mc", "options": ["The driver who is turning yields to cross traffic", "The driver going straight must stop", "Vehicle size determines right of way", "The driver who arrived first goes first"], "correct": 0})

r("When entering a public road from a private driveway or alley, what must you do?",
  "Stop before the crosswalk or sidewalk, then yield to pedestrians and all traffic before proceeding.",
  "You must come to a complete stop when leaving a private driveway, alley, parking lot, or parking ramp to enter a public road. Stop before crossing any sidewalk or crosswalk, check for pedestrians and vehicles, and proceed only when safe.",
  41, ["driveway", "yield", "stop"],
  {"type": "tf", "statement": "When entering a public road from a private driveway, you must stop and yield to pedestrians and traffic.", "answer": True})

r("What must you do when a transit bus or metro mobility bus merges from a bus stop into your lane?",
  "Yield to the bus and let it enter the lane. This also applies to school buses merging after loading or unloading passengers.",
  "Minnesota law requires drivers in the right lane to yield to transit and metro mobility buses merging from a bus stop or shoulder. This includes any school bus using its left turn signal to indicate it is re-entering traffic after a stop.",
  43, ["transit-bus", "yield"],
  {"type": "mc", "options": ["Yield and let the bus enter your lane", "Speed up to pass before it merges", "Honk to warn the bus driver", "Only yield if the bus is larger than your vehicle"], "correct": 0})

# ===== Emergency vehicles (p.44) — 5 cards =====
r("What must you do on a one-way road when an emergency vehicle approaches with lights and siren?",
  "Pull to the nearest side of the road and stop.",
  "On a two-way road, pull to the right and stop. On a one-way road, pull to whichever side is nearest. If you are in an intersection when an emergency vehicle approaches, proceed through the intersection before pulling over. Remain stopped until all emergency vehicles have passed.",
  44, ["emergency-vehicle", "one-way"],
  {"type": "mc", "options": ["Pull to the nearest side and stop", "Pull to the right curb only", "Speed up to clear the way", "Stop in the middle of the road"], "correct": 0})

r("If you are in an intersection when an emergency vehicle approaches with lights and siren, what should you do?",
  "Proceed through the intersection, then pull over and stop.",
  "Do not stop in the middle of an intersection. Clear the intersection first, then pull to the side and stop. Remaining in the intersection can block the emergency vehicle's path and create additional hazards.",
  44, ["emergency-vehicle", "intersection"],
  {"type": "tf", "statement": "When an emergency vehicle approaches while you are in an intersection, you should stop immediately in the intersection.", "answer": False})

r("Do you need to pull over for an emergency vehicle if a physical barrier separates you from it?",
  "No. If a fence, wall, or median separates your lane from the emergency vehicle, you do not need to stop.",
  "The physical-barrier exception recognizes that an emergency vehicle on the opposite side of a divided highway, wall, or fence is not a threat to your lane. You only need to pull over if the emergency vehicle is on your side of the barrier or could enter your path.",
  44, ["emergency-vehicle", "barrier"],
  {"type": "mc", "options": ["No, if a physical barrier separates you from the emergency vehicle", "Yes, you must always pull over for emergency vehicles", "Only if the emergency vehicle is a fire truck", "Only during daylight hours"], "correct": 0})

r("What is the minimum distance you must maintain when following a firefighting vehicle on an emergency run?",
  "At least 500 feet.",
  "Only vehicles on official emergency business are allowed to follow a firefighting vehicle within 500 feet when it is responding to an emergency. Additionally, do not drive over an unprotected fire hose unless directed by an officer or fire official.",
  44, ["firefighting", "following-distance"],
  {"type": "tf", "statement": "You must maintain at least 500 feet of distance when following a firefighting vehicle on an emergency run.", "answer": True})

r("Which types of parked vehicles require you to follow the Move Over Law in Minnesota?",
  "Emergency vehicles, tow trucks, service patrol vehicles, road maintenance, utility, construction, postal, and solid waste vehicles with activated warning lights.",
  "The Move Over Law applies broadly. For any of these vehicles stopped with flashing lights on a road with two or more lanes in your direction, you must move to the farthest lane away. If you cannot change lanes, slow down and pass with caution.",
  44, ["move-over", "parked-vehicles"],
  {"type": "mc", "options": ["All emergency, service, maintenance, utility, postal, and waste vehicles with warning lights", "Only police cars and fire trucks", "Only ambulances and tow trucks", "Only vehicles with Minnesota state plates"], "correct": 0})

# ===== Careless / reckless driving (p.44) — 3 cards =====
r("What is the legal definition of careless driving in Minnesota?",
  "Driving or stopping a vehicle in a way that endangers the lives and safety of people or property.",
  "Careless driving is a broad standard. It includes any driving behavior that creates an unreasonable risk, even if no crash occurs. It is charged as a misdemeanor and tried in court.",
  44, ["careless-driving", "definition"],
  {"type": "mc", "options": ["Driving that endangers people or property", "Driving above the posted speed limit", "Driving without a valid license", "Driving with a blood alcohol content above 0.08"], "correct": 0})

r("How does reckless driving differ from careless driving?",
  "Reckless driving means knowingly disregarding a substantial and unjustifiable risk, including racing.",
  "Reckless driving is a more serious charge than careless driving because it involves conscious disregard of safety. Racing, defined as comparing or contesting speeds whether or not the speed limit is exceeded, is specifically classified as reckless driving.",
  44, ["reckless-driving", "definition"],
  {"type": "tf", "statement": "Racing another vehicle is considered reckless driving, even if both vehicles stay under the speed limit.", "answer": True})

r("What is the minimum safe following distance you must maintain behind another vehicle?",
  "A distance that allows you to stop or turn to avoid a collision, adjusted for weather, traffic, and road conditions.",
  "The law requires a safe following distance without giving a fixed number. The three-second rule (described in Chapter 6) is a practical method: pick a fixed point, and when the vehicle ahead passes it, count three seconds before you reach the same point.",
  44, ["following-distance", "safe"],
  {"type": "mc", "options": ["A distance that allows you to stop or avoid a collision", "At least 100 feet at all times", "Two car lengths regardless of speed", "At least 10 feet for every 10 mph of speed"], "correct": 0})

# ===== Stopped by police (pp. 45-46) — 7 cards =====
r("What is the first thing you should do when you see emergency lights behind you during a traffic stop?",
  "Stay calm, activate your turn signal, and pull to the right shoulder as soon as safely possible.",
  "When pulled over, signal your intention and move to the right shoulder. If on a multi-lane road closer to the left shoulder and there is a full lane to park, you may move left. Avoid stopping on bridges, curves, or within the travel lane.",
  45, ["traffic-stop", "procedure"],
  {"type": "mc", "options": ["Signal and pull to the right shoulder safely", "Stop immediately in your lane", "Speed up and find a well-lit parking lot", "Turn off your engine and exit the vehicle"], "correct": 0})

r("What should you do with your hands during a traffic stop?",
  "Keep them on the steering wheel so they are easily visible to the officer.",
  "Keeping your hands visible helps the officer see that you are not reaching for a weapon. If you need to retrieve documents, tell the officer where they are located before reaching for them. Do not make sudden movements.",
  45, ["traffic-stop", "hands"],
  {"type": "tf", "statement": "During a traffic stop, you should keep your hands on the steering wheel so the officer can see them.", "answer": True})

r("If you have a firearm in your vehicle during a traffic stop, what should you do?",
  "Inform the officer immediately while keeping your hands on the steering wheel. Do not reach for the firearm.",
  "When the officer first approaches, tell them you have a firearm and where it is located. The officer may take possession of it for safety reasons until the stop is complete. Never reach for the weapon or make sudden movements.",
  45, ["traffic-stop", "firearm"],
  {"type": "mc", "options": ["Tell the officer where the firearm is and keep hands on the wheel", "Hand the firearm to the officer immediately", "Remove the firearm from the vehicle before the officer approaches", "Do not mention the firearm unless asked"], "correct": 0})

r("Does accepting a traffic citation mean you are admitting guilt?",
  "No. Accepting a citation means you acknowledge receipt of it and promise to appear in court if required, not that you admit to the violation.",
  "A citation requires your signature to acknowledge receipt, not guilt. You have the right to contest the citation in court. If you disagree, do not argue with the officer at the scene — present your case before a judge.",
  46, ["traffic-stop", "citation"],
  {"type": "tf", "statement": "Accepting a traffic citation means you are admitting guilt and waiving your right to contest it.", "answer": False})

r("What is the maximum prison sentence for fleeing a police officer in a motor vehicle?",
  "Up to three years and one day in prison, a fine of up to 5,000 dollars, or both.",
  "Fleeing a police officer in a motor vehicle is a felony. If someone is killed during the pursuit, the penalty increases to up to 10 years in prison and a 20,000-dollar fine. If great bodily harm occurs, the maximum is 7 years and 14,000 dollars.",
  46, ["fleeing-police", "penalty"],
  {"type": "mc", "options": ["Up to 3 years and 1 day, plus up to $5,000", "Up to 1 year, plus up to $1,000", "Up to 5 years, plus up to $10,000", "Community service only"], "correct": 0})

r("What is the maximum penalty if someone is killed while a driver is fleeing a police officer?",
  "Up to 10 years in prison, a fine of up to 20,000 dollars, or both.",
  "The penalties for fleeing escalate dramatically when injury or death occurs. Death carries up to 10 years and $20,000; great bodily harm up to 7 years and $14,000; substantial bodily harm up to 5 years and $10,000.",
  46, ["fleeing-police", "death-penalty"],
  {"type": "mc", "options": ["Up to 10 years and $20,000", "Up to 5 years and $10,000", "Up to 15 years and $30,000", "Life imprisonment"], "correct": 0})

r("What should you do after dark when pulled over by a law enforcement officer?",
  "Turn on your vehicle's interior light and keep your hands on the steering wheel.",
  "Turning on the interior dome light at night helps the officer see into your vehicle and confirms there is no threat. Combined with keeping hands visible, this is one of the most important things you can do to make the stop safer for both you and the officer.",
  45, ["traffic-stop", "night"],
  {"type": "tf", "statement": "When pulled over after dark, you should turn on your vehicle's interior light.", "answer": True})

# ===== Pedestrians (p.47) — 5 cards =====
r("What should you do if the vehicle ahead of you stops for a pedestrian in a crosswalk?",
  "Stop and wait. It is illegal to pass a vehicle that has stopped for a pedestrian.",
  "Never pass a vehicle that has stopped at a crosswalk. The stopped driver may see a pedestrian who is hidden from your view. If you pass, you could strike someone you cannot see. Look for pedestrians and be prepared to stop.",
  47, ["pedestrian", "passing"],
  {"type": "mc", "options": ["Stop and do not pass; a pedestrian may be crossing", "Honk and go around carefully", "Pass only if you can see the crosswalk is empty", "Flash your lights to warn the pedestrian"], "correct": 0})

r("How should you identify a blind pedestrian on the road?",
  "They may use a white or metallic cane or have a guide dog.",
  "Blind pedestrians often carry a white cane or use a guide dog. When you see these indicators, exercise extra caution. Do not honk your horn or rev your engine near them, as the noise can be disorienting and prevent them from identifying your vehicle's position.",
  47, ["pedestrian", "blind"],
  {"type": "tf", "statement": "You should honk your horn to alert a blind pedestrian of your presence.", "answer": False})

r("What is the difference between a marked crosswalk and an unmarked crosswalk?",
  "A marked crosswalk has solid white lines painted on the road. An unmarked crosswalk exists wherever a sidewalk meets a road, even without painted lines.",
  "Both marked and unmarked crosswalks have the same legal force. Drivers must yield to pedestrians at both types. When stopping at any crosswalk, do not block it with your vehicle — stop behind the stop line or before the crosswalk begins.",
  47, ["crosswalk", "marked", "unmarked"],
  {"type": "mc", "options": ["Marked has painted lines; unmarked exists where a sidewalk meets the road", "Marked is for school zones only; unmarked is everywhere else", "Unmarked crosswalks have no legal standing", "Marked crosswalks are only found at traffic signals"], "correct": 0})

r("When is a pedestrian required to yield to vehicles?",
  "When crossing a road without a crosswalk or when the WALK signal is not activated.",
  "Pedestrians must obey traffic control signals. When the WALK signal is active, they may cross but should still make eye contact with drivers. When crossing outside of a crosswalk, pedestrians must yield to vehicles on the road. They should also walk on the left side facing traffic when sidewalks are unavailable.",
  47, ["pedestrian", "rules"],
  {"type": "tf", "statement": "Pedestrians must yield to vehicles when crossing a road without a crosswalk.", "answer": True})

r("What is the penalty for violating pedestrian right-of-way laws in Minnesota?",
  "A misdemeanor. A second violation within one year is a gross misdemeanor.",
  "Failing to yield to pedestrians at crosswalks is a serious offense. The law counts a second violation within a 12-month period as a gross misdemeanor, which carries heavier penalties than a standard misdemeanor.",
  47, ["pedestrian", "penalty"],
  {"type": "mc", "options": ["Misdemeanor, gross misdemeanor for second within a year", "Petty misdemeanor only", "Civil infraction with a $50 fine", "No penalty; it is only a guideline"], "correct": 0})

# ===== Bicycles (p.48) — 3 cards =====
r("When is it legal to drive a motor vehicle in a bicycle lane?",
  "Only to park where permitted, to enter or leave the road, or to prepare for a turn after yielding to bicyclists.",
  "Bicycle lanes are restricted to bicycles. You may enter a bike lane only for the specific purposes listed. Before crossing a bike lane to make a turn, check that the lane is clear, signal your intention, yield to approaching bicyclists, then move into the bike lane before turning.",
  48, ["bicycle-lane", "restriction"],
  {"type": "mc", "options": ["Only to park, enter or leave the road, or prepare for a turn", "Never; motor vehicles are always prohibited", "Anytime, as long as you drive slowly", "Only during rush hours"], "correct": 0})

r("What is the minimum distance you must keep when passing a bicyclist on the road?",
  "At least 3 feet between the side of your vehicle and the bicyclist.",
  "Minnesota law requires a minimum 3-foot passing distance for bicyclists. You may cross the center line of the road to pass a bicyclist, even in a no-passing zone, when it is safe to do so. Always check that the bicyclist is not signaling a left turn before passing.",
  48, ["bicycle", "passing-distance"],
  {"type": "tf", "statement": "You must keep at least 3 feet between your vehicle and a bicyclist when passing.", "answer": True})

r("When can you legally cross the center line of the road in a no-passing zone?",
  "When passing a bicyclist, as long as it is safe to do so.",
  "The law makes an exception to the no-passing rule for passing bicyclists. You may cross the center line to give the required 3 feet of clearance when passing, but only if it is safe and there is no oncoming traffic.",
  48, ["bicycle", "center-line", "passing"],
  {"type": "mc", "options": ["When passing a bicyclist with enough clearance", "When passing any slow-moving vehicle", "Only with a police escort", "Never; it is always illegal in a no-passing zone"], "correct": 0})

# ===== Funeral processions + entering roadway (p.43) — 2 cards =====
r("What must you do when you encounter a funeral procession on the road?",
  "Yield to the entire procession. Do not cut into or disrupt the line of vehicles.",
  "Funeral processions identify themselves with headlights or hazard warning lights. You must yield the right of way to the entire procession. Do not enter the line between vehicles in the procession.",
  43, ["funeral-procession", "yield"],
  {"type": "tf", "statement": "You must yield to an entire funeral procession when it identifies itself with headlights or hazard lights.", "answer": True})

r("When entering a road from a parking lot or parking ramp, where must you stop?",
  "Before crossing any sidewalk or crosswalk at the exit.",
  "You must come to a complete stop before crossing a sidewalk or crosswalk when exiting a parking lot, parking ramp, alley, or private driveway. After stopping and checking for pedestrians, you may pull forward to the road edge and yield to traffic before entering.",
  41, ["parking-lot", "stop", "sidewalk"],
  {"type": "mc", "options": ["Before crossing the sidewalk or crosswalk at the exit", "At the exit gate or ticket machine", "Only if a stop sign is posted", "Only during business hours"], "correct": 0})

# ===== Final validations =====
print(f"Generated {len(new_cards)} cards")

# Check uniqueness
qs = set()
for c in new_cards:
    q = c["question"].lower().replace("?", "").strip()
    # Also check against existing
    for ec in deck["cards"]:
        eq = ec["question"].lower().replace("?", "").strip()
        assert q != eq, f"Duplicate question with existing card {ec['id']}: {c['question']}"
    assert q not in qs, f"Internal duplicate: {c['question']}"
    qs.add(q)

    # Validate quiz
    qz = c["quiz"]
    assert qz is not None, f"{c['id']} has no quiz"
    if qz["type"] == "mc":
        assert len(set(qz["options"])) == 4, f"{c['id']} has dup MC options"
        assert qz["correct"] in (0,1,2,3)
    elif qz["type"] == "tf":
        assert isinstance(qz["answer"], bool)

# Add and save
deck["cards"].extend(new_cards)
with open(DECK_PATH, "w") as f:
    json.dump(deck, f, indent=2)

# Update index
with open(INDEX_PATH, "r") as f:
    index = json.load(f)
entry = index["decks"][0]
topic_count = len([c for c in deck["cards"] if c["topic"] == topic])
entry["cardCount"] = len(deck["cards"])
for t in entry["topics"]:
    if t["id"] == topic:
        t["cards"] = topic_count
with open(INDEX_PATH, "w") as f:
    json.dump(index, f, indent=2)

# Report
mc = sum(1 for c in deck["cards"] if c.get("quiz") and c["quiz"]["type"] == "mc")
tf = sum(1 for c in deck["cards"] if c.get("quiz") and c["quiz"]["type"] == "tf")
so = sum(1 for c in deck["cards"] if c.get("quiz") is None)
print(f"Done. Topic={topic_count}, Deck total={len(deck['cards'])}, MC={mc}, TF={tf}, Study-only={so}")
