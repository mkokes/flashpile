#!/usr/bin/env python3
"""Add the cyclists-motorcycles-trucks-rails topic (45 cards, ids 001-045).
Covers pp. 49-55 of the manual, plus two pp. 48 cards that are not already in
the school-bus-emergency-pedestrians topic. Mix: 16 TF, 29 MC.
"""
import json, os

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
DECK_PATH = os.path.join(BASE, "src", "data", "decks", "mn-class-d.json")
INDEX_PATH = os.path.join(BASE, "src", "data", "decks", "index.json")

with open(DECK_PATH, "r") as f:
    deck = json.load(f)

topic = "cyclists-motorcycles-trucks-rails"
existing_ids = {c["id"] for c in deck["cards"]}
current_topic = len([c for c in deck["cards"] if c["topic"] == topic])
print(f"Starting: {current_topic} cards in topic, {len(deck['cards'])} total")
assert current_topic == 0, f"Expected 0, got {current_topic}"

E = "2026-06"
new_cards = []


def r(q, a, expl, pg, tags, quiz):
    nid = f"{topic}-{len(new_cards) + 1:03d}"
    assert nid not in existing_ids, f"ID collision: {nid}"
    new_cards.append({
        "id": nid, "topic": topic, "kind": "recall",
        "question": q, "answer": a, "explanation": expl,
        "cite": {"edition": E, "page": pg}, "tags": tags, "quiz": quiz,
    })


# ===== p.48: Bicyclist rights and duties =====
r("Which direction should a bicyclist ride on a Minnesota roadway?",
  "With the flow of traffic, never against it.",
  "Bicycle riders must follow traffic laws, and that includes traveling the way traffic moves rather than head-on. Coming at cars from the opposite direction hides a rider from drivers pulling out of driveways and side streets.",
  48, ["bicycle", "traffic-flow"],
  {"type": "mc", "options": ["With the flow of traffic", "Against traffic, facing oncoming cars", "On the sidewalk, in either direction", "Along the left edge of the road"], "correct": 0})

r("A bicyclist wants to signal a right turn. Which hand signal is correct?",
  "Left arm out with the elbow bent upward, or the right arm extended straight out.",
  "A rider's arm signals match the ones drivers use. For a right turn, either raise the left arm at the elbow while holding it out, or point the right arm straight ahead to the side. A left turn uses the left arm straight out, and a stop uses the left arm bent downward.",
  48, ["bicycle", "hand-signal"],
  {"type": "mc", "options": ["Left arm out with the elbow bent upward, or the right arm straight out", "Left arm extended straight out at shoulder height", "Left arm out with the hand pointing toward the ground", "Right arm raised with the elbow bent upward"], "correct": 0})

r("Must a bicycle rider come to a full stop at a stop sign when no traffic is near?",
  "No. A rider needs only enough control to halt for the intersection, then may go on if no vehicle is close.",
  "Bicyclists must obey traffic signs, but the rule at a stop sign is to slow enough to be able to halt before the intersection or crosswalk. With no vehicle close, the rider may turn or continue without stopping completely.",
  48, ["bicycle", "stop-sign"],
  {"type": "tf", "statement": "A bicyclist has to halt completely at a stop sign even when no traffic is nearby.", "answer": False})

r("Where should a bicyclist ride when there are no hazards in the lane?",
  "Along the right side of faster traffic.",
  "Normally a rider keeps near the right edge of the road, beside faster traffic. Shifting toward the middle of the lane is allowed to dodge hazards, while passing someone, or to set up a turn to the left.",
  48, ["bicycle", "lane-position"],
  {"type": "mc", "options": ["Along the right side of faster traffic", "In the center of the lane at all times", "On the left edge next to oncoming traffic", "On the shoulder even when the lane is clear"], "correct": 0})

r("May two bicyclists ride side by side on a Minnesota road?",
  "Yes, if they stay within one lane and do not hold up traffic.",
  "Riding two abreast is permitted as long as the pair stays inside a single lane and does not block other traffic. Spread across more than one lane, or slowing cars unnecessarily, would break the rule.",
  48, ["bicycle", "riding-abreast"],
  {"type": "tf", "statement": "Two cyclists can travel side by side when they keep to a single lane and do not hold up traffic.", "answer": True})

# ===== p.49: Signal malfunction, driver tips, mopeds, motorcycle sharing =====
r("A traffic signal never detects a bicycle and stays red for an unusually long time. What may the rider do?",
  "Stop, wait a reasonable time, then cross once it is clearly safe.",
  "A rider who has come to a full stop may go through a signal that seems broken or fails to pick up the bike. Before doing so, the light must have stayed red an unreasonable time, no one may be approaching, and any traffic close by must be far enough off to pose no hazard.",
  49, ["bicycle", "traffic-signal"],
  {"type": "mc", "options": ["Stop, wait a reasonable time, then cross once it is clearly safe", "Ride through the red light without stopping", "Wait for a police officer to direct traffic", "Use the sidewalk for the rest of the trip"], "correct": 0})

r("Does the bicyclist exception for a signal that fails to detect a bike excuse other civil or criminal charges?",
  "No. It excuses only the red-light violation itself.",
  "The exception for a bike that a signal never detected applies solely to the offense of entering or crossing an intersection against a red light. It does not shield the rider from other civil claims or criminal charges.",
  49, ["bicycle", "traffic-signal"],
  {"type": "tf", "statement": "A bicyclist who rides through a red light because the signal failed to detect the bike is protected from any other civil or criminal action.", "answer": False})

r("Beyond intersections, where should drivers keep an eye out for bicycle traffic?",
  "On sidewalks and near the mouths of alleys and driveways.",
  "Bicycles can turn up where drivers do not expect them, including sidewalks, intersections, and the mouths of alleys and driveways. Drivers should also be extra cautious about bicycle traffic after dark.",
  49, ["bicycle", "driver-caution"],
  {"type": "mc", "options": ["On sidewalks and near alleys and driveways", "Only on marked bike paths", "Only in the center of the lane", "On freeways and interchanges"], "correct": 0})

r("What top speed defines a motorized bicycle, or moped, in Minnesota?",
  "30 mph or less.",
  "A moped counts as a motorized bicycle based on its 30 mph top speed. Bicycle rules generally apply to them, but an electric-assist bicycle with a motor that helps with pedaling is treated as a plain bicycle instead.",
  49, ["moped", "definition"],
  {"type": "mc", "options": ["30 mph", "15 mph", "25 mph", "45 mph"], "correct": 0})

r("Where may motorized bicycles, or mopeds, not be ridden?",
  "Sidewalks, freeways, and lanes or trails set aside for pedestrians and bicycles.",
  "Mopeds follow most bicycle rules but are barred from sidewalks, freeways, and paths or lanes designated for pedestrians and bikes. A rider has to use the roadway instead.",
  49, ["moped", "restricted-roads"],
  {"type": "tf", "statement": "Motorized bicycles may be ridden on sidewalks, freeways, and trails set aside for pedestrians.", "answer": False})

r("How does your following distance behind a motorcycle compare with the gap you keep behind a car?",
  "The same or greater.",
  "A motorcycle rider may struggle to control the bike and could weave, so you need room to maneuver. Leaving at least the gap you would keep behind a car gives you time to avoid hitting the rider.",
  49, ["motorcycle", "following-distance"],
  {"type": "mc", "options": ["The same or greater", "Shorter, because bikes stop faster", "Half as long as for a car", "Exactly one car length"], "correct": 0})

# ===== pp.49-50: Motorcycles =====
r("What should you do while a motorcycle is passing you?",
  "Hold your lane position and your speed until the rider finishes the pass.",
  "Speeding up or drifting while a motorcycle is alongside makes the pass dangerous. Staying steady lets the rider complete the maneuver and return to the lane safely.",
  49, ["motorcycle", "passing"],
  {"type": "tf", "statement": "When a motorcycle passes you, hold your lane position and speed until the rider is done.", "answer": True})

r("Is it legal to drive beside a motorcycle within the same lane?",
  "Never do it; crowding a rider is illegal and dangerous.",
  "Sharing a lane with a motorcycle side by side leaves the rider no room to react. Crowding a motorcyclist is against the law and risky, so keep your vehicle out of the rider's space.",
  49, ["motorcycle", "crowding"],
  {"type": "mc", "options": ["Never do it; crowding a rider is illegal and dangerous", "It is fine if you leave 3 feet of space", "It is allowed while traffic is stopped", "It is required when the motorcycle turns left"], "correct": 0})

r("When a motorcycle splits lanes on a moving roadway, what speed rules must the rider follow?",
  "No more than 25 mph, and no more than 15 mph faster than the traffic being passed.",
  "Lane splitting applies only where two or more lanes travel the same way and traffic is in motion. The rider keeps the motorcycle at 25 mph or below and no more than 15 mph above the pace of the surrounding lanes.",
  50, ["motorcycle", "lane-splitting"],
  {"type": "mc", "options": ["25 mph max, and at most 15 mph over traffic speed", "15 mph max, and at most 25 mph over traffic speed", "35 mph max, and at most 10 mph over traffic speed", "25 mph max, and at most 5 mph over traffic speed"], "correct": 0})

r("When is lane filtering allowed for a motorcycle?",
  "When two or more lanes run the same way and traffic is halted.",
  "Lane filtering lets a motorcycle move through traffic that is not moving, such as at a red light or in a jam. Two or more lanes must run the same way, and the rider cannot go more than 15 mph above the pace of those lanes.",
  50, ["motorcycle", "lane-filtering"],
  {"type": "mc", "options": ["Two or more same-direction lanes with traffic stopped", "A single lane with traffic moving slowly", "Any multilane road while traffic is moving", "Only on freeways with a wide shoulder"], "correct": 0})

r("How fast may a motorcycle travel when filtering past stopped traffic?",
  "By no more than 15 mph above the pace of those lanes.",
  "Lane filtering has a single speed condition: the rider cannot go more than 15 mph faster than the pace of the lanes being used. A 25 mph figure belongs to lane splitting, not filtering.",
  50, ["motorcycle", "lane-filtering"],
  {"type": "tf", "statement": "A motorcycle that is lane filtering may travel up to 25 mph faster than the stopped traffic.", "answer": False})

r("Where and how do most car-motorcycle crashes happen?",
  "At urban intersections, often when a driver turns left across an oncoming motorcycle.",
  "Motorcycles give far less crash protection than cars or trucks. The most common car-motorcycle collision is at a city intersection, and many occur when a driver fails to yield and turns left in front of the rider.",
  50, ["motorcycle", "crashes"],
  {"type": "mc", "options": ["At urban intersections, when a car turns left in front of the bike", "On rural freeways during lane changes", "In parking lots while backing up", "At railroad crossings during rush hour"], "correct": 0})

r("May a motorcyclist use a high-occupancy vehicle lane?",
  "Yes. Motorcycles are allowed in HOV lanes.",
  "Right-of-way laws cover motorcyclists just as they do other drivers, and high-occupancy vehicle lanes are open to riders as well. Expect to see motorcycles there.",
  50, ["motorcycle", "hov-lane"],
  {"type": "tf", "statement": "Motorcyclists are allowed to ride in high-occupancy vehicle lanes.", "answer": True})

# ===== p.51: Vulnerable road users, NEVs =====
r("Which travelers are counted as vulnerable road users?",
  "Riders of two- or three-wheeled vehicles, electric mobility device users, horseback riders, walkers, and motorized scooter users.",
  "These travelers use highways, bike paths, sidewalks, or trails and have no seat belts or airbags, so a crash is more likely to injure them. Drivers must look out for them and for anyone riding with them.",
  51, ["vulnerable-road-users"],
  {"type": "mc", "options": ["Riders of two- or three-wheeled vehicles, electric mobility device users, horseback riders, and motorized scooter users", "Only pedestrians and bicyclists", "Only children and elderly pedestrians", "Only motorcycle riders and bus passengers"], "correct": 0})

r("What is a Neighborhood Electric Vehicle (NEV)?",
  "A low-speed electric car with three or four wheels, capable of 20 to 25 mph.",
  "NEVs are small electric vehicles limited to low speeds. They carry a title and registration from Driver and Vehicle Services, and they cannot be used for a road test.",
  51, ["nev", "definition"],
  {"type": "mc", "options": ["An electric three- or four-wheeled vehicle reaching 20 to 25 mph", "An electric car capable of highway speeds", "A gas-powered three-wheeled scooter", "A low-speed motorcycle with two wheels"], "correct": 0})

r("Where may a driver with a Class D license operate a Neighborhood Electric Vehicle?",
  "Just on roads posted at 35 mph or below.",
  "An NEV is limited to roads posted at 35 mph or lower. Any driver holding a Class D license may operate one, but NEVs are not permitted during the road test.",
  51, ["nev", "where-allowed"],
  {"type": "mc", "options": ["Streets posted at 35 mph or less", "Any street, including freeways", "Streets posted at 25 mph or less", "Only private roads and driveways"], "correct": 0})

# ===== pp.51-52: Commercial vehicles =====
r("Which vehicles fall under the commercial vehicle definition?",
  "Any vehicle or combination over 26,000 pounds carrying passengers or property, plus buses and vehicles with hazardous-materials placards.",
  "The weight threshold is more than 26,000 pounds for a vehicle or combination used to transport people or goods. Buses, including school buses of every size, and smaller vehicles displaying hazardous-materials placards also count as commercial.",
  51, ["commercial-vehicle", "definition"],
  {"type": "mc", "options": ["Over 26,000 pounds carrying passengers or property, plus buses and hazmat-placard vehicles", "Any truck or van used for business deliveries", "Vehicles over 10,000 pounds carrying freight", "Only tractor-trailers and city buses"], "correct": 0})

r("On flat ground, how much longer does it take to get past a truck or bus than past a car?",
  "Three to five seconds longer.",
  "A truck or bus is long, so passing it takes longer than a car. Plan ahead so you can return to the right lane while still more than 100 feet from approaching vehicles.",
  51, ["commercial-vehicle", "passing"],
  {"type": "mc", "options": ["Three to five seconds longer", "One to two seconds longer", "Six to eight seconds longer", "Ten to fifteen seconds longer"], "correct": 0})

r("Is a commercial vehicle easier or harder to pass on an uphill grade?",
  "Easier, because trucks often lose speed climbing a grade.",
  "On an upgrade a loaded truck can slow down, which shortens the time you need to get around it. On a downgrade the opposite happens, so allow extra distance.",
  51, ["commercial-vehicle", "passing"],
  {"type": "tf", "statement": "Climbing a hill can slow a truck down, which makes it simpler to get past than a car.", "answer": True})

r("After you pass a commercial vehicle, how do you know when you have room to return to your lane?",
  "When the entire front of the truck or bus is visible in your rearview mirror.",
  "The vehicle is much longer than a car, so wait until its whole front shows in your mirror before moving back over. Keep your speed up after the pass instead of lingering alongside.",
  51, ["commercial-vehicle", "passing"],
  {"type": "mc", "options": ["When the full front of the commercial vehicle shows in your rearview mirror", "As soon as your rear bumper clears its front bumper", "When the driver flashes their headlights", "Once you have counted three seconds"], "correct": 0})

r("What should you do if a commercial vehicle is passing you?",
  "Move toward the outer edge of your lane and ease off the gas; do not accelerate.",
  "Slowing a little and drifting away from a truck or bus while it goes by shortens the time you spend beside it and leaves room for wind effects. Accelerating would only prolong the pass.",
  51, ["commercial-vehicle", "passing"],
  {"type": "tf", "statement": "If a commercial vehicle is passing you, speeding up helps it get by faster.", "answer": False})

r("At 55 mph, within what distance can an average passenger car stop?",
  "130 to 140 feet.",
  "A car at 55 mph can halt in roughly 130 to 140 feet. A loaded semi, by contrast, may take over 400 feet to stop completely.",
  52, ["commercial-vehicle", "stopping-distance"],
  {"type": "mc", "options": ["130 to 140 feet", "60 to 70 feet", "200 to 220 feet", "300 to 320 feet"], "correct": 0})

r("At 55 mph, how much room may a fully loaded tractor-trailer need to stop?",
  "More than 400 feet.",
  "Trucks need far more stopping distance than cars. A loaded tractor-trailer may take over 400 feet to stop completely, so never cut in front of one and expect it to slow quickly.",
  52, ["commercial-vehicle", "stopping-distance"],
  {"type": "mc", "options": ["More than 400 feet", "About 150 feet", "About 250 feet", "About 90 feet"], "correct": 0})

r("Why is tailgating a truck or bus a bad idea?",
  "It blocks your view of what is ahead and leaves little time to react if the truck stops suddenly.",
  "Riding right behind a truck hides the road in front of you and shrinks your margin for a sudden stop. Leave a safe gap and stay where the truck driver can find you in the side mirrors; at night, dim your lights.",
  52, ["commercial-vehicle", "following-distance"],
  {"type": "mc", "options": ["It hides the road ahead and cuts your reaction time", "It triggers the truck's speed limiter", "It makes the truck's mirrors harder to adjust", "It is only a problem in wet weather"], "correct": 0})

r("What headlight setting should you use behind a truck or bus after dark?",
  "Low beams, so the glare in the truck's big mirrors does not blind its driver.",
  "Commercial vehicles carry large side mirrors that bounce light back. Use low beams behind one after dark instead of high beams, which would shine into the driver's mirrors.",
  52, ["commercial-vehicle", "night-driving"],
  {"type": "tf", "statement": "When following a commercial vehicle after dark, turn on your high beams for a better view.", "answer": False})

r("What makes a wide right turn by a truck so dangerous for a driver on its right?",
  "The truck may open a gap to its right just before turning, while its rear wheels track a shorter path inside the front wheels.",
  "Long vehicles need extra room for a right turn and may open a space on the right before turning. Because the back wheels follow a tighter path than the front ones, a car that slips into that gap can be caught. Do not pass a truck on the right if it might be turning.",
  52, ["commercial-vehicle", "wide-turn"],
  {"type": "mc", "options": ["The truck opens a gap on the right, and its rear wheels cut a tighter path", "The truck always turns from the left lane", "Its brakes lock during a turn", "Its trailer swings outward over the curb"], "correct": 0})

r("How far in front of the cab might some truck drivers be unable to see you?",
  "Up to 20 feet.",
  "The areas around a commercial vehicle that its driver cannot see are called no zones, and they sit in front, along both sides, and behind. Some drivers may not see anything within 20 feet ahead of the cab or up to 200 feet behind the trailer.",
  52, ["commercial-vehicle", "no-zone", "blind-spot"],
  {"type": "mc", "options": ["Up to 20 feet", "Up to 5 feet", "Up to 50 feet", "Up to 100 feet"], "correct": 0})

# ===== p.53: Railroad crossings =====
r("Where must you stop when a crossing's lights, bells, or gates are active?",
  "Stop at least 10 feet back from the closest rail or gate.",
  "Flashing lights, bells, and gates mean a train or on-track equipment is coming. Stop at least 10 feet short of the nearest rail or gate, and cross only after traffic ahead has moved so you will not have to stop within 10 feet beyond the rails.",
  53, ["railroad", "stop-distance"],
  {"type": "mc", "options": ["At least 10 feet back from the closest rail or gate", "At least 5 feet back from the closest rail", "At least 25 feet back from the closest rail", "Only after a flag person waves you across"], "correct": 0})

r("When is it safe to drive across railroad tracks after a warning device activates?",
  "When traffic ahead has cleared and you can get across without having to halt within 10 feet beyond the rails.",
  "Wait until the vehicles in front of you have moved far enough that your car will not have to stop on or just past the tracks. Blocking the crossing because the road beyond is jammed is exactly when a train can strike.",
  53, ["railroad", "crossing"],
  {"type": "tf", "statement": "You may cross only when traffic ahead has moved enough that you will not have to halt within 10 feet beyond the rails.", "answer": True})

r("Which vehicles must stop at every railroad crossing, even with no train in sight?",
  "Passenger vans, buses, and bigger trucks; never pass them.",
  "Certain vehicles, including buses, passenger vans, and big trucks, have to halt at every set of rails, with or without a train in view. Wait behind them instead of trying to pass.",
  53, ["railroad", "special-vehicles"],
  {"type": "tf", "statement": "Buses, passenger vans, and big trucks have to halt at each crossing even if no train is coming.", "answer": True})

r("What should you do with a manual transmission before entering a railroad crossing?",
  "Shift into a lower gear before the crossing, never while on the tracks.",
  "Do not change gears while your vehicle is inside a crossing, where a missed shift could leave you stopped on the rails. Downshift before you reach the tracks so the engine stays engaged and you keep moving.",
  53, ["railroad", "manual-transmission"],
  {"type": "tf", "statement": "If your car has a manual transmission, downshift before entering a railroad crossing rather than on the tracks.", "answer": True})

r("What should you do after one train has cleared a crossing?",
  "Wait until you are certain no other train is coming on a second track.",
  "More than one train can approach a crossing at the same time on different tracks. Look both ways at every crossing, with or without warning devices, before you drive across after one train has passed.",
  53, ["railroad", "second-train"],
  {"type": "tf", "statement": "As soon as one train clears a crossing, it is safe to drive over the tracks.", "answer": False})

r("Traffic is backed up on both sides of a railroad crossing. What should you do?",
  "Stay back from the crossing until you are certain you can clear it without halting.",
  "Never pull onto a crossing when the traffic beyond it might stall you on the rails. Wait for room on the far side, and never try to outrun an approaching train, since trains need far more distance to stop than cars.",
  53, ["railroad", "traffic"],
  {"type": "mc", "options": ["Hold back before the tracks until you can clear them without stopping", "Follow the car ahead closely through the crossing", "Stop on the far side of the tracks to let others merge", "Honk and drive across quickly between trains"], "correct": 0})

# ===== p.54: ENS, work zones, zipper merge =====
r("What does the blue Emergency Notification System sign at a railroad crossing provide?",
  "A telephone number that is answered around the clock to report a problem at that crossing.",
  "Each highway-rail crossing carries an ENS sign. The blue sign shows a 24/7 phone number for reporting emergencies or problems that could require trains to be stopped, such as an obstruction at the crossing.",
  54, ["railroad", "ens"],
  {"type": "mc", "options": ["A 24/7 phone number for reporting problems at that crossing", "The number of trains that use the crossing each day", "The posted speed for trains", "The name of the railroad's local agent"], "correct": 0})

r("Where is the blue ENS sign mounted at a railroad crossing?",
  "On the crossing posts, or on the metal control box beside the tracks.",
  "The sign hangs on the crossing posts or on a metal equipment box beside the tracks. Calling the number lets dispatchers pinpoint the grade crossing and tell trains in that direction to stop or slow down.",
  54, ["railroad", "ens"],
  {"type": "tf", "statement": "The blue ENS sign hangs on the crossing posts or on a metal equipment box beside the tracks.", "answer": True})

r("What is the fine for speeding in a Minnesota work zone?",
  "An extra $300 on top of the regular speeding ticket.",
  "Work zone fines are steep: speeding there costs $300 beyond the usual ticket. If no lower limit is posted in the zone, the posted limit still applies, and ignoring a flag person's directions also brings a violation and a financial penalty.",
  54, ["work-zone", "fine"],
  {"type": "mc", "options": ["$300 added to the regular speeding ticket", "$100 added to the regular speeding ticket", "$500 added to the regular speeding ticket", "$1,000 added to the regular speeding ticket"], "correct": 0})

r("Many drivers were brought up to move over as soon as a lane is ending. What problem does that habit create?",
  "Longer backups, more collisions, and road rage.",
  "Merging well before the lane actually closes packs cars into one lane too soon. That habit lengthens queues, raises crash risk, and frustrates motorists, which is why traffic engineers now push the late-merge approach instead.",
  54, ["zipper-merge", "lane-closure"],
  {"type": "mc", "options": ["Merge early; it lengthens backups, causes crashes, and fuels road rage", "Speed up to get ahead of the car beside you", "Brake hard and force a gap immediately", "Switch lanes the moment the sign appears and stay there"], "correct": 0})

r("What should you do when a warning says the lane ahead is closing and traffic slows?",
  "Stay in your lane until you reach the merge point.",
  "Both lanes stay in use up to the merge point, and then drivers take turns. If congestion is heavy and slow, holding your place in your lane until the merge lets vehicles alternate in order instead of forming one long queue.",
  54, ["zipper-merge", "lane-closure"],
  {"type": "tf", "statement": "In heavy, slow traffic at a lane closure, hold your position in your lane until the merge point.", "answer": True})

# ===== p.55: Zipper merge benefits =====
r("By how much can the zipper merge shorten the overall length of a traffic backup?",
  "Up to 40 percent.",
  "The zipper merge can trim the length of a traffic backup by 40 percent at most, along with smaller speed differences between lanes and better safety for road workers.",
  55, ["zipper-merge", "benefit"],
  {"type": "mc", "options": ["Up to 40 percent", "Up to 10 percent", "Up to 20 percent", "Up to 60 percent"], "correct": 0})

r("Which benefit does the zipper merge provide for the two lanes?",
  "It narrows the speed gap between the lanes, so changing lanes becomes easier and safer.",
  "Keeping both lanes occupied evens out their speeds. Other benefits listed include reduced congestion at freeway interchanges, better worker safety, a sense of fairness, and fewer incidents of road rage.",
  55, ["zipper-merge", "benefit"],
  {"type": "mc", "options": ["It reduces the difference in speed between the lanes", "It lets faster traffic use the shoulder", "It clears the closing lane for emergency vehicles", "It removes the need to signal before merging"], "correct": 0})

assert len(new_cards) == 45, f"Expected 45 cards, got {len(new_cards)}"

# Append the new topic's cards to the deck and register the topic in the index.
deck["cards"].extend(new_cards)
with open(DECK_PATH, "w") as f:
    json.dump(deck, f, indent=2, ensure_ascii=False)
    f.write("\n")

with open(INDEX_PATH, "r") as f:
    index = json.load(f)

entry = index["decks"][0]
assert entry["id"] == "mn-class-d"
entry["cardCount"] = len(deck["cards"])
entry["topics"].append({
    "id": topic,
    "name": "Bicyclists, motorcycles, trucks & railroads",
    "pages": "49–55",
    "cards": 45,
})
with open(INDEX_PATH, "w") as f:
    json.dump(index, f, indent=2, ensure_ascii=False)
    f.write("\n")

print(f"Done: {len(new_cards)} cards added, deck now {len(deck['cards'])}")
