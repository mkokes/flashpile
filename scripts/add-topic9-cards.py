#!/usr/bin/env python3
"""Add the emergencies topic (40 cards, ids 001-040) from manual pp. 82-87.

The vehicle-failure half of Chapter 6, from "Maintaining alertness and
concentration" through carbon monoxide. Mix: 14 TF, 26 MC.
Run with an optional limit (e.g. `python3 scripts/add-topic9-cards.py 13`) to
append only the first N cards and keep index.json counts in step.
"""
import json
import os
import sys

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
DECK_PATH = os.path.join(BASE, "src", "data", "decks", "mn-class-d.json")
INDEX_PATH = os.path.join(BASE, "src", "data", "decks", "index.json")

topic = "emergencies"
E = "2026-06"

with open(DECK_PATH, "r") as f:
    deck = json.load(f)
with open(INDEX_PATH, "r") as f:
    index = json.load(f)

existing_ids = {c["id"] for c in deck["cards"]}
cards = []


def r(q, a, expl, pg, tags, quiz):
    nid = f"{topic}-{len(cards) + 1:03d}"
    assert nid not in existing_ids, f"ID collision: {nid}"
    assert len(q) <= 200 and len(a) <= 160 and len(expl) <= 400, (nid, len(q), len(a), len(expl))
    assert len(tags) <= 4
    cards.append({
        "id": nid, "topic": topic, "kind": "recall",
        "question": q, "answer": a, "explanation": expl,
        "cite": {"edition": E, "page": pg}, "tags": tags, "quiz": quiz,
    })


def mc(q, a, wrong, expl, pg, tags):
    r(q, a, expl, pg, tags, {"type": "mc", "options": [a] + wrong, "correct": 0})


def tf(q, a, statement, truth, expl, pg, tags):
    r(q, a, expl, pg, tags, {"type": "tf", "statement": statement, "answer": truth})


# ===== p. 82: drowsy driving and skidding =====
mc("How often does Minnesota suggest stopping on a long trip to stay alert?",
   "At least every 100 miles or two hours.",
   ["At least every 50 miles or one hour",
    "At least every 150 miles or three hours",
    "At least every 200 miles or four hours"],
   "Step out, walk a bit, stretch your legs and grab a bite or a drink. Leaving the seat and moving around is what refreshes a tired driver.",
   82, ["drowsy-driving", "breaks"])

tf("Do sing-alongs, the radio and a cracked window keep a sleepy driver sharp for the rest of a trip?",
   "No. Those tricks help for a moment but have no lasting effect.",
   "Listening to the radio or cracking a window gives a drowsy driver lasting relief.",
   False,
   "They are only short-term pick-me-ups, so plan on real rest instead. Stay-awake pills are not a fix either; if none of it works, call it a day or pull well off the road to sleep.",
   82, ["drowsy-driving", "alertness"])

mc("Your car begins to skid on a wet road. What should you do?",
   "Lift your foot from the gas and brake until the car points where you want it.",
   ["Slam the brakes and keep the wheel straight",
    "Steer hard the other way and accelerate",
    "Shift to neutral and pump the brake pedal"],
   "Overreacting or stomping on the brake is how a skid becomes a crash. Shed speed smoothly first, then steer once the tires have found their grip again.",
   82, ["skidding", "recovery"])

tf("Is a skid caused by the tires losing their grip on the road?",
   "Yes. A skid happens when the tires let go of the road surface.",
   "A skid happens when the rubber stops holding the pavement.",
   True,
   "Once the rubber stops gripping, steering and braking stop answering the way you expect. The right reaction is a smooth one: no panic, no stomping on the pedal.",
   82, ["skidding", "traction"])

# ===== p. 83: ABS, rain/fog, hydroplaning, narrow roads, hills, blowouts =====
mc("How should you brake in a car with anti-lock brakes?",
   "Press down on the pedal and steer until you regain control.",
   ["Pump the pedal with quick jabs, as with ordinary brakes",
    "Press and release the pedal in a steady rhythm",
    "Steer first, then brake only once the car is straight"],
   "Anti-lock brakes are built to be held down hard; the system pulses them for you, so a pumping foot fights it. If you do not know whether your car has them, look in the owner's manual before you drive.",
   83, ["anti-lock-brakes", "braking"])

mc("What speed and following gap are right when thunderstorms or fog roll in?",
   "Slow down, open a bigger gap ahead, and be ready to stop.",
   ["Keep your speed and close the gap so nobody cuts in",
    "Speed up to get through the storm sooner",
    "Hold your speed and switch on the hazard lights"],
   "Storms and fog cut both your view and the room you need to halt. Ease off the gas, add following space, and use extra caution.",
   83, ["rain", "fog"])

mc("Headlights are required in which of these situations?",
   "Whenever visibility drops below 500 feet, or during rain, snow, sleet or hail.",
   ["When visibility is under 100 feet, or rain or snow falls",
    "At sunset, or any time the pavement is wet",
    "Only on nights with no street lighting at all"],
   "Keep the beams on low so the glare does not bounce back at you. When the view ahead is too short to be safe, leave the road and wait for it to improve.",
   83, ["headlights", "visibility"])

tf("Should you keep creeping forward when the view ahead is too short to be safe?",
   "No. Leave the roadway and wait for the weather to clear.",
   "When visibility is too poor to see a safe distance ahead, keep driving slowly rather than stopping.",
   False,
   "Crawling through fog or a downpour risks running into a car or a pedestrian you never saw. Getting off the road until the air clears is the safer choice.",
   83, ["fog", "visibility"])

mc("In heavy rain, at roughly what speed can an ordinary car begin to hydroplane?",
   "About 35 mph.",
   ["About 15 mph", "About 55 mph", "About 70 mph"],
   "Below that, most tires wipe the water away; above it water can collect under the rubber and lift the tires off the pavement. With no contact you cannot brake, accelerate or steer, so lift off the gas and wait for the tires to bite again. Deep treads help at highway speeds.",
   83, ["hydroplaning", "speed"])

tf("On a narrow road with a curve hidden by brush, is a tap on the horn sensible?",
   "Yes. It warns other drivers and walkers that you are coming.",
   "Sounding the horn on a narrow road with a blind curve is a reasonable way to warn others you are there.",
   True,
   "Hidden bends on slim roads leave no room to pass and no time to react, so a short horn tap announces you before anyone can see you coming.",
   83, ["narrow-roads", "horn"])

mc("What should you never do on a long downhill grade?",
   "Coast downhill with the transmission in neutral.",
   ["Check the speedometer every so often",
    "Shift down to help hold your speed",
    "Tap the brakes lightly to stay slow"],
   "On a steep grade the car gains speed even with your foot off the gas, so glance at the speedometer often. Neutral takes away engine braking and costs you control.",
   83, ["hills", "neutral"])

mc("A front tire blows out at highway speed. What should you do?",
   "Grip the wheel tightly, aim straight ahead and ease off the gas.",
   ["Brake hard and pull for the shoulder at once",
    "Turn sharply onto the shoulder to get off the road",
    "Speed up briefly to steady the car"],
   "Hold the line until the car settles, then slow gently. Braking while the wheel is still fighting you can pull the car sideways; wait until it is under control, then get the whole car out of the traffic lane at the first safe place. A blowout may first show up as a thump or as the wheel pulling to one side.",
   83, ["blowout", "recovery"])

tf("Is it enough to stop with half the car on the shoulder after a blowout?",
   "No. Move the whole car to the first safe place clear of the lanes.",
   "After a blowout, stopping with part of the car still in the travel lane is acceptable.",
   False,
   "A damaged car sticking into the lane is a second crash waiting to happen. Get the entire vehicle out of the traffic path before you stop to deal with the tire.",
   83, ["blowout", "shoulder"])

# ===== p. 84: steering, brakes, shoulder, deer, wrong-way, passing =====
mc("Your front wheels stop answering the steering wheel. What should you do first?",
   "Ease up on the accelerator.",
   ["Slam the brakes to stop fast",
    "Turn off the ignition and restart the engine",
    "Wrench the wheel back and forth for grip"],
   "Do not brake unless a crash is otherwise certain. As the car slows it may straighten out and track on its own while you work the steering.",
   84, ["steering-failure", "coasting"])

tf("If the steering fails and you have to brake, should you stomp on the pedal?",
   "No. Brake gently; a hard stop or a gear change can throw the car off balance.",
   "Hard braking is the safest response when the steering has failed.",
   False,
   "A sudden change in speed can unsettle a car that is already off balance, and reaching to shift gears adds to it. Ease on the pedal and let the vehicle slow in a straight line.",
   84, ["steering-failure", "braking"])

mc("A brake pedal that slowly sinks under steady pressure is a sign of what?",
   "Brakes that may be failing.",
   ["Worn tie rods", "Underinflated tires", "A clogged air filter"],
   "A dashboard warning light is supposed to signal serious trouble. Any hint that the brakes are fading is a reason to have them checked before another trip.",
   84, ["brake-failure", "warning-light"])

mc("The brake pedal sinks to the floorboard. What should you try first?",
   "Pump the brake pedal to build pressure.",
   ["Pull the parking brake as hard as you can",
    "Shut off the engine and coast",
    "Shift into neutral and aim for the ditch"],
   "If pumping does nothing, raise the emergency brake slowly, because grabbing it all at once can kick the rear out into a skid. An emergency brake works only on the rear wheels, so it has less stopping power. Downshifting can help you coast to a stop.",
   84, ["brake-failure", "emergency-brake"])

mc("Your right wheels drift onto the shoulder. What should you do?",
   "Stay on the shoulder, ease off the gas, then steer back when slow.",
   ["Yank the wheel to dive back onto the pavement",
    "Brake hard and turn back right away",
    "Accelerate so the tires climb back onto the pavement"],
   "Swerving at speed can pull the car across the center line. Bleed off speed on the shoulder first, then make a gentle turn back onto the road and pick up speed again.",
   84, ["shoulder", "recovery"])

mc("At night, what roadside clue may show that deer are near?",
   "Your headlights reflecting back from their eyes.",
   ["Glowing markers along the fence line",
    "Dust hanging over the ditch",
    "Shadows moving through the treetops"],
   "If a pair of eyes shines back at you from the shoulder, slow down, sound the horn and get ready to stop. Deer move most between dusk and dawn.",
   84, ["deer", "night"])

tf("One deer has crossed in front of you. Is the road ahead clear?",
   "No. Deer often travel in groups, so expect another.",
   "Once one deer has crossed the road, no others are likely to follow.",
   False,
   "Deer travel together, so where there is one there are often more. They can turn up anywhere, including inside city limits, at any hour.",
   84, ["deer", "caution"])

mc("A car is coming straight at you in your lane. Where should you steer?",
   "To the right.",
   ["Into the left lane",
    "Nowhere — brake and stop in your lane",
    "Onto the center line"],
   "Do not dodge into the left lane: the other driver may snap back to the correct side and be in your path again. Aim for the right edge instead.",
   84, ["wrong-way", "evasive"])

tf("If the oncoming car keeps coming, should you leave the road to the right?",
   "Yes. Steering off to the right is the last resort to avoid a crash.",
   "Steering off the road on the right is an acceptable last resort when a wrong-way car will not yield.",
   True,
   "Honking and flashing your lights may wake a drowsy or distracted driver, but if they do not, the ditch on your right beats a head-on hit.",
   84, ["wrong-way", "evasive"])

mc("A passing driver is almost back into the right lane but is running out of room. What should you do?",
   "Slow down and let the driver finish the pass.",
   ["Speed up to open up the lane ahead",
    "Hold your speed and keep your lane",
    "Brake hard and pull onto the shoulder"],
   "The passing car is already beside you and close to the right lane. Easing off gives it the few feet it needs to pull in before the next car or hill.",
   84, ["passing", "two-lane"])

tf("If the passing car has to drop back, should you speed up?",
   "Yes. Speeding up creates room for it to pull in behind you.",
   "When oncoming traffic forces a passing car to drop back, speeding up gives it room to move in behind you.",
   True,
   "A gap that grows lets the other driver settle into the right lane behind you instead of squeezing in beside or ahead. You are helping to end a dangerous pass.",
   84, ["passing", "two-lane"])

# ===== p. 85: railroad tracks, floods, water, fire, overheating =====
mc("Your car stalls on railroad tracks with a train coming. What should you do?",
   "Leave the car and run off at 45 degrees, angled back toward where the train is approaching from.",
   ["Stay belted in the car and call 911",
    "Run down the tracks toward the train to warn the engineer",
    "Get out and walk away parallel to the rails"],
   "Debris flies ahead of a train in the direction it travels, so angling back toward where it comes from puts you behind the wreck and off the track. Keep well clear of the rails, since a collision throws metal a long way.",
   85, ["railroad", "stall"])

mc("A flooded stretch of road lies ahead. What should you do?",
   "Turn around and take a different route.",
   ["Drive through slowly in a low gear",
    "Follow the tire tracks of the car ahead",
    "Wait on the shoulder for the water to drain"],
   "Flooding comes from overflowing streams, broken dams and levees, fast snowmelt and heavy rain, and a flash flood can arrive within minutes. Six inches of water reaches the underside of most cars; two feet of fast-moving water will sweep a pickup or SUV away.",
   85, ["flood", "water"])

tf("Can you judge a flooded road by how shallow the water looks?",
   "No. Water can hide dips or cover pavement that has washed away.",
   "If floodwater looks shallow, the pavement beneath it is probably sound.",
   False,
   "Depth is impossible to read from the driver's seat, and the road under the water may be scoured out or gone. That is why the rule is flat: never drive through flooded areas.",
   85, ["flood", "depth"])

tf("No other route exists around a flooded area. What should you do?",
   "Head uphill and stay there until the water drops.",
   "With no other route open, heading for higher ground and waiting until the water drops is the sensible move.",
   True,
   "Waiting on high ground costs time; driving into moving water can cost the car and the people in it. Water levels fall as the storm drains away.",
   85, ["flood", "waiting"])

mc("How long will most vehicles float on the surface of deep water?",
   "Between 30 and 60 seconds.",
   ["5 to 10 seconds", "2 to 3 minutes", "10 to 15 minutes"],
   "Get out immediately, and if you can, climb out through an open window before the water climbs past the sill. Once a car is submerged, the doors stay shut until pressure inside matches pressure outside; after it fills, and with no damage to the frame, they give.",
   85, ["water", "escape"])

mc("Smoke is rising from under your hood. What should you do?",
   "Steer to the shoulder, cut the ignition and climb out.",
   ["Open the hood and look for the source",
    "Pull over and pour water on the engine",
    "Drive on to the nearest gas station for help"],
   "Water can spread a vehicle fire rather than put it out. Shutting off the engine cuts the fuel and electrical flow, and leaving the car keeps you clear of a blaze that grows fast.",
   85, ["fire", "vehicle"])

mc("The engine starts running hot. What should you switch off first?",
   "Unnecessary equipment like the air conditioning.",
   ["The radio and interior lights",
    "The power steering pump",
    "The windshield wipers"],
   "Shedding that load lets the engine cool. If the gauge stays high, running the heater pulls heat out of the engine bay and into the cabin. Crawling in hot-weather congestion, long climbs and towing all make an engine run hotter.",
   85, ["overheating", "cooling"])

tf("Steam is coming from the engine and the temperature keeps climbing. What should you do?",
   "Pull over, stop the car and shut off the ignition at once.",
   "When steam shows and the engine temperature keeps rising, the right move is to pull over, stop and turn off the ignition.",
   True,
   "Once an engine starts steaming, the heater trick is no longer enough. Stopping and switching off the ignition lets it cool without doing more damage.",
   85, ["overheating", "engine"])

# ===== p. 86-87: headlights, hood, stuck pedal, power lines, CO =====
mc("Your headlights go dead while you are driving. What should you try for light?",
   "Parking lights, hazard lights or turn signals.",
   ["High beams only, held back on the stalk",
    "The interior dome light",
    "Pumping the brake pedal to cycle the lamps"],
   "One of the other lamps may still work and give you enough glow to find the shoulder. On a busy or well-lit road, the street lighting alone may be enough to guide you off.",
   86, ["headlights", "failure"])

tf("Every light fails on a dark, empty road. Should you brake and stop where you are?",
   "No. Ease off the gas and stay in the roadway until a shoulder stop is safe.",
   "With every light out on an unlit road, the best move is to ease off the gas and hold the roadway until a shoulder stop is safe.",
   True,
   "Stopping where no one can see you is how a breakdown turns into a crash. Slow first, feel your way to the shoulder, and only then leave the roadway.",
   86, ["headlights", "night"])

mc("The hood flies open and blocks your view. How can you see the road?",
   "Look through the gap under the hood, or lean out the side window.",
   ["Stretch up and look over the top of the hood",
    "Use the rearview mirror and hold your lane",
    "Hit the brakes hard and stop where you are"],
   "A thin strip of road is often visible in the gap below the hood. If not, roll the window down and lean out to see past the hood, then put on your hazards, slow down and steer off safely.",
   86, ["hood", "visibility"])

mc("The gas pedal sticks. What is the first thing to try?",
   "Slide your toe beneath the pedal and pull it up.",
   ["Turn the key off and shift into park",
    "Pull the emergency brake at full force",
    "Press the clutch and coast in neutral"],
   "If lifting does not free it, brake and shift into neutral so the engine stops driving the car. Pick a safe path to the shoulder; if it is unpaved, put your hazards on and hold a straight line until you can pull off.",
   86, ["stuck-pedal", "accelerator"])

mc("Your car hits a utility pole and comes to rest with power lines on it. What should you do?",
   "Stay inside the car and dial 911.",
   ["Get out at once and walk to the nearest house",
    "Get out and pull the wires off the car",
    "Hurry your passengers out the far doors"],
   "Leave only if the car catches fire. To escape, leap clear with both feet held together and slide your feet along the road as you go. Treat every wire, pole and box as live.",
   86, ["utility-pole", "electric"])

mc("What is carbon monoxide, and what is the only cure for it?",
   "An odorless, colorless engine gas, cleared only by fresh air.",
   ["A sweet-smelling exhaust gas that burns off with heat",
    "A visible grey smoke that clears with open windows",
    "An oily exhaust vapor cured by running the engine"],
   "Carbon monoxide has no smell and no color, so you cannot sense it building up. Fresh air is the one thing that clears it from your body, which is why idling with the windows closed is so dangerous.",
   86, ["carbon-monoxide", "exhaust"])

mc("Which symptoms may be the first signs of carbon monoxide poisoning?",
   "A sudden wave of tiredness, plus headache, dizziness and nausea.",
   ["Numb fingers and a racing pulse",
    "A sore throat and a dry cough",
    "Blurred vision and ringing ears"],
   "If these hit you in a closed car or a garage, open the windows, shut off the ignition and get into fresh air right away. A suspected exhaust leak should be checked by a mechanic.",
   86, ["carbon-monoxide", "symptoms"])

tf("Does an open garage door always keep carbon monoxide out of the garage?",
   "No. Cold weather can trap it indoors even with the door wide open, and it can drift into a house that shares a wall.",
   "With the garage door all the way open, carbon monoxide cannot build up inside during cold weather.",
   False,
   "Cold weather and shut windows are when most cases happen, and an open door is no guarantee: the gas can gather anyway and spread into the house, where it can knock someone out within minutes.",
   87, ["carbon-monoxide", "garage"])

# ----- append (optionally only the first N) -----
limit = int(sys.argv[1]) if len(sys.argv) > 1 else len(cards)
assert 0 < limit <= len(cards), limit
already = [c for c in deck["cards"] if c["topic"] == topic]
prefix = cards[:limit]
expected = [c for c in prefix if c["id"] in existing_ids]
assert len(already) == len(expected), (
    f"Topic has {len(already)} cards but {len(expected)} of the first {limit} are already present"
)
to_add = [c for c in prefix if c["id"] not in existing_ids]
assert to_add, "Nothing to add"

deck["cards"].extend(to_add)

entry = next(d for d in index["decks"] if d["id"] == "mn-class-d")
topic_entry = next((t for t in entry["topics"] if t["id"] == topic), None)
if topic_entry is None:
    topic_entry = {
        "id": topic,
        "name": "Emergencies & vehicle failures",
        "pages": "82–87",
        "cards": 0,
    }
    entry["topics"].append(topic_entry)

counts = {}
for c in deck["cards"]:
    counts[c["topic"]] = counts.get(c["topic"], 0) + 1
for t in entry["topics"]:
    t["cards"] = counts.get(t["id"], 0)
entry["cardCount"] = len(deck["cards"])

with open(DECK_PATH, "w") as f:
    json.dump(deck, f, indent=2, ensure_ascii=False)
    f.write("\n")
with open(INDEX_PATH, "w") as f:
    json.dump(index, f, indent=2, ensure_ascii=False)
    f.write("\n")

print(f"Added {len(to_add)} cards; topic now {counts[topic]}; deck total {len(deck['cards'])}")
