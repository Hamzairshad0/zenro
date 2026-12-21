// All the words on the site that are not tied to one page layout.
// After editing, run: node build.mjs

export const paints = [['red', '#d0111b', 'Red'], ['white', '#f1f1ef', 'White'], ['black', '#17181b', 'Black'], ['blue', '#1546b8', 'Blue']];

export const models = [
  {
    id: 'sport', tab: 'Sports bike', name: 'Electric sports bikes', one: 'the electric sports bike',
    line: 'Full fairing, low bars and a sharper ride.',
    intro: 'Low bars, a full fairing and a deep front screen. This is the Zenro for riders who want to look forward to the road home.',
    fit: ['You ride for pleasure as well as transport', 'Most of your trips are solo', 'You are comfortable leaning forward over the bars'],
    skip: ['You carry a passenger every day', 'You need to load bags or shopping', 'You want the easiest bike to learn on'],
    details: [
      ['light', 'A nose you can pick out at night', 'The headlight is a pair of narrow strips set into a pointed nose, with a dark screen above it.'],
      ['wheel', 'Discs at both ends', 'A disc with a red caliper sits on each wheel. Electric motors pull hard from a standstill, so strong brakes matter.'],
      ['battery', 'Battery low in the frame', 'The pack fills the space where the engine used to be. Weight carried low and central makes a bike easier to turn.'],
      ['seat', 'A stepped seat', 'The rider sits low behind the tank cover, with a small raised pad behind for the occasional passenger.'],
    ],
    batt: 'The battery sits where the engine was',
    parts: 'Lift the fairing away and there is no engine, exhaust or fuel tank behind it. The shape on top that looks like a tank is a cover.',
  },
  {
    id: 'motorcycle', tab: 'Motorcycle', name: 'Electric motorcycles', one: 'the electric motorcycle',
    line: 'The commuter bike you know, with a battery where the engine was.',
    intro: 'An upright seat, full-size wheels and room for two. If you have ridden a 70 or a 125, you already know how to sit on this one.',
    fit: ['You ride a commuter bike now and want the same position', 'You carry a passenger most days', 'Your route has broken roads or speed breakers'],
    skip: ['You want a flat floor for bags', 'You ride in a shalwar or abaya and prefer to step through', 'You have to carry the bike up stairs'],
    details: [
      ['battery', 'The battery is on show', 'The ribbed pack sits in the open frame, where air can reach it as you ride.'],
      ['wheel', 'Full-size wheels', 'Bigger wheels roll over potholes that would catch a small one, which is why commuter bikes have them.'],
      ['light', 'One round headlight', 'A single round lamp and separate indicators: simple parts, simple to replace.'],
      ['seat', 'A long flat seat', 'Room for a passenger without either of you perching on the edge, and a grab rail at the back.'],
    ],
    batt: 'The battery sits where the engine was',
    parts: 'Take off the seat, the tank cover and the mudguards and you are left with a frame, a battery and two wheels.',
  },
  {
    id: 'scooter', tab: 'Scooter', name: 'Electric scooters', one: 'the electric scooter',
    line: 'Step through, twist and go.',
    intro: 'A flat floor, a step-through frame and nothing to change gear with. It is the easiest Zenro to share within a family.',
    fit: ['Several people at home will ride it', 'You carry bags, books or shopping', 'You are new to two wheels'],
    skip: ['Most of your distance is on fast open roads', 'You ride over deep potholes every day', 'You want a motorcycle riding position'],
    details: [
      ['seat', 'Step on, not over', 'There is no bar to swing a leg across, so it works in any clothes and at any height.'],
      ['light', 'A shield in front of your legs', 'The front panel keeps spray and dust off you, and carries the headlight.'],
      ['wheel', 'Smaller wheels', 'They keep the floor low and the scooter light to steer. Take speed breakers and potholes more slowly than you would on a motorcycle.'],
      ['battery', 'Battery under the seat', 'The pack sits behind your feet and below the seat, which keeps the floor flat.'],
    ],
    batt: 'The battery sits under the seat',
    parts: 'The body panels lift off a simple frame. Everything heavy is behind the floor and below the seat.',
  },
  {
    id: 'kick', tab: 'Kick scooter', name: 'Kick e-scooters', one: 'the kick e-scooter',
    line: 'Stand on it for the last few kilometres.',
    intro: 'A stand-on scooter for short hops: from the Metro stop to the office, across campus, or round a housing society.',
    fit: ['Your trip is a few kilometres', 'You finish a bus, Metro or car journey on it', 'You want to keep it indoors'],
    skip: ['You ride on main roads with fast traffic', 'You carry a passenger', 'Your streets are unpaved'],
    details: [
      ['battery', 'The battery is the deck', 'You stand on it. The flat pack fills the inside of the deck, which keeps the weight at ankle height.'],
      ['wheel', 'Small wheels, careful roads', 'Small wheels like smooth surfaces. Slow right down for joints in the road, gravel and wet tiles.'],
      ['light', 'A light on the bars', 'It helps you to be seen. Wear something bright too, because you are a narrow shape in traffic.'],
      ['seat', 'A wide standing deck', 'Ribbed for grip, and long enough to stand with one foot behind the other.'],
    ],
    batt: 'The battery lies flat inside the deck',
    parts: 'There is very little to it: a deck, a steering column, two wheels and the battery you stand on.',
  },
];

// Compared by type of vehicle, not by Zenro test figures
export const compare = [
  ['Best at', 'Riding for enjoyment', 'Daily commuting', 'City errands', 'The last few kilometres'],
  ['You sit', 'Leaning forward', 'Upright', 'Upright, feet on a flat floor', 'You stand'],
  ['Getting on', 'Leg over the seat', 'Leg over the seat', 'Step through', 'Step on'],
  ['Passenger', 'Now and then', 'Every day', 'Short trips', 'No'],
  ['Bags', 'Very little', 'Tied behind the seat', 'On the floor and under your feet', 'A backpack'],
  ['Rough roads', 'Fair', 'Good', 'Take it slowly', 'Avoid'],
  ['Learning to ride it', 'Harder', 'Moderate', 'Easy', 'Easy, but needs balance'],
  ['Gears and clutch', 'None', 'None', 'None', 'None'],
];

export const versus = [
  ['Fuel', 'Petrol from a pump', 'Electricity from a socket at home'],
  ['Filling up', 'A few minutes', 'Hours, usually overnight'],
  ['Engine oil', 'Changed regularly', 'None'],
  ['Chain and sprockets', 'Cleaned, tightened, replaced', 'None with a hub motor'],
  ['Clutch and gears', 'Yes', 'None'],
  ['Brakes, tyres, bearings', 'Need care', 'Need the same care'],
  ['Biggest repair', 'Engine rebuild', 'Battery replacement'],
  ['Noise', 'Engine and exhaust', 'Tyres and wind'],
  ['Long trips', 'Refuel anywhere', 'Plan around charging'],
];

const pave = '<a href="https://pave.gov.pk" rel="noopener">pave.gov.pk</a>';
const excise = '<a href="https://excise.punjab.gov.pk/motorvehicle_tax" rel="noopener">excise.punjab.gov.pk</a>';

export const guides = [
  {
    id: 'battery', bike: 'motorcycle', shot: 'battery', title: 'Graphene or lithium: which battery?', short: 'The battery is the most expensive part. What the names on the label mean.', mins: 3,
    body: `
<p class="big">In Pakistan, electric bikes are mostly sold with one of two batteries. "Graphene" is usually an improved lead-acid battery. "Lithium" is usually LFP, short for lithium iron phosphate. They cost different amounts and last very different lengths of time.</p>
<h2>Side by side</h2>
<div class="scroll"><table><thead><tr><th></th><th>Graphene (lead-acid)</th><th>Lithium (LFP)</th></tr></thead><tbody>
<tr><th>Full charges it lasts</th><td>Sellers quote about 300 to 1,000</td><td>Sellers quote about 2,000 to 4,000</td></tr>
<tr><th>Weight</th><td>Heavy</td><td>Much lighter for the same energy</td></tr>
<tr><th>Price to buy</th><td>Lower</td><td>Higher</td></tr>
<tr><th>Left empty for weeks</th><td>Damages it</td><td>Also bad for it</td></tr>
<tr><th>Suits</th><td>Short daily trips, tighter budget</td><td>Longer daily trips, keeping the bike for years</td></tr>
</tbody></table></div>
<p class="note">Cycle figures come from Pakistani sellers and vary a lot between them. Treat them as a rough guide and ask for the figure in writing.</p>
<h2>What a charge cycle means</h2>
<p>One cycle is one full battery's worth of charging. Two half charges count as one cycle. If a bike does 60 km on a charge and you ride 30 km a day, you use about half a cycle a day, or roughly 180 a year.</p>
<p>At that rate a 500-cycle battery lasts under three years, and a 2,000-cycle battery would run past ten on cycles alone. Batteries also age with time and heat, so expect less than the sum suggests.</p>
<h2>Compare the cost per year, not the price</h2>
<p>Divide the price of a replacement battery by the years you expect from it. A cheaper battery you replace three times can cost more than one you replace once.</p>
<h2>Ask the seller</h2>
<ul><li>Is it lead-acid, LFP or another lithium type? "Graphene" alone does not answer this.</li><li>What is the capacity in kWh, or in volts and amp-hours?</li><li>How long is the warranty, and what drop in capacity counts as a fault?</li><li>What does a replacement cost today, and is it in stock?</li></ul>`,
  },
  {
    id: 'range', bike: 'sport', shot: 'wheel', title: 'How far will it really go?', short: 'Work out range from the battery label, then allow for heat, speed and a passenger.', mins: 3, tool: 'range',
    body: `
<p class="big">Range on a poster is usually measured with one light rider at a steady low speed. Your own figure will be lower. You can estimate it from two numbers printed on the battery.</p>
<h2>Find the size of the battery</h2>
<p>Multiply volts by amp-hours, then divide by 1,000. A 72 volt, 30 amp-hour battery holds 2.16 kWh, which is just over two units of electricity.</p>
{{tool}}
<h2>What brings the figure down</h2>
<ul><li><b>Speed.</b> Air resistance climbs quickly. Riding flat out uses far more than 40 km/h.</li><li><b>Weight.</b> A passenger or a full load takes more energy at every start.</li><li><b>Stop-start traffic.</b> Each pull away from a signal costs energy.</li><li><b>Tyres.</b> Soft tyres are the easiest loss to fix. Check them weekly.</li><li><b>Age.</b> A battery at 80% of its original capacity gives about 80% of its original range.</li></ul>
<h2>How much range do you need?</h2>
<p>Add up your longest normal day, not your average one. Then add about a third for detours, heat and the battery getting older. If you ride 40 km on a busy day, look for at least 55 km of real range.</p>`,
  },
  {
    id: 'charging', bike: 'scooter', shot: 'battery', title: 'Charging at home and load-shedding', short: 'What it costs, how long it takes, and how to charge when the supply comes and goes.', mins: 3,
    body: `
<p class="big">An electric bike charges from an ordinary home socket. It only needs power while it is charging, so an outage while you are riding makes no difference.</p>
<h2>How long it takes</h2>
<p>Divide the battery size by the power of the charger, then add a little for losses. A 2 kWh battery on a 400 watt charger takes roughly five and a half hours. Overnight is the simplest habit.</p>
<h2>Charging around load-shedding</h2>
<ul><li>A charger picks up where it stopped when the supply returns. Interruptions do not harm a lithium battery. A lead-acid one prefers a full charge, so let it finish when you can.</li><li>Add up the hours of supply you get overnight and compare that with the charging time.</li><li>If you ride less than a full battery each day, you only need to replace what you used.</li><li>Solar at home works well if the bike is parked there in daylight.</li></ul>
<h2>What it costs</h2>
<p>In December 2026, a home without protected status that uses 201 to 300 units a month pays a base rate of Rs 33.10 a unit. With the extra charges and 18% GST that comes to around Rs 48. Filling a 2 kWh battery then costs about Rs 100, or a little more with charging losses.</p>
<p>Watch your slab. The rate is set by the total for the month, so extra units for a bike can move the whole bill up to the next one.</p>
<p class="note">Rates from <a href="https://www.powerpost.pk/tariffs" rel="noopener">PowerPost's tariff table</a>, updated 8 December 2026. Check your own bill, because your slab and charges may differ.</p>
<h2>Charge safely</h2>
<ul><li>Use the charger that came with the bike.</li><li>Plug into a wall socket that fits firmly. Avoid thin extension leads.</li><li>Charge where air can move, away from curtains, bedding and the way out of the house.</li><li>Let a hot battery cool before plugging it in.</li><li>Stop using a battery that is swollen, leaking or smells odd.</li></ul>`,
  },
  {
    id: 'subsidy', bike: 'scooter', shot: 'light', title: 'The PAVE subsidy explained', short: 'What the federal scheme offers, who can apply and what to check first.', mins: 2,
    body: `
<p class="big">PAVE is the federal government's scheme to support buyers of electric two and three-wheelers. It covers only models approved by the Engineering Development Board. No Zenro model has been confirmed as approved.</p>
<h2>What the official site says</h2>
<div class="scroll"><table><tbody>
<tr><th>Through a bank</th><td>Rs 50,000 towards an e-bike, with the rest repaid over up to 2 years at 0% markup</td></tr>
<tr><th>Paying yourself</th><td>Rs 80,000 for an e-bike, paid after delivery and verification</td></tr>
<tr><th>Age</th><td>18 to 65 for e-bikes</td></tr>
<tr><th>Women</th><td>25% of the e-bike quota is reserved</td></tr>
<tr><th>Which bikes</th><td>Only the approved models listed on the portal</td></tr>
<tr><th>Helpline</th><td>1048</td></tr>
</tbody></table></div>
<h2>Is it open now?</h2>
<p>We could not confirm that new applications are open. Two independent guides checked in October and December 2026 reported that registration was closed while the next phase was awaited. Look at ${pave} or call 1048 before you plan a purchase around it.</p>
<h2>Before you pay anyone</h2>
<ul><li>Apply only on the official portal. Several websites use similar names.</li><li>Check that the exact model is on the approved list. Similar models from the same company may not be.</li><li>Keep the invoice and registration papers. The self-finance route asks for them.</li></ul>
<p class="note">Read from ${pave} on 21 December 2026. Terms can change.</p>`,
  },
  {
    id: 'registration', bike: 'motorcycle', shot: 'light', title: 'Registration, number plates and licence', short: 'What the Punjab Excise pages say about electric vehicles, and what to confirm.', mins: 2,
    body: `
<p class="big">Plan to register an electric motorcycle or scooter and to ride it on a motorcycle licence, as you would a petrol one. Being electric mainly changes what you pay.</p>
<h2>Fees in Punjab</h2>
<p>The Punjab Excise site lists two concessions for newly registered electric vehicles: 95% off the registration fee and 99% off motor vehicle tax. It does not say how the motorcycle fee bands, which are based on engine size, apply to a bike with no engine. Ask your excise office for the exact amount.</p>
<h2>Number plates</h2>
<p>PakWheels reported in September 2026 that Punjab no longer charges a government plate fee, and that owners can have a plate made privately if it follows the official format. The Excise site still mentions a plate fee, so confirm this when you register.</p>
<h2>Licence</h2>
<p>The federal PAVE scheme says you do not need a licence to apply, but you do need one to ride. If you are new to riding, get a learner's permit first and practise somewhere quiet.</p>
<h2>Kick e-scooters</h2>
<p>We did not find a clear official rule for stand-on scooters. Ask your traffic police before riding one on a public road, and check the rules of your campus or housing society.</p>
<h2>Take with you</h2>
<ul><li>Your CNIC and a copy</li><li>The sales invoice and sales certificate from the dealer</li><li>The chassis and motor numbers, checked against the bike itself</li></ul>
<p class="note">Fees read from ${excise} on 21 December 2026. Other provinces set their own.</p>`,
  },
  {
    id: 'care', bike: 'sport', shot: 'seat', title: 'Looking after it in heat and rain', short: 'No oil changes, but not no maintenance. A short list for each week, month and monsoon.', mins: 2,
    body: `
<p class="big">With no engine there is no oil, filter or spark plug to change. What is left is brakes, tyres, bolts and the battery, and those are worth five minutes a week.</p>
<h2>Every week</h2>
<ul><li>Check tyre pressure when the tyres are cold.</li><li>Squeeze both brakes and listen for grinding.</li><li>Check the lights, indicators and horn.</li></ul>
<h2>Every month</h2>
<ul><li>Look at the brake pads and the tyre tread.</li><li>Check that wheel, handlebar and stand bolts are tight.</li><li>Look over the charging port and cable for dust, corrosion or heat marks.</li></ul>
<h2>In summer</h2>
<ul><li>Park in shade. Heat ages a battery faster than riding does.</li><li>Do not charge straight after a hot ride. Give it half an hour.</li><li>If you are leaving the bike for weeks, leave the battery about half full and top it up monthly.</li></ul>
<h2>In the monsoon</h2>
<ul><li>Rain is fine on most electric bikes. Standing water is the risk, because the motor is in the wheel and close to the road.</li><li>Do not ride through water that reaches the wheel hub.</li><li>Dry the charging port before you plug in.</li><li>Wash with a bucket and cloth. Pressure washers push water past seals.</li></ul>`,
  },
];

export const faqs = [
  ['Buying a Zenro', [
    ['When can I buy a Zenro?', 'No launch date has been announced. Register your interest with your city and the type of vehicle you want.'],
    ['How much will it cost?', 'Prices have not been set. They will be listed on this site with the specifications for each model.'],
    ['Are the bikes on this site the final designs?', 'No. They are concept illustrations. Production models may look different.'],
    ['Can I book one now?', 'No. We are not taking bookings or deposits. If anyone asks you for money in our name, do not pay.'],
    ['Will there be instalments?', 'Nothing has been announced. If a payment plan is offered, the terms will be published here.'],
  ]],
  ['Charging and range', [
    ['Can I charge it at home?', 'Yes. Electric two-wheelers charge from an ordinary home socket. See <a href="guide-charging.html">charging at home</a>.'],
    ['What about load-shedding?', 'The bike only needs power while it is charging. If you ride less than a full battery a day, you only have to replace what you used.'],
    ['What happens if it runs out on the road?', 'It stops, and you will need to charge it or move it by hand or by truck. Bikes show the charge left, so plan to be home with some in hand.'],
    ['How far does an electric bike go?', 'It depends on the battery, speed, load and heat. You can work it out with our <a href="guide-range.html">range calculator</a>.'],
  ]],
  ['Riding and owning', [
    ['Do I need a licence?', 'Plan on a motorcycle licence for an electric motorcycle or scooter. See <a href="guide-registration.html">registration and licence</a>.'],
    ['Can I ride in the rain?', 'Most electric bikes are built for rain, but not for deep water. Do not ride through water that reaches the wheel hub.'],
    ['What servicing does it need?', 'Brakes, tyres, bearings and bolts, as on any bike. There is no engine oil, filter or spark plug.'],
    ['How long does the battery last?', 'Usually from a few hundred to a few thousand full charges, depending on the type. See <a href="guide-battery.html">graphene or lithium</a>.'],
    ['Is there a government subsidy?', `The federal PAVE scheme supports buyers of approved models. No Zenro model has been confirmed as approved. See <a href="guide-subsidy.html">the PAVE guide</a>.`],
  ]],
];

// Bike finder: each answer adds points to [sport, motorcycle, scooter, kick]
export const finder = [
  ['How far do you ride on a normal day?', [['Under 5 km', [0, 0, 2, 4]], ['5 to 20 km', [1, 2, 4, 0]], ['20 to 50 km', [2, 4, 2, -4]], ['More than 50 km', [2, 5, 0, -6]]]],
  ['Who or what comes with you?', [['Just me', [3, 1, 1, 2]], ['A passenger, most days', [-3, 4, 1, -6]], ['Bags or shopping', [-3, 1, 4, -2]]]],
  ['What are your roads like?', [['Smooth and mostly slow', [1, 0, 2, 3]], ['City traffic', [1, 2, 3, -2]], ['Broken or unpaved', [-1, 4, 0, -5]], ['Long, open roads', [4, 3, -1, -6]]]],
  ['What matters most to you?', [['How it looks and rides', [5, 1, 0, 0]], ['Comfort', [-1, 4, 3, -1]], ['Easy for anyone to ride', [-3, 0, 5, 1]], ['Small enough to keep indoors', [-3, -2, 0, 5]]]],
];
