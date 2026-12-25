// Content from "The Reset Plan" PDF. Edit freely: the app reads everything from here.

export const TARGETS = { kcalMin: 1500, kcalMax: 1600, kcal: 1550, protein: 130, waterMl: 2000, pages: 10 };

// Weekday timetable (Mon–Fri). Each item can become a notification.
export const SCHEDULE = [
  { time: '06:30', title: 'Wake up', body: 'Water, bathroom, get dressed. No elaborate routine.', kind: 'routine' },
  { time: '06:45', title: 'Breakfast', body: 'Grab your prepped jar or bowl.', kind: 'meal' },
  { time: '08:45', title: 'Work', body: 'Keep water nearby.', kind: 'routine', silent: true },
  { time: '12:40', title: 'Gym time', body: "Today's session is ready in FreshSpace.", kind: 'gym', trainingOnly: true },
  { time: '13:45', title: 'Home + lunch', body: 'Your main post-workout meal. Protein first.', kind: 'meal' },
  { time: '14:15', title: 'Shower + self-care', body: 'Make it feel like a reset, not a chore.', kind: 'routine' },
  { time: '15:00', title: 'Rest / nap', body: 'A nap is okay. 20–30 min if it hurts your sleep.', kind: 'routine' },
  { time: '16:00', title: 'Study / career hour', body: 'One focused hour. Pick one small task first.', kind: 'focus' },
  { time: '17:00', title: 'People time', body: 'A friend, a walk, or a call to Lebanon.', kind: 'people' },
  { time: '19:00', title: 'Dinner', body: 'Pick one of your dinners. Colourful plate.', kind: 'meal' },
  { time: '19:45', title: 'Free time', body: 'Enjoy your evening. No productivity block.', kind: 'routine', silent: true },
  { time: '21:30', title: 'Prep tomorrow', body: 'Breakfast, lunch box, clothes and gym bag.', kind: 'prep' },
  { time: '21:45', title: 'Reading time', body: '10 pages before wind-down.', kind: 'mind' },
  { time: '22:30', title: 'Wind down', body: 'Lower the lights, phone aside.', kind: 'routine' },
  { time: '23:00', title: 'Sleep', body: 'Consistent bedtime is the goal.', kind: 'routine', silent: true },
];

export const WEEKEND = {
  6: [{ time: '10:00', title: 'Something fun', body: 'Walk, friends, family, errands. Enjoy it.', kind: 'people' }],
  0: [{ time: '17:00', title: 'Sunday reset', body: 'Meal prep, laundry, plan the week gently. And your weekly check-in!', kind: 'prep' }],
};

export const WATER_REMINDERS = { start: '07:00', end: '21:00', everyMin: 90 };

// 0 = Sunday … 6 = Saturday
export const WEEK_PLAN = {
  1: { session: 'd1', extra: 'Normal routine; prep Tuesday breakfast.' },
  2: { session: 'd2', extra: 'Prioritise a good lunch and recovery.' },
  3: { session: null, label: 'Rest / gentle walk', extra: 'Social time, mobility, or an easy evening.' },
  4: { session: 'd3', extra: 'Keep upper-body work controlled and balanced.' },
  5: { session: 'd4', extra: 'Keep quad work knee-friendly and pain-free.' },
  6: { session: null, label: 'Optional walk / fun activity', extra: 'Friends, family, errands, something enjoyable.' },
  0: { session: null, label: 'Rest', extra: 'Meal prep, laundry, plan the week gently.' },
};

export const SESSIONS = {
  d1: {
    name: 'Day 1 · Pull', short: 'Pull', focus: 'Back focused + cardio',
    exercises: [
      { id: 'lat-pulldown', name: 'Lat pulldown', sets: 3, reps: '8–12', cue: 'Pull elbows down; avoid swinging or shrugging.', rest: 90 },
      { id: 'cs-row', name: 'Chest-supported row', sets: 3, reps: '8–12', cue: 'Pause briefly with shoulder blades gently back.', rest: 90 },
      { id: 'sa-cable-row', name: 'Single-arm cable row', sets: 2, reps: '10–12 each', cue: 'Keep torso still; pull elbow toward hip.', rest: 90 },
      { id: 'reverse-pec', name: 'Reverse pec deck', sets: 2, reps: '12–15', cue: 'Light weight; move from the rear shoulders.', rest: 60 },
      { id: 'face-pull', name: 'Face pulls', sets: 2, reps: '12–15', cue: 'Rope toward face; elbows high but comfortable.', rest: 60 },
      { id: 'biceps-curl', name: 'Biceps curl', sets: 3, reps: '10–12', cue: 'No body swing; controlled lowering.', rest: 60 },
    ],
    finisher: 'Cardio: 12–20 min easy-to-moderate bike, elliptical or treadmill walk.',
  },
  d2: {
    name: 'Day 2 · Legs', short: 'Legs', focus: 'Glutes + hamstrings + core',
    exercises: [
      { id: 'hip-thrust', name: 'Hip thrust', sets: 3, reps: '8–12', cue: "Pause at the top; ribs down, don't over-arch.", rest: 90 },
      { id: 'rdl', name: 'Romanian deadlift', sets: 3, reps: '8–10', cue: 'Soft knees, hips travel back; feel hamstrings.', rest: 90 },
      { id: 'leg-curl', name: 'Seated or lying leg curl', sets: 3, reps: '10–15', cue: 'Slow return; use a comfortable range.', rest: 90 },
      { id: 'kickback', name: 'Cable glute kickback', sets: 2, reps: '12–15 each', cue: 'Small controlled range; avoid arching lower back.', rest: 60 },
      { id: 'abduction', name: 'Hip abduction machine', sets: 2, reps: '15–20', cue: 'Controlled reps; no bouncing.', rest: 60 },
    ],
    finisher: 'Core: dead bug 2×8/side · Pallof press 2×10/side · plank 2×20–30 s.',
  },
  d3: {
    name: 'Day 3 · Push', short: 'Push', focus: 'Moderate upper body + cardio',
    exercises: [
      { id: 'chest-press', name: 'Machine chest press', sets: 3, reps: '8–12', cue: "Comfortable grip and range; don't force deep stretch.", rest: 90 },
      { id: 'shoulder-press', name: 'Seated shoulder press', sets: 2, reps: '8–10', cue: 'Moderate load; stop before form breaks.', rest: 90 },
      { id: 'lateral-raise', name: 'Lateral raise', sets: 3, reps: '12–15', cue: 'Light weight; lead with elbows, no swinging.', rest: 60 },
      { id: 'chest-fly', name: 'Cable chest fly', sets: 2, reps: '12–15', cue: 'Gentle range; keep shoulders comfortable.', rest: 60 },
      { id: 'pushdown', name: 'Triceps rope pushdown', sets: 3, reps: '10–15', cue: 'Keep elbows near your sides.', rest: 60 },
      { id: 'oh-triceps', name: 'Overhead triceps extension (optional)', sets: 2, reps: '10–12', cue: 'Only if shoulders feel comfortable.', rest: 60 },
    ],
    finisher: 'Cardio: 12–20 min easy-to-moderate. Bike or elliptical if comfortable.',
  },
  d4: {
    name: 'Day 4 · Legs', short: 'Legs', focus: 'Glutes + quads + core',
    exercises: [
      { id: 'hip-thrust', name: 'Hip thrust or glute bridge', sets: 3, reps: '10–12', cue: 'Glute-focused; controlled pause at the top.', rest: 90 },
      { id: 'leg-press', name: 'Leg press (comfortable range)', sets: 3, reps: '10–12', cue: "Shallow-to-moderate range that feels good; don't force depth.", rest: 90 },
      { id: 'leg-ext', name: 'Leg extension (optional, light)', sets: 2, reps: '12–15', cue: 'Only if pain-free. Skip if it irritates your knee.', rest: 60 },
      { id: 'pull-through', name: 'Cable pull-through', sets: 3, reps: '10–12', cue: 'Hinge from hips; keep spine neutral.', rest: 90 },
      { id: 'abduction', name: 'Hip abduction machine', sets: 2, reps: '15–20', cue: 'Smooth, controlled reps.', rest: 60 },
      { id: 'leg-curl', name: 'Seated hamstring curl', sets: 2, reps: '12–15', cue: 'Slow lowering.', rest: 60 },
    ],
    finisher: 'Core: reverse crunch 2×10–12 · Pallof press 2×10/side · bird dog 2×8/side.',
  },
};

export const KNEE_NOTE = 'Knee-friendly: comfortable range, controlled reps. Stop on sharp pain, giving-way or swelling.';

export const MEALS = {
  breakfast: [
    { id: 'b1', name: 'Strawberry cheesecake overnight oats', kcal: 380, p: 32 },
    { id: 'b2', name: 'Banana protein pancakes', kcal: 390, p: 34 },
    { id: 'b3', name: 'Halloumi & za’atar breakfast wrap', kcal: 390, p: 30 },
    { id: 'b4', name: 'Banana-berry yoghurt bowl', kcal: 360, p: 35 },
  ],
  lunch: [
    { id: 'l1', name: 'Lemon-garlic chicken pesto pasta', kcal: 480, p: 45 },
    { id: 'l2', name: 'Tuna & loaded jacket potato', kcal: 475, p: 44 },
    { id: 'l3', name: 'Lebanese-style turkey kofta bowl', kcal: 475, p: 42 },
    { id: 'l4', name: 'Chicken shawarma rice bowl', kcal: 490, p: 45 },
    { id: 'l5', name: 'Beef & mushroom potato skillet', kcal: 490, p: 40 },
    // Work lunch collection: 450–500 kcal, 40–45 g protein, meal-prep friendly, good reheated or cold
    { id: 'l6', name: 'Butter chicken & basmati rice', kcal: 475, p: 43, isNew: true, tags: ['Reheats well'] },
    { id: 'l7', name: 'Creamy chicken pesto pasta', kcal: 480, p: 44, isNew: true, tags: ['Reheats well', 'Mild smell'] },
    { id: 'l8', name: 'Lebanese turkey kofta couscous bowl', kcal: 470, p: 43, isNew: true, tags: ['Great cold'] },
    { id: 'l9', name: 'Honey-soy chicken rice bowl', kcal: 480, p: 43, isNew: true, tags: ['Reheats well'] },
    { id: 'l10', name: 'Creamy beef mushroom pasta', kcal: 490, p: 42, isNew: true, tags: ['Reheats well'] },
  ],
  snack: [
    { id: 's1', name: 'Cottage cheese apple crunch', kcal: 190, p: 20 },
    { id: 's2', name: 'Blueberry Greek yoghurt bowl', kcal: 180, p: 21 },
    { id: 's3', name: 'Mini protein shake + fruit', kcal: 190, p: 23 },
    { id: 's4', name: 'Labneh-style savoury plate', kcal: 190, p: 19 },
  ],
  dinner: [
    { id: 'd1', name: 'Steak, smashed potatoes & pepper sauce', kcal: 530, p: 42 },
    { id: 'd2', name: 'Chicken fajita bowl', kcal: 525, p: 46 },
    { id: 'd3', name: 'Beef burrito bowl', kcal: 530, p: 43 },
    { id: 'd4', name: 'Garlic-lemon salmon plate', kcal: 525, p: 35 },
    { id: 'd5', name: 'Chicken, mushroom & creamy mustard pan', kcal: 510, p: 48 },
  ],
};

export const MEAL_SLOTS = [
  { key: 'breakfast', label: 'Breakfast', time: '06:45' },
  { key: 'lunch', label: 'Lunch · post-gym', time: '13:45' },
  { key: 'snack', label: 'Snack', time: 'any time' },
  { key: 'dinner', label: 'Dinner', time: '19:00' },
];

export const SHOPPING = {
  Protein: ['Chicken breast', 'Lean beef mince / steak', 'Turkey mince', 'Tuna', 'Salmon', 'Eggs', 'Cottage cheese', 'Greek yoghurt / skyr', 'Whey'],
  Carbs: ['Oats', 'Potatoes', 'Rice', 'Pasta', 'Bulgur', 'Wholemeal wraps', 'Rice cakes'],
  'Fruit & veg': ['Berries (frozen is fine)', 'Bananas', 'Apples', 'Tomatoes', 'Cucumber', 'Peppers', 'Onions', 'Mushrooms', 'Spinach', 'Broccoli', 'Green beans', 'Salad'],
  'Flavour & extras': ['Halloumi', 'Chia', 'Almonds', 'Granola', 'Avocado', 'Pesto', 'Parmesan', 'Salsa', 'Light crème fraîche', 'Za’atar', 'Garlic', 'Lemon', 'Seven-spice', 'Cumin', 'Paprika', 'Mustard'],
};

export const DEFAULT_TASKS = ["Prep tomorrow's breakfast", 'Study hour: one small task', 'Pack gym bag'];

export const MIND_EXERCISES = [
  { id: 'good-things', name: 'Three good things', mins: 5, intro: 'Write down three small things that went well today, and why.', type: 'three' },
  { id: 'box', name: 'Box breathing', mins: 3, intro: 'Breathe in 4 · hold 4 · out 4 · hold 4. Follow the square.', type: 'breath' },
  { id: 'reframe', name: 'Reframe a thought', mins: 5, intro: 'Catch one heavy thought and look at it from another side.', type: 'reframe' },
  { id: 'body-scan', name: 'Body scan', mins: 8, intro: 'Slowly move your attention from feet to head. Notice, no judging.', type: 'scan' },
  { id: 'journal', name: 'Free journal', mins: 0, intro: 'Write whatever is on your mind.', type: 'journal' },
];

export const CHECKIN_AREAS = [
  { key: 'energy', label: 'Energy', tip: 'Review sleep, food and stress; reduce training load if needed.' },
  { key: 'hunger', label: 'Hunger', tip: "Add a snack or larger portions; don't tighten the plan." },
  { key: 'gym', label: 'Gym', tip: 'Reduce load or sets, check form and respect knee symptoms.' },
  { key: 'mood', label: 'Mood', tip: 'Reach out to someone, and book a GP appointment if low mood continues.' },
  { key: 'routine', label: 'Routine', tip: 'Keep the anchors and drop non-essential tasks on difficult days.' },
];

// Full recipes from the plan, keyed by meal id. Macros are estimates; check your labels.
export const RECIPES = {
  b1: { ing: ['30 g oats', '200 g 0% Greek yoghurt', '100 g strawberries (fresh or frozen)', '10 g chia seeds', '15 g granola'],
    steps: ['Mix oats, yoghurt, strawberries and chia in a jar.', 'Chill overnight.', 'Add the granola just before eating, for crunch.'],
    tip: 'Optional: vanilla or cinnamon, or a little zero-calorie syrup. Make 2–3 jars at once; use within 2–3 days.' },
  b2: { ing: ['1 whole egg', '30 g oats', '½–1 small banana (about 80 g)', '15 g whey', '100 g Greek yoghurt, to serve'],
    steps: ['Blend the egg, oats, banana and whey.', 'Cook small pancakes in a non-stick pan.', 'Serve with the yoghurt.'],
    tip: 'No separating eggs. Make a double batch and keep half in the fridge for the next morning.' },
  b3: { ing: ['1 small wholemeal wrap', '2 eggs', '25 g halloumi', 'Tomato and cucumber', 'Za’atar'],
    steps: ['Scramble the eggs with the halloumi.', 'Fill the wrap with eggs, tomato and cucumber.', 'Sprinkle with za’atar.'],
    tip: 'A savoury option for non-oats days. Keep the halloumi measured: it is energy-dense.' },
  b4: { ing: ['200 g skyr or high-protein Greek yoghurt', '20 g whey', '½ banana', '100 g berries', '10 g chopped almonds or coconut'],
    steps: ['Stir the whey into the yoghurt first.', 'Add the fruit and toppings.'],
    tip: 'Takes two minutes. Frozen berries are fine.' },
  l1: { ing: ['130 g chicken breast', '60 g dry pasta', '10 g pesto', '10 g parmesan', 'Cherry tomatoes', 'Spinach', 'Lemon, garlic, pepper'],
    steps: ['Cook the pasta.', 'Cook the chicken with garlic, pepper and lemon.', 'Toss everything with the pesto, tomatoes and spinach; top with parmesan.'] },
  l2: { ing: ['200 g potato', '120 g drained tuna', '100 g cottage cheese', '10–15 g light mayo', 'Cucumber, pickles, salad'],
    steps: ['Bake or microwave the potato.', 'Mix the tuna with cottage cheese, mayo and seasoning.', 'Load the potato and serve with the salad.'] },
  l3: { ing: ['130 g lean turkey mince', '45 g dry bulgur', 'Onion and parsley', 'Cucumber-tomato salad', '80 g Greek yoghurt', 'Seven-spice, cumin, paprika, garlic'],
    steps: ['Cook the bulgur.', 'Season the mince with seven-spice, cumin, paprika, garlic, onion and parsley; shape and cook.', 'Serve with bulgur, salad and yoghurt.'] },
  l4: { ing: ['130 g chicken breast', '50 g dry rice', 'Lettuce, tomato, pickles', '60 g Greek yoghurt', 'Lemon, garlic, paprika, cumin, a little cinnamon'],
    steps: ['Cook the rice.', 'Season the chicken with the spices, lemon and garlic; pan-cook it.', 'Serve as a bowl with the salad and yoghurt.'] },
  l5: { ing: ['120 g lean beef mince', '220 g potatoes', 'Mushrooms and onion', '80 g Greek yoghurt', 'Cucumber, spices'],
    steps: ['Boil or roast the potatoes and dice them.', 'Brown the mince with mushrooms, onion and spices.', 'Add the potatoes; serve with a yoghurt-cucumber sauce.'] },
  l6: { macros: '48 g carbs · 11 g fat',
    ing: ['Chicken: 130 g raw chicken breast, diced', '50 g 0% Greek yoghurt', '1 tsp garam masala, ½ tsp paprika, ½ tsp turmeric', 'Garlic and ginger, salt and pepper',
      'Sauce: 100 g tomato passata', '30 g onion, finely chopped', '3 g butter', '20 g light cooking cream', '30 g 0% Greek yoghurt', 'Garam masala, paprika, cumin, a little chilli (optional)',
      'To serve: 45 g basmati rice (dry weight)', '100 g broccoli or green beans'],
    steps: ['Marinate: mix the chicken with the yoghurt, garlic, ginger and spices. Leave 20–30 min if you can.', 'Pan-fry the chicken in a non-stick pan until cooked through. Set aside.',
      'Sauce: melt the butter, sauté the onion, add the passata and spices. Simmer 5 min.', 'Add the light cream and the cooked chicken.',
      'Turn off the heat, then stir in the yoghurt so it goes creamy without splitting.', 'Serve with the basmati rice and vegetables.'],
    why: 'Greek yoghurt replaces most of the cream, a little butter keeps the classic flavour, and the rice gives you energy for the gym.' },
  l7: { ing: ['130 g chicken breast', '55 g dry pasta', '10 g pesto', '10 g parmesan', '50 g Greek yoghurt', 'Cherry tomatoes', 'Spinach', 'Italian seasoning'],
    steps: ['Cook the pasta.', 'Cook the chicken with Italian seasoning.', 'Mix the pesto with the Greek yoghurt.', 'Combine pasta, chicken, sauce, tomatoes and spinach. Finish with parmesan.'],
    why: 'Creamy, comforting, and no strong smell at the office.' },
  l8: { ing: ['140 g lean turkey mince', '45 g dry couscous', '100 g Greek yoghurt', 'Cucumber and tomato', 'Parsley', 'Seven-spice, cumin, paprika', 'Lemon'],
    steps: ['Season the mince with seven-spice, cumin, paprika and parsley; roll small kofta balls.', 'Pan-cook the kofta until cooked through.', 'Prepare the couscous.', 'Grate some cucumber into the yoghurt with lemon for the sauce; serve with tomato and cucumber.'],
    why: 'Lebanese flavours, fresh and filling. Also excellent cold.' },
  l9: { ing: ['140 g chicken breast', '45 g dry jasmine rice', '10 g honey', '10 ml soy sauce', '5 g sesame seeds', 'Broccoli and carrots', 'Garlic and ginger'],
    steps: ['Cook the rice.', 'Cook the chicken with garlic and ginger, then glaze it with the honey and soy.', 'Steam or stir-fry the broccoli and carrots.', 'Assemble and top with sesame seeds.'],
    why: 'Sweet and savoury, very easy to meal-prep, and reheats beautifully.' },
  l10: { ing: ['130 g lean beef mince', '50 g dry pasta', '100 g mushrooms', '40 g light crème fraîche', '10 g parmesan', 'Onion, paprika, black pepper'],
    steps: ['Cook the pasta; keep a splash of the water.', 'Brown the beef with the mushrooms and onion.', 'Add the crème fraîche, seasoning and a splash of pasta water.', 'Mix with the pasta and finish with parmesan.'],
    why: 'Like a restaurant creamy beef pasta, with a much better protein balance.' },
  s1: { ing: ['150 g cottage cheese', '1 rice cake', '100 g apple', 'Cinnamon'],
    steps: ['Chop the apple over the cottage cheese and add cinnamon.', 'Eat as a bowl, or keep the rice cake separate for crunch.'] },
  s2: { ing: ['200 g 0% Greek yoghurt', '80 g blueberries', '10 g almonds'],
    steps: ['Top the yoghurt with the berries and almonds.'], tip: 'Frozen berries work well.' },
  s3: { ing: ['20 g whey', 'Water or unsweetened milk', '1 small mandarin or kiwi'],
    steps: ['Shake the whey with water or milk.', 'Have the fruit on the side.'], tip: 'Useful when you have no time.' },
  s4: { ing: ['150 g high-protein Greek yoghurt or skyr', 'Za’atar and lemon', 'Cucumber', '1 small crispbread', 'Mint and pickles'],
    steps: ['Thicken the yoghurt with za’atar and lemon.', 'Serve with cucumber, crispbread, mint and pickles.'] },
  d1: { ing: ['130 g lean steak', '220 g potatoes', 'Green salad', 'Sauce: 80 g Greek yoghurt, cracked pepper, mustard, a splash of lemon', 'Measured olive oil'],
    steps: ['Boil the potatoes, smash them, then roast or air-fry with measured olive oil.', 'Cook the steak to your liking and let it rest.', 'Mix the sauce; serve with the salad.'] },
  d2: { ing: ['150 g chicken', '50 g dry rice', 'Peppers and onion', '40 g avocado', 'Salsa', 'Paprika, cumin, lime'],
    steps: ['Cook the rice.', 'Cook the chicken, peppers and onion in one pan with paprika, cumin and lime.', 'Serve over rice with avocado and salsa.'] },
  d3: { ing: ['130 g 5% beef mince', '45–50 g dry rice', '80 g kidney beans', 'Peppers and sweetcorn', 'Salsa', 'Cumin, smoked paprika, garlic'],
    steps: ['Cook the rice.', 'Brown the mince with cumin, smoked paprika and garlic; add peppers, beans and sweetcorn.', 'Serve over rice with salsa.'] },
  d4: { ing: ['130 g salmon', '45 g dry rice', 'Broccoli or green beans', '100 g Greek yoghurt + dill (sauce)', 'Lemon, garlic'],
    steps: ['Bake the salmon with lemon and garlic.', 'Cook the rice and steam the vegetables.', 'Serve with the yoghurt-dill sauce.'] },
  d5: { ing: ['150 g chicken breast', 'Mushrooms', '40 g light crème fraîche', '200 g potatoes or 45 g dry rice', 'Dijon mustard, garlic, parsley'],
    steps: ['Cook the potatoes or rice.', 'Brown the chicken with garlic and mushrooms.', 'Stir in crème fraîche and mustard; simmer gently until creamy. Finish with parsley.'] },
};
