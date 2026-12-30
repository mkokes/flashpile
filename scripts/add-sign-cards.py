#!/usr/bin/env python3
"""Add 42 sign-identification cards to the mn-class-d deck."""
import json, os, sys

BASE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
DECK_PATH = os.path.join(BASE, "src", "data", "decks", "mn-class-d.json")
SIGNS_DIR = os.path.join(BASE, "public", "signs")

with open(DECK_PATH, "r") as f:
    deck = json.load(f)

def sign_file_exists(name):
    return os.path.exists(os.path.join(SIGNS_DIR, name))

new_cards = [
    # Regulatory (pp. 57-59)
    {
        "id": "signs-007", "topic": "signs", "kind": "sign",
        "question": "You see a rectangular red sign with the words WRONG WAY in white letters. What does it mean?",
        "answer": "You have entered a lane of oncoming traffic and are traveling in the wrong direction.",
        "explanation": "The WRONG WAY sign is placed on the far side of an entrance ramp or one-way street exit to alert drivers who have turned the wrong way. You must pull over and turn around as soon as it is safe.",
        "cite": {"edition": "2026-06", "page": 57}, "tags": ["wrong-way", "regulatory"],
        "quiz": {"type": "mc", "options": [
            "You are traveling in the wrong direction on a one-way road",
            "The road ahead is closed to through traffic",
            "You must make a U-turn at the next intersection",
            "The lane ahead is reserved for buses only"
        ], "correct": 0},
        "sign": {"file": "wrong-way.svg", "alt": "Red rectangular sign with white text: WRONG WAY", "name": "Wrong Way"}
    },
    {
        "id": "signs-008", "topic": "signs", "kind": "sign",
        "question": "You approach a sign with a red circle and slash over a left-turn arrow. What does this sign prohibit?",
        "answer": "Making a left turn at this location.",
        "explanation": "A red circle with a red slash over a symbol means the action shown is not allowed. This sign tells you that left turns are prohibited at this intersection or driveway.",
        "cite": {"edition": "2026-06", "page": 57}, "tags": ["no-left-turn", "regulatory"],
        "quiz": {"type": "mc", "options": [
            "Left turns are not allowed here",
            "Left turns must yield to oncoming traffic",
            "Only right turns are permitted from the left lane",
            "Left turns are allowed only on a green arrow"
        ], "correct": 0},
        "sign": {"file": "no-left-turn.svg", "alt": "Red circle with a red diagonal slash over a black left-turn arrow", "name": "No Left Turn"}
    },
    {
        "id": "signs-009", "topic": "signs", "kind": "sign",
        "question": "You see a red circle with a slash across a right-turn arrow. What must you do?",
        "answer": "Do not make a right turn at this intersection.",
        "explanation": "The red circle-and-slash symbol means the depicted action is forbidden. A No Right Turn sign is posted where right turns would create a safety hazard, such as onto a one-way street flowing the opposite direction.",
        "cite": {"edition": "2026-06", "page": 57}, "tags": ["no-right-turn", "regulatory"],
        "quiz": {"type": "mc", "options": [
            "Do not turn right here",
            "Turn right only when the light is green",
            "Right turns must yield to pedestrians",
            "Right lane is exit only"
        ], "correct": 0},
        "sign": {"file": "no-right-turn.svg", "alt": "Red circle with a red diagonal slash over a black right-turn arrow", "name": "No Right Turn"}
    },
    {
        "id": "signs-010", "topic": "signs", "kind": "sign",
        "question": "You see a red circle with a slash over a U-shaped arrow. What rule does this sign enforce?",
        "answer": "You must not make a U-turn at this location.",
        "explanation": "No U-Turn signs are placed where U-turns are illegal, such as near hill crests and on curves where other drivers cannot see you from 1,000 feet away. U-turns are also banned on interstate freeways.",
        "cite": {"edition": "2026-06", "page": 57}, "tags": ["no-u-turn", "regulatory"],
        "quiz": {"type": "mc", "options": [
            "U-turns are prohibited here",
            "U-turns are allowed only during daylight hours",
            "U-turns must yield to oncoming traffic",
            "Only commercial vehicles may make U-turns"
        ], "correct": 0},
        "sign": {"file": "no-u-turn.svg", "alt": "Red circle with a red diagonal slash over a black U-turn arrow", "name": "No U-Turn"}
    },
    {
        "id": "signs-011", "topic": "signs", "kind": "sign",
        "question": "You see a red circle with a slash over the letter P. What does this sign tell you?",
        "answer": "Parking is not allowed in this area.",
        "explanation": "The No Parking sign uses the same red circle-and-slash symbol to forbid parking. It may apply to a curb zone, a side of the street, or a designated area during certain hours.",
        "cite": {"edition": "2026-06", "page": 57}, "tags": ["no-parking", "regulatory"],
        "quiz": {"type": "mc", "options": [
            "You may not park here",
            "Parking is allowed for 15 minutes only",
            "Only vehicles with permits may park",
            "Parking is allowed but standing is not"
        ], "correct": 0},
        "sign": {"file": "no-parking.svg", "alt": "Red circle with a red diagonal slash over a black letter P", "name": "No Parking"}
    },
    {
        "id": "signs-012", "topic": "signs", "kind": "sign",
        "question": "You see a rectangular white sign that reads SPEED LIMIT and shows the number 30. What does it mean?",
        "answer": "The maximum speed you may drive on this road is 30 miles per hour.",
        "explanation": "Speed limit signs display the maximum legal speed for the road under ideal conditions. You must obey the posted limit. The basic speed law still applies: drive slower when weather, traffic, or road conditions require it.",
        "cite": {"edition": "2026-06", "page": 57}, "tags": ["speed-limit", "regulatory"],
        "quiz": {"type": "mc", "options": [
            "The maximum legal speed here is 30 mph",
            "You must drive at exactly 30 mph",
            "The recommended speed is 30 mph but faster is allowed",
            "The minimum speed is 30 mph"
        ], "correct": 0},
        "sign": {"file": "speed-limit.svg", "alt": "White rectangular sign with black border and text: SPEED LIMIT 30", "name": "Speed Limit"}
    },
    {
        "id": "signs-013", "topic": "signs", "kind": "sign",
        "question": "You see a yellow pennant-shaped sign on the left side of a two-lane highway. What does it warn of?",
        "answer": "The start of a no-passing zone.",
        "explanation": "The yellow pennant-shaped Do Not Pass sign marks where a no-passing zone begins. It is placed on the left side of the road so it is visible to drivers who might attempt to pass. When you see it, stay in your lane.",
        "cite": {"edition": "2026-06", "page": 57}, "tags": ["no-passing-zone", "regulatory"],
        "quiz": {"type": "mc", "options": [
            "You are entering a no-passing zone",
            "The road narrows ahead",
            "You must merge left",
            "School zone begins ahead"
        ], "correct": 0},
        "sign": {"file": "do-not-pass.svg", "alt": "Yellow pennant-shaped sign with black text: NO PASSING ZONE", "name": "Do Not Pass"}
    },
    {
        "id": "signs-014", "topic": "signs", "kind": "sign",
        "question": "You see a black rectangular sign with a white arrow pointing up and the words ONE WAY. What does it tell you?",
        "answer": "Traffic in the specified lane flows only in the direction of the arrow.",
        "explanation": "One Way signs indicate that you may only travel in the direction the arrow points. Entering a one-way street from the wrong direction is extremely dangerous and illegal.",
        "cite": {"edition": "2026-06", "page": 58}, "tags": ["one-way", "regulatory"],
        "quiz": {"type": "mc", "options": [
            "Traffic moves only in the direction the arrow points",
            "This lane is for through traffic only",
            "You must turn in the direction of the arrow",
            "The lane ends ahead"
        ], "correct": 0},
        "sign": {"file": "one-way.svg", "alt": "Black rectangular sign with a white arrow and text: ONE WAY", "name": "One Way"}
    },
    {
        "id": "signs-015", "topic": "signs", "kind": "sign",
        "question": "You encounter a white rectangular sign with a black arrow pointing up and to the right beside a vertical black bar. What must you do?",
        "answer": "Stay to the right of a traffic island, median, or obstruction ahead.",
        "explanation": "The Keep Right sign directs you to pass on the right side of an obstacle, such as a raised traffic island or a median. Do not drive to the left of this sign.",
        "cite": {"edition": "2026-06", "page": 58}, "tags": ["keep-right", "regulatory"],
        "quiz": {"type": "mc", "options": [
            "Stay to the right of a traffic island or obstruction ahead",
            "The right lane ends ahead",
            "You must turn right at the next intersection",
            "Only right turns are permitted from this lane"
        ], "correct": 0},
        "sign": {"file": "keep-right.svg", "alt": "White rectangular sign with a black arrow curving around a vertical bar", "name": "Keep Right"}
    },
    {
        "id": "signs-016", "topic": "signs", "kind": "sign",
        "question": "You see a sign that reads NO TURN ON RED. What must you do at a red light here?",
        "answer": "Wait for the traffic signal to turn green before making your turn.",
        "explanation": "The No Turn on Red sign overrides the general rule that right turns are allowed on red after stopping. When this sign is posted, you must remain stopped until the light turns green.",
        "cite": {"edition": "2026-06", "page": 58}, "tags": ["no-turn-on-red", "regulatory"],
        "quiz": {"type": "mc", "options": [
            "Wait for a green light before turning",
            "Turn right after stopping and checking for traffic",
            "Turn right only if no pedestrians are present",
            "Turn right only during daylight hours"
        ], "correct": 0},
        "sign": {"file": "no-turn-on-red.svg", "alt": "Red circular sign with white text: NO TURN ON RED", "name": "No Turn on Red"}
    },
    {
        "id": "signs-017", "topic": "signs", "kind": "sign",
        "question": "You see a sign reading CENTER LANE with a left-turn arrow and the word ONLY. What is that center lane used for?",
        "answer": "Left turns only, shared by traffic from both directions.",
        "explanation": "A center lane marked for left turns only is reserved for vehicles traveling in either direction to make left turns onto another roadway or a driveway. You must not use it to pass or to travel more than a short distance.",
        "cite": {"edition": "2026-06", "page": 58}, "tags": ["center-lane", "left-turn"],
        "quiz": {"type": "mc", "options": [
            "The center lane is shared by both directions for making left turns only",
            "The center lane is reserved for left-turning traffic from your direction only",
            "You may use the center lane to pass slower traffic",
            "The center lane is for emergency vehicles only"
        ], "correct": 0},
        "sign": {"file": "center-lane-left-turn.svg", "alt": "White rectangular sign reading CENTER LANE with a left-turn arrow and the word ONLY", "name": "Center Lane Left-Turn Only"}
    },
    {
        "id": "signs-018", "topic": "signs", "kind": "sign",
        "question": "You see a white rectangular sign that says REDUCED SPEED AHEAD. What should you do?",
        "answer": "Begin slowing down because a lower speed limit is posted ahead.",
        "explanation": "The Reduced Speed Ahead sign warns that the speed limit will drop soon, often when approaching a town, a curve, or a school zone. Start decelerating so you are at the lower speed when you reach the new limit.",
        "cite": {"edition": "2026-06", "page": 59}, "tags": ["reduced-speed", "regulatory"],
        "quiz": {"type": "mc", "options": [
            "Slow down now because a lower speed limit is coming up",
            "The speed limit has already changed",
            "You are entering a minimum speed zone",
            "Reduce speed only if traffic is heavy"
        ], "correct": 0},
        "sign": {"file": "reduced-speed-ahead.svg", "alt": "White rectangular sign with black text: REDUCED SPEED AHEAD", "name": "Reduced Speed Ahead"}
    },
    # Warning: railroad, school, pedestrian (pp. 59-60)
    {
        "id": "signs-019", "topic": "signs", "kind": "sign",
        "question": "You approach an X-shaped white sign with black lettering that reads RAIL ROAD. What does this sign identify?",
        "answer": "A railroad crossing.",
        "explanation": "The crossbuck is the standard sign identifying a railroad crossing. If more than one track crosses the road, a smaller sign below the crossbuck shows the number of tracks. Always look both ways and listen for trains before crossing.",
        "cite": {"edition": "2026-06", "page": 59}, "tags": ["railroad", "crossbuck"],
        "quiz": {"type": "mc", "options": [
            "A railroad crossing",
            "A road intersection ahead",
            "A divided highway crossing",
            "A pedestrian rail crossing"
        ], "correct": 0},
        "sign": {"file": "railroad-crossing.svg", "alt": "White X-shaped sign with black text: RAIL ROAD", "name": "Railroad Crossing"}
    },
    {
        "id": "signs-020", "topic": "signs", "kind": "sign",
        "question": "You see a yellow pentagon-shaped sign that reads SCHOOL. What does it warn you about?",
        "answer": "A school or an approved school crosswalk is ahead. Watch for children.",
        "explanation": "The pentagon shape is used only for school warning signs. When you see this sign, slow down, be alert for children walking or biking, and be prepared to stop. School zone speed limits may also apply.",
        "cite": {"edition": "2026-06", "page": 60}, "tags": ["school-zone", "warning"],
        "quiz": {"type": "mc", "options": [
            "A school or school crosswalk is ahead",
            "You must stop for a school bus here",
            "No passing is allowed near a school",
            "The speed limit is 15 mph at all times"
        ], "correct": 0},
        "sign": {"file": "school-zone.svg", "alt": "Yellow pentagon-shaped sign with black text: SCHOOL", "name": "School Zone"}
    },
    {
        "id": "signs-021", "topic": "signs", "kind": "sign",
        "question": "You encounter a yellow pentagon-shaped sign that reads SCHOOL CROSSING. What must you do?",
        "answer": "Watch for children in the crosswalk and be prepared to stop.",
        "explanation": "The School Crossing sign marks a designated crosswalk near a school. Drivers must yield to all pedestrians in crosswalks. Children may cross unpredictably, so slow down and be ready to brake.",
        "cite": {"edition": "2026-06", "page": 60}, "tags": ["school-crossing", "warning"],
        "quiz": {"type": "mc", "options": [
            "Watch for children crossing and be ready to stop",
            "Stop and wait until no children are visible",
            "Proceed at 15 mph without stopping",
            "Honk to alert children of your presence"
        ], "correct": 0},
        "sign": {"file": "school-crossing.svg", "alt": "Yellow pentagon-shaped sign with black text: SCHOOL CROSSING", "name": "School Crossing"}
    },
    {
        "id": "signs-022", "topic": "signs", "kind": "sign",
        "question": "You see a yellow diamond-shaped sign with a walking figure. What does it tell you to do?",
        "answer": "Watch for pedestrians crossing the road and be prepared to stop.",
        "explanation": "The Pedestrian Crossing sign warns that pedestrians may be crossing the road ahead. You must yield the right of way to pedestrians at intersections and crosswalks, whether marked or unmarked.",
        "cite": {"edition": "2026-06", "page": 60}, "tags": ["pedestrian", "warning"],
        "quiz": {"type": "mc", "options": [
            "Watch for pedestrians and yield to them at crosswalks",
            "Only pedestrians with a walk signal may cross here",
            "Pedestrians must yield to vehicles at this location",
            "This area is for pedestrian traffic only"
        ], "correct": 0},
        "sign": {"file": "pedestrian-crossing.svg", "alt": "Yellow diamond-shaped sign with a black figure of a walking person", "name": "Pedestrian Crossing"}
    },
    {
        "id": "signs-023", "topic": "signs", "kind": "sign",
        "question": "A yellow pennant-shaped sign appears on the left shoulder of a two-way highway. What does it warn you about?",
        "answer": "The start of a no-passing zone. Do not attempt to pass.",
        "explanation": "The No Passing Zone pennant is placed on the left side of the road to warn drivers on the leftmost lane that passing is not allowed. It marks where a no-passing zone begins, often accompanied by solid yellow pavement markings.",
        "cite": {"edition": "2026-06", "page": 60}, "tags": ["no-passing-zone", "warning"],
        "quiz": {"type": "mc", "options": [
            "You are entering a no-passing zone",
            "You must reduce speed immediately",
            "The left lane ends ahead",
            "You are approaching a school zone"
        ], "correct": 0},
        "sign": {"file": "no-passing-zone.svg", "alt": "Yellow pennant-shaped sign with black text: NO PASSING ZONE", "name": "No Passing Zone"}
    },
    # Intersections, curves, warnings (pp. 61-63)
    {
        "id": "signs-024", "topic": "signs", "kind": "sign",
        "question": "You see an orange triangle outlined in red on the back of a vehicle ahead. What does this emblem mean?",
        "answer": "The vehicle travels at 30 miles per hour or less and is using a public road.",
        "explanation": "The slow-moving vehicle emblem is required on farm implements, animal-drawn vehicles, and other vehicles that cannot exceed 30 mph. When you see it, adjust your speed or prepare to change lanes.",
        "cite": {"edition": "2026-06", "page": 61}, "tags": ["slow-moving", "warning"],
        "quiz": {"type": "mc", "options": [
            "The vehicle ahead travels at 30 mph or slower",
            "The vehicle is carrying hazardous materials",
            "The vehicle has the right of way at intersections",
            "The vehicle is a school bus loading children"
        ], "correct": 0},
        "sign": {"file": "slow-moving-vehicle.svg", "alt": "Orange triangle with a red border slow-moving vehicle emblem", "name": "Slow-Moving Vehicle"}
    },
    {
        "id": "signs-025", "topic": "signs", "kind": "sign",
        "question": "You see a yellow diamond with a black cross shape. What does this sign indicate?",
        "answer": "An intersection is ahead. Prepare to yield.",
        "explanation": "The crossroad sign is one of several intersection warning signs. It alerts you that another road crosses yours ahead. Look for traffic entering from the side and be ready to yield if required.",
        "cite": {"edition": "2026-06", "page": 61}, "tags": ["intersection", "warning"],
        "quiz": {"type": "mc", "options": [
            "An intersection is ahead",
            "A railroad crossing is ahead",
            "The road ends ahead",
            "A four-way stop is ahead"
        ], "correct": 0},
        "sign": {"file": "crossroad.svg", "alt": "Yellow diamond-shaped sign with a black cross", "name": "Crossroad"}
    },
    {
        "id": "signs-026", "topic": "signs", "kind": "sign",
        "question": "You see a yellow diamond with a black T shape. What should you expect?",
        "answer": "Traffic is coming from your right. Watch for vehicles entering the roadway.",
        "explanation": "The side road sign warns that a road joins your road from the side ahead. Watch for vehicles entering your path and be prepared to adjust your speed.",
        "cite": {"edition": "2026-06", "page": 61}, "tags": ["side-road", "warning"],
        "quiz": {"type": "mc", "options": [
            "A road joins from the side ahead",
            "The road ahead forms a T and you must turn",
            "Traffic merges from both sides",
            "The road narrows to one lane"
        ], "correct": 0},
        "sign": {"file": "side-road.svg", "alt": "Yellow diamond-shaped sign with a black T shape", "name": "Side Road"}
    },
    {
        "id": "signs-027", "topic": "signs", "kind": "sign",
        "question": "You see a yellow diamond with a vertical line and a horizontal bar at the bottom. What does this T-intersection sign warn?",
        "answer": "The road you are traveling on will end soon. Prepare to turn right or left.",
        "explanation": "The T-intersection sign alerts you that your road is about to end at a cross street. You will need to turn either right or left. Yield to cross traffic before proceeding.",
        "cite": {"edition": "2026-06", "page": 61}, "tags": ["t-intersection", "warning"],
        "quiz": {"type": "mc", "options": [
            "Your road will end at a cross street ahead",
            "Two roads merge ahead",
            "The road curves sharply to the right",
            "A side road joins from the left"
        ], "correct": 0},
        "sign": {"file": "t-intersection.svg", "alt": "Yellow diamond-shaped sign with a black T intersection symbol", "name": "T-Intersection Ahead"}
    },
    {
        "id": "signs-028", "topic": "signs", "kind": "sign",
        "question": "You see a yellow diamond sign with a black arrow curving to the right. What should you do?",
        "answer": "Slow down because the road curves ahead.",
        "explanation": "Curve warning signs show the direction the road bends. If the sign includes an advisory speed, slow to that speed before entering the curve. Keep right and do not pass on curves.",
        "cite": {"edition": "2026-06", "page": 61}, "tags": ["curve", "warning"],
        "quiz": {"type": "mc", "options": [
            "Slow down because the road curves ahead",
            "Turn right at the next intersection",
            "The right lane ends ahead",
            "Merge right immediately"
        ], "correct": 0},
        "sign": {"file": "curve.svg", "alt": "Yellow diamond-shaped sign with a black right-curving arrow", "name": "Curve"}
    },
    {
        "id": "signs-029", "topic": "signs", "kind": "sign",
        "question": "You see a yellow diamond with a black serpentine arrow. What does this sign warn about?",
        "answer": "The road ahead winds back and forth. Slow to a safe speed.",
        "explanation": "The winding road sign indicates a series of curves ahead, not just one. Reduce your speed, stay to the right, and do not attempt to pass in this area.",
        "cite": {"edition": "2026-06", "page": 62}, "tags": ["winding-road", "warning"],
        "quiz": {"type": "mc", "options": [
            "The road ahead has multiple curves",
            "You must turn right then left immediately",
            "The road surface is uneven",
            "Traffic must merge in alternating directions"
        ], "correct": 0},
        "sign": {"file": "winding-road.svg", "alt": "Yellow diamond-shaped sign with a black winding arrow", "name": "Winding Road Ahead"}
    },
    {
        "id": "signs-030", "topic": "signs", "kind": "sign",
        "question": "You see a yellow diamond-shaped sign with two black arrows pointing in opposite directions. What does it mean?",
        "answer": "You are leaving a one-way road and entering a two-way road. Stay to the right.",
        "explanation": "The two-way traffic sign alerts you that oncoming traffic will be in the lane to your left after a stretch of divided or one-way road. Adjust your lane position and be ready for opposing vehicles.",
        "cite": {"edition": "2026-06", "page": 62}, "tags": ["two-way-traffic", "warning"],
        "quiz": {"type": "mc", "options": [
            "You are entering a road with opposing traffic",
            "The road splits into two directions ahead",
            "Two lanes merge into one",
            "Traffic must travel in both directions on the same lane"
        ], "correct": 0},
        "sign": {"file": "two-way-traffic.svg", "alt": "Yellow diamond-shaped sign with two black arrows pointing opposite directions", "name": "Two-Way Traffic Ahead"}
    },
    {
        "id": "signs-031", "topic": "signs", "kind": "sign",
        "question": "You see a yellow diamond showing two curved arrows separating around a median. What does this sign indicate?",
        "answer": "The road is dividing into a divided highway. Stay to the right.",
        "explanation": "The divided highway begins sign tells you that the roadway will split into two separate roadways separated by a median. Each direction of travel stays on its own side.",
        "cite": {"edition": "2026-06", "page": 62}, "tags": ["divided-highway", "warning"],
        "quiz": {"type": "mc", "options": [
            "The road ahead becomes a divided highway",
            "You must merge into the right lane",
            "The highway ends ahead",
            "Two roads converge ahead"
        ], "correct": 0},
        "sign": {"file": "divided-highway-begins.svg", "alt": "Yellow diamond-shaped sign with two arrows curving apart around a median", "name": "Divided Highway Begins"}
    },
    {
        "id": "signs-032", "topic": "signs", "kind": "sign",
        "question": "You see a yellow diamond sign showing two lanes converging together. What does this sign warn?",
        "answer": "The divided highway ends ahead. Two-way traffic will no longer be separated by a median.",
        "explanation": "The divided highway ends sign warns that the physical barrier or median separating opposite directions of travel is about to end. Be alert for oncoming traffic in the lane to your left.",
        "cite": {"edition": "2026-06", "page": 62}, "tags": ["divided-highway-ends", "warning"],
        "quiz": {"type": "mc", "options": [
            "The divided highway ends and opposing traffic will be beside you",
            "Two lanes merge into one ahead",
            "The road surface changes ahead",
            "You must exit the highway soon"
        ], "correct": 0},
        "sign": {"file": "divided-highway-ends.svg", "alt": "Yellow diamond-shaped sign with two arrows converging", "name": "Divided Highway Ends"}
    },
    {
        "id": "signs-033", "topic": "signs", "kind": "sign",
        "question": "A yellow diamond sign shows a traffic light with red, yellow, and green lenses. What does it warn of?",
        "answer": "There is a traffic signal at the next intersection. Be prepared to stop.",
        "explanation": "The traffic signal ahead sign warns that you are approaching an intersection controlled by a traffic light. Be prepared to stop if the light is red or about to change. This sign is often used where a signal may be unexpected.",
        "cite": {"edition": "2026-06", "page": 62}, "tags": ["traffic-signal", "warning"],
        "quiz": {"type": "mc", "options": [
            "A traffic light controls the next intersection",
            "You must stop at the next intersection",
            "The traffic light is out of order",
            "A pedestrian crossing signal is ahead"
        ], "correct": 0},
        "sign": {"file": "traffic-signal-ahead.svg", "alt": "Yellow diamond-shaped sign with a black traffic signal symbol", "name": "Traffic Signal Ahead"}
    },
    {
        "id": "signs-034", "topic": "signs", "kind": "sign",
        "question": "You see a yellow diamond with a black arrow making a sharp right-angle turn. What does this sign mean?",
        "answer": "The road ahead sharply changes direction. Slow to a safe speed.",
        "explanation": "The sharp turn sign indicates a sudden change in road direction that requires a significant reduction in speed. Unlike a gentle curve, this turn needs your full attention and a slower approach.",
        "cite": {"edition": "2026-06", "page": 62}, "tags": ["sharp-turn", "warning"],
        "quiz": {"type": "mc", "options": [
            "The road sharply changes direction ahead",
            "You must turn right immediately",
            "The road dead-ends ahead",
            "A hairpin turn is 500 feet ahead"
        ], "correct": 0},
        "sign": {"file": "sharp-turn.svg", "alt": "Yellow diamond-shaped sign with a black sharp-turn arrow", "name": "Sharp Turn"}
    },
    # Conditions, lanes, construction (pp. 63-64)
    {
        "id": "signs-035", "topic": "signs", "kind": "sign",
        "question": "A yellow diamond sign shows a car with wavy lines behind it. What road condition does this warn about?",
        "answer": "The road surface is slippery when wet. Reduce your speed.",
        "explanation": "The slippery road sign is often placed near bridges and overpasses, which freeze before the rest of the road. When you see this sign, reduce speed and avoid sudden braking or steering.",
        "cite": {"edition": "2026-06", "page": 63}, "tags": ["slippery-road", "warning"],
        "quiz": {"type": "mc", "options": [
            "The road surface is slippery when wet",
            "The road has loose gravel",
            "The road is under construction",
            "Ice may be present on the bridge"
        ], "correct": 0},
        "sign": {"file": "slippery-road.svg", "alt": "Yellow diamond-shaped sign with a car and wavy skid marks", "name": "Slippery Road"}
    },
    {
        "id": "signs-036", "topic": "signs", "kind": "sign",
        "question": "A yellow diamond warning sign shows a truck on a downward slope. What does this sign warn about?",
        "answer": "The road ahead declines steeply. Check that your brakes work.",
        "explanation": "The steep hill sign warns of a significant downhill grade. Before descending, make sure your vehicle's brakes are in good working order. Use lower gears to help control speed on the descent.",
        "cite": {"edition": "2026-06", "page": 63}, "tags": ["steep-hill", "warning"],
        "quiz": {"type": "mc", "options": [
            "A steep downhill grade is ahead",
            "The road climbs sharply ahead",
            "Trucks must use a lower gear ahead",
            "The road is closed to heavy vehicles"
        ], "correct": 0},
        "sign": {"file": "steep-hill.svg", "alt": "Yellow diamond-shaped sign with a truck on a downward slope", "name": "Steep Hill"}
    },
    {
        "id": "signs-037", "topic": "signs", "kind": "sign",
        "question": "A yellow diamond shows two lanes where the right lane tapers away. What does this sign tell you?",
        "answer": "The right lane ends. Vehicles in the right lane must merge into the left lane.",
        "explanation": "The lane ends sign warns that two lanes will become one. Drivers in the lane that is ending must yield to traffic in the continuing lane and merge when safe. Use the zipper merge technique near the merge point.",
        "cite": {"edition": "2026-06", "page": 63}, "tags": ["lane-ends", "warning"],
        "quiz": {"type": "mc", "options": [
            "The right lane ends and traffic must merge left",
            "The road expands to three lanes ahead",
            "The left lane is exit only",
            "Construction begins in the right lane"
        ], "correct": 0},
        "sign": {"file": "lane-ends.svg", "alt": "Yellow diamond-shaped sign showing a lane ending", "name": "Lane Ends"}
    },
    {
        "id": "signs-038", "topic": "signs", "kind": "sign",
        "question": "A yellow diamond sign shows an arrow entering the main road from the side. What does it warn about?",
        "answer": "Vehicles will merge onto the roadway from the side. Be prepared to let them in.",
        "explanation": "The merging traffic sign warns that another road joins yours ahead, and vehicles from that road will enter your lane. Adjust your speed or change lanes if possible to accommodate merging traffic.",
        "cite": {"edition": "2026-06", "page": 63}, "tags": ["merging-traffic", "warning"],
        "quiz": {"type": "mc", "options": [
            "Vehicles will enter your lane from a side road ahead",
            "Your lane ends and you must merge",
            "Two roads cross ahead",
            "You must exit the roadway soon"
        ], "correct": 0},
        "sign": {"file": "merging-traffic.svg", "alt": "Yellow diamond-shaped sign showing a road joining the main road", "name": "Merging Traffic"}
    },
    {
        "id": "signs-039", "topic": "signs", "kind": "sign",
        "question": "A yellow diamond sign shows a lane being added alongside the existing lanes. What does this mean for you?",
        "answer": "The roadway gains an additional lane. New traffic will not have to merge.",
        "explanation": "The added lane sign indicates that an extra lane will appear on the road ahead. Unlike a merge, this means more space without the need for vehicles to squeeze in. Still, be aware of drivers entering the new lane.",
        "cite": {"edition": "2026-06", "page": 63}, "tags": ["added-lane", "warning"],
        "quiz": {"type": "mc", "options": [
            "An additional lane opens ahead without requiring a merge",
            "You must merge into the right lane",
            "The road narrows ahead",
            "A passing lane begins ahead"
        ], "correct": 0},
        "sign": {"file": "added-lane.svg", "alt": "Yellow diamond-shaped sign showing a lane being added", "name": "Added Lane"}
    },
    {
        "id": "signs-040", "topic": "signs", "kind": "sign",
        "question": "A yellow diamond warning sign shows a truck under a low bridge with a height measurement. What does this sign mean?",
        "answer": "The clearance ahead is limited. Do not proceed if your vehicle is taller than the posted height.",
        "explanation": "The low clearance sign warns that an overpass or bridge has limited vertical clearance. If your vehicle, including any cargo or roof rack, exceeds the height shown on the sign, you must find an alternate route to avoid becoming stuck or causing a collision.",
        "cite": {"edition": "2026-06", "page": 63}, "tags": ["low-clearance", "warning"],
        "quiz": {"type": "mc", "options": [
            "The bridge ahead has restricted height clearance",
            "The road ahead has a weight limit",
            "The road narrows ahead",
            "Overheight vehicles must use the left lane"
        ], "correct": 0},
        "sign": {"file": "low-clearance.svg", "alt": "Yellow diamond-shaped sign with a truck and low bridge clearance symbol", "name": "Low Clearance"}
    },
    {
        "id": "signs-041", "topic": "signs", "kind": "sign",
        "question": "A yellow diamond sign shows the road narrowing with side barriers. What does this sign warn about?",
        "answer": "The bridge ahead is narrower than the roadway. Proceed with caution.",
        "explanation": "The narrow bridge sign warns that the bridge you are approaching is not as wide as the road you are currently on. Reduce speed and watch for oncoming traffic that may need extra space.",
        "cite": {"edition": "2026-06", "page": 63}, "tags": ["narrow-bridge", "warning"],
        "quiz": {"type": "mc", "options": [
            "The bridge ahead is narrower than the road",
            "The bridge ahead is closed",
            "Weight limits apply on the bridge",
            "One lane of the bridge is closed"
        ], "correct": 0},
        "sign": {"file": "narrow-bridge.svg", "alt": "Yellow diamond-shaped sign showing a narrow bridge", "name": "Narrow Bridge"}
    },
    {
        "id": "signs-042", "topic": "signs", "kind": "sign",
        "question": "You see an orange diamond-shaped sign with a person holding a flag. What must you do in an active work zone?",
        "answer": "Drive cautiously. A flagger is directing traffic ahead.",
        "explanation": "The flagger ahead sign warns that a person with a flag or sign is controlling traffic in a work zone. Slow down, be prepared to stop, and follow the flagger's directions. The fine for speeding in a work zone with workers present is 300 dollars.",
        "cite": {"edition": "2026-06", "page": 64}, "tags": ["flagger", "construction"],
        "quiz": {"type": "mc", "options": [
            "A flagger is controlling traffic in a work zone ahead",
            "A police officer is directing traffic ahead",
            "The road is closed ahead",
            "School crossing guard ahead"
        ], "correct": 0},
        "sign": {"file": "flagger-ahead.svg", "alt": "Orange diamond-shaped sign with a black figure holding a flag", "name": "Flagger Ahead"}
    },
    {
        "id": "signs-043", "topic": "signs", "kind": "sign",
        "question": "An orange diamond sign shows a person working. What does this sign mean for drivers?",
        "answer": "Workers are performing maintenance on the roadway ahead. Slow down and move away from them.",
        "explanation": "The workers ahead sign alerts you that road crews are working on or near the road. Reduce your speed and adjust your lane position to give workers as much space as possible. Speeding fines are higher in work zones when workers are present.",
        "cite": {"edition": "2026-06", "page": 64}, "tags": ["workers", "construction"],
        "quiz": {"type": "mc", "options": [
            "Road workers are present ahead; slow down and give them space",
            "You must stop and wait for a pilot car",
            "The road ahead is closed to all traffic",
            "Detour ahead; follow the orange signs"
        ], "correct": 0},
        "sign": {"file": "workers-ahead.svg", "alt": "Orange diamond-shaped sign with a black figure of a worker", "name": "Workers Ahead"}
    },
    # Roundabout, stop ahead, signal ahead, deer, yield to pedestrians
    {
        "id": "signs-044", "topic": "signs", "kind": "sign",
        "question": "You see a white sign reading ROUNDABOUT. What rule applies when entering a roundabout?",
        "answer": "Yield to vehicles already in the roundabout and drive counterclockwise until your exit.",
        "explanation": "Roundabouts improve traffic flow and are safer than four-way stops. Always yield to traffic already circulating from your left. Do not stop, pass, or change lanes within a roundabout.",
        "cite": {"edition": "2026-06", "page": 58}, "tags": ["roundabout", "regulatory"],
        "quiz": {"type": "mc", "options": [
            "Yield to vehicles already in the circle, then enter counterclockwise",
            "Stop and wait for the roundabout to clear completely before entering",
            "Vehicles inside the roundabout must yield to you",
            "Enter at full speed and merge into traffic"
        ], "correct": 0},
        "sign": {"file": "roundabout.svg", "alt": "White rectangular sign reading ROUNDABOUT with a circular arrow symbol", "name": "Roundabout"}
    },
    {
        "id": "signs-045", "topic": "signs", "kind": "sign",
        "question": "You see a yellow diamond sign with a red octagon symbol and the word AHEAD printed below. What does this combination tell you?",
        "answer": "A stop sign is ahead. Prepare to come to a complete stop.",
        "explanation": "The stop ahead sign warns that a stop sign is coming up, often around a curve or over a hill where the stop sign itself is not yet visible. Begin slowing down so you can stop fully at the stop line.",
        "cite": {"edition": "2026-06", "page": 61}, "tags": ["stop-ahead", "warning"],
        "quiz": {"type": "mc", "options": [
            "A stop sign is ahead; prepare to stop",
            "You must stop immediately",
            "The road ends ahead",
            "A yield sign is ahead"
        ], "correct": 0},
        "sign": {"file": "stop-ahead.svg", "alt": "Yellow diamond-shaped sign with a red STOP octagon and the word AHEAD", "name": "Stop Ahead"}
    },
    {
        "id": "signs-046", "topic": "signs", "kind": "sign",
        "question": "You see a yellow diamond with a traffic signal symbol and the word AHEAD underneath. What should you do?",
        "answer": "A traffic signal is ahead. Be prepared to stop if the light is red.",
        "explanation": "The signal ahead sign warns that you are approaching a traffic light that may not be visible yet. Check your speed and be ready to stop on red. Do not speed up to beat a yellow light.",
        "cite": {"edition": "2026-06", "page": 62}, "tags": ["signal-ahead", "warning"],
        "quiz": {"type": "mc", "options": [
            "A traffic signal controls the intersection ahead",
            "The traffic signal is out of order",
            "You must stop regardless of the light color",
            "A pedestrian crossing signal is ahead"
        ], "correct": 0},
        "sign": {"file": "signal-ahead.svg", "alt": "Yellow diamond-shaped sign with a traffic signal symbol and the word AHEAD", "name": "Signal Ahead"}
    },
    {
        "id": "signs-047", "topic": "signs", "kind": "sign",
        "question": "You see a yellow diamond-shaped sign with the silhouette of a deer. What does this sign warn about?",
        "answer": "Animals may be crossing the road ahead. Watch for deer and be prepared to stop.",
        "explanation": "Deer crossing signs are placed in areas where deer are known to cross the road frequently. Deer are most active at dawn and dusk. If you see one deer, expect more to follow. Slow down and use high beams when no oncoming traffic is present.",
        "cite": {"edition": "2026-06", "page": 63}, "tags": ["deer", "animal-crossing"],
        "quiz": {"type": "mc", "options": [
            "Deer may cross the road ahead; slow down and watch carefully",
            "A wildlife refuge is ahead",
            "Hunting is allowed in this area",
            "Do not feed the animals"
        ], "correct": 0},
        "sign": {"file": "deer-crossing.svg", "alt": "Yellow diamond-shaped sign with a black deer silhouette", "name": "Deer Crossing"}
    },
    {
        "id": "signs-048", "topic": "signs", "kind": "sign",
        "question": "You see a yellow diamond sign with a walking figure and crosswalk lines. What should you expect?",
        "answer": "Pedestrians cross the road here. Slow down and be ready to yield.",
        "explanation": "This yield-to-pedestrians sign marks a designated crossing area. Minnesota law requires drivers to stop and yield to pedestrians at every crosswalk, whether marked with paint or unmarked at an intersection.",
        "cite": {"edition": "2026-06", "page": 60}, "tags": ["pedestrian", "yield"],
        "quiz": {"type": "mc", "options": [
            "Yield to pedestrians crossing at this location",
            "Pedestrians must yield to vehicles here",
            "This is a school crossing only during school hours",
            "Only pedestrians with a walk signal may cross"
        ], "correct": 0},
        "sign": {"file": "yield-to-pedestrians.svg", "alt": "Yellow diamond-shaped sign with a walking figure and crosswalk lines", "name": "Yield to Pedestrians"}
    },
]

# Validate
assert len(new_cards) == 42, f"Expected 42, got {len(new_cards)}"
new_ids = {c["id"] for c in new_cards}
existing_ids = {c["id"] for c in deck["cards"]}
assert not new_ids & existing_ids, f"ID collision: {new_ids & existing_ids}"

for c in new_cards:
    assert c["kind"] == "sign", f"{c['id']} not sign kind"
    assert sign_file_exists(c["sign"]["file"]), f"Missing sign file: {c['sign']['file']}"
    # validate quiz options are 4 distinct
    assert len(set(c["quiz"]["options"])) == 4, f"{c['id']} has duplicate options"
    assert c["quiz"]["correct"] in (0, 1, 2, 3), f"{c['id']} bad correct index"

deck["cards"].extend(new_cards)

with open(DECK_PATH, "w") as f:
    json.dump(deck, f, indent=2)

print(f"OK - {len(new_cards)} cards added. Deck now has {len(deck['cards'])} total.")
