// Builds the HTML pages into public/.  Run: node build.mjs
import { writeFileSync } from 'node:fs';
import { vehicle, wordmark, emblem, logo } from './art.mjs';

const out = (file, text) => writeFileSync(new URL(`./public/${file}`, import.meta.url), text);

// id, name, one-liner (home), description (range page), tab label
const range = [
  ['sport', 'Electric sports bikes', 'Full fairing, low bars and a sharper ride.',
    'For riders who want more than a commute. Low bars, a full fairing and a deep front screen put it at the sharp end of the Zenro range.', 'Sports bike'],
  ['motorcycle', 'Electric motorcycles', 'The commuter bike you know, with a battery where the engine was.',
    'The riding position and full-size wheels of the commuter bikes Pakistan already knows. It suits longer daily distances, carrying a passenger and rougher roads.', 'Motorcycle'],
  ['scooter', 'Electric scooters', 'Step through, twist and go.',
    'A step-through frame, a flat floor for bags and no gears or clutch. This is the practical choice for city traffic, and the easiest one to share within a family.', 'Scooter'],
  ['kick', 'Kick e-scooters', 'Stand on it for the last few kilometres.',
    'Stand-on scooters for short hops: from the station to the office, around campus or inside a housing society. Local rules on where you can ride them differ, so check before using one on a main road.', 'Kick scooter'],
];
const paints = [['#d0111b', 'Red'], ['#f1f1ef', 'White'], ['#17181b', 'Black'], ['#1546b8', 'Blue'], ['#7b8087', 'Grey']];
const pages = [['range', 'Range'], ['about', 'About'], ['dealers', 'Dealers'], ['contact', 'Register interest']];

const nav = cur => pages.map(([f, t]) =>
  `<a href="${f}.html"${f === cur ? ' aria-current="page"' : ''}${f === 'contact' ? ' class="btn"' : ''}>${t}</a>`).join('');

const page = (file, title, desc, body) => out(`${file}.html`, `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta name="theme-color" content="#d0111b">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap">
<link rel="stylesheet" href="style.css">
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"}}</script>
</head>
<body class="p-${file}">
<a class="skip" href="#main">Skip to content</a>
<header><div class="wrap"><a class="home" href="index.html" aria-label="Zenro home">${logo}</a><button class="menu" aria-expanded="false" aria-controls="nav">Menu</button><nav id="nav">${nav(file)}</nav></div></header>
<main id="main">${body}</main>
<footer><div class="wrap"><div class="ft">${emblem}<ul>${pages.map(([f, t]) => `<li><a href="${f}.html">${t}</a></li>`).join('')}</ul></div>
${wordmark}
<p>Zenro Automobiles, Lahore, Pakistan. The 3D vehicles on this site are illustrations, not final designs.</p></div></footer>
<script src="config.js"></script>
<script src="site.js"></script>
<script type="module" src="stage.js"></script>
</body>
</html>
`);

const spin = (id, label, paint = '#d0111b', az = .5) => `<div class="spin"><canvas data-spin="${id}" data-paint="${paint}" data-az="${az}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}></canvas>${vehicle(id, '')}</div>`;
const banner = (h, p, id, az = .7) => `<section class="red ban"><div class="wrap"><div><h1>${h}</h1><p>${p}</p></div>${spin(id, 'White Zenro concept, drag to rotate', '#f4f4f2', az)}</div></section>`;
const field = (id, label, attrs) => `<div><label for="${id}">${label}</label><input id="${id}" name="${id}" ${attrs}></div>`;
const num = (id, label, value, extra = 'min="0"') => field(id, label, `type="number" ${extra} value="${value}" inputmode="decimal"`);
const NAME = field('name', 'Name', 'required autocomplete="name"');
const PHONE = field('phone', 'Mobile number', 'required type="tel" autocomplete="tel" placeholder="0300 1234567"');
const CITY = field('city', 'City', 'required autocomplete="address-level2"');
const message = label => `<div><label for="message">${label} <small>(optional)</small></label><textarea id="message" name="message" rows="3"></textarea></div>`;
const send = '<button class="btn">Send on WhatsApp</button><p class="say" role="status"></p>';

const enquiry = cls => `<form class="enq ${cls}" data-enquiry="Zenro website enquiry">
<div class="pair">${NAME}${PHONE}</div>
<div class="pair">${CITY}<div><label for="interest">Interested in</label><select id="interest" name="interest">${range.map(r => `<option data-k="${r[0]}">${r[1]}</option>`).join('')}<option>Not sure yet</option></select></div></div>
${message('Question')}${send}</form>`;

page('index', 'Zenro | Electric bikes and scooters, Pakistan', 'Zenro Automobiles is a Lahore company preparing a range of electric sports bikes, motorcycles and scooters for Pakistan. Explore them in 3D.', `
<section class="stage" id="stage"><div class="pin">
<div class="giant" aria-hidden="true">${wordmark}</div>
<canvas aria-label="3D Zenro bike. Drag, or use the left and right arrow keys, to turn it." role="img"></canvas>
<div class="fallback">${vehicle('sport', 'Drawing of a red electric sports bike')}</div>
<div class="cap hero on"><div class="lead"><h1>Electric bikes, from&nbsp;Lahore</h1><p>Pick one, paint it, turn the lights off. Then scroll to see inside.</p>
<div class="acts"><a class="btn" data-ask href="contact.html?type=sport">Register interest</a><button class="link" data-go="4">Take it for a ride</button></div></div>
<div class="kit"><div class="tabs" role="group" aria-label="Choose a vehicle">${range.map((r, i) => `<button data-m="${r[0]}" aria-pressed="${!i}">${r[4]}</button>`).join('')}</div>
<div class="opts"><div class="sw" role="group" aria-label="Paint colour">${paints.map(([c, n], i) => `<button data-paint="${c}" style="--c:${c}" aria-label="${n}" title="${n}" aria-pressed="${!i}"></button>`).join('')}</div><button class="link" data-light aria-pressed="false">Studio lights off</button></div>
<p class="hint">Drag the bike to turn it. Colours are for illustration.</p></div></div>
<div class="cap side"><h2 data-batt>The battery sits where the engine was</h2><p>Under the bodywork there is no fuel tank to fill and no engine oil to change. Most of what you see is battery.</p></div>
<div class="cap side right"><h2>The motor is in the wheel</h2><p>A hub motor turns the back wheel directly. There is no chain to oil, no clutch to work and no gearbox.</p></div>
<div class="cap side"><h2>See it after dark</h2><p>Drag to walk around it with the headlight on.</p></div>
<div class="cap ride"><div><h2>Hold to ride</h2><p>Press and hold the throttle. Let go to roll to a stop.</p></div>
<button class="gas" aria-label="Throttle, press and hold"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" pathLength="1"/><circle class="v" cx="50" cy="50" r="46" pathLength="1"/></svg><span>Throttle</span></button>
<div class="odo"><b id="odo">0 m</b><button class="link" data-sound aria-pressed="false">Sound off</button></div></div>
<div class="dots" role="group" aria-label="Showroom sections">${['Showroom', 'Battery', 'Motor', 'Night', 'Ride'].map((t, i) => `<button data-go="${i}"${i ? '' : ' aria-current="true"'}><span>${t}</span></button>`).join('')}</div>
</div></section>

<section class="sec red"><div class="wrap"><h2 class="rv">Which one is yours?</h2>
<div class="line">${range.map((r, i) => `<a class="rv" style="--i:${i}" href="range.html#${r[0]}">${spin(r[0], '', '#f4f4f2')}<h3>${r[1].replace('e-scooters', '<nobr>e-scooters</nobr>')}</h3><span>${r[2]}</span></a>`).join('')}</div></div></section>

<section class="sec cost"><div class="wrap"><form id="calc" class="rv"><h2>What would you spend on charging?</h2><p>Compare a month of petrol with a month of electricity, using your own numbers.</p>
<label for="km">Distance each day <output id="kmout" for="km">40 km</output></label><input id="km" name="km" type="range" min="5" max="120" step="5" value="40">
<div class="pair" style="margin-top:14px">
${num('petrol', 'Petrol, Rs per litre', 270)}${num('kml', 'Your bike, km per litre', 45, 'min="1"')}
${num('unit', 'Electricity, Rs per unit', 50)}${num('kwh', 'Electric, units per 100 km', 3, 'min="0" step="0.1"')}
</div></form>
<div class="res rv" aria-live="polite"><div class="bar"><p><span>Petrol</span><b id="pcost"></b></p><i id="pbar"></i></div>
<div class="bar"><p><span>Electric</span><b id="ecost"></b></p><i class="e" id="ebar"></i></div>
<p id="save"></p><p class="note">Based on 26 riding days. The starting figures are examples, not Zenro test results or today's prices. Fuel and charging only: battery wear, servicing and purchase price are not included.</p></div></div></section>

<section class="sec black deal"><div class="wrap two"><div class="rv"><h2>Setting up assembly in Pakistan</h2><p>Zenro Automobiles is based in Lahore and is in the early stages of establishing its operations and assembly here. We are also looking for dealers who can sell and service electric two-wheelers in their own city.</p><a class="btn" href="dealers.html">Become a dealer</a></div>
${spin('motorcycle', 'Red Zenro motorcycle concept, drag to rotate', '#d0111b', -.6)}</div></section>

<section class="sec"><div class="wrap two"><h2 class="rv">Before you buy electric</h2><div class="rv">
<details name="q" open><summary>When can I buy a Zenro?</summary><p>No launch date has been announced. Register your interest and tell us your city and the type of vehicle you want.</p></details>
<details name="q"><summary>How much will it cost?</summary><p>Prices have not been set. We will list them on this site with the specifications for each model.</p></details>
<details name="q"><summary>What about load-shedding?</summary><p>An electric two-wheeler only needs power while it is charging, so you can charge in the hours your supply is on. Compare the charging time with your local schedule before choosing a model.</p></details>
<details name="q"><summary>Is there a government subsidy?</summary><p>The federal PAVE scheme supports buyers of eligible electric two-wheelers. Zenro models have not been confirmed as eligible. Current terms are at <a href="https://pave.gov.pk" rel="noopener">pave.gov.pk</a>.</p></details>
</div></div></section>

<section class="sec red"><div class="wrap two"><div class="t rv"><h2>Tell us what you want to ride</h2><p>Fill in your details and the form opens WhatsApp with your message ready to go.</p></div>${enquiry('rv')}</div></section>`);

page('range', 'Range | Zenro', 'Electric sports bikes, motorcycles, scooters and kick e-scooters planned by Zenro.', `
${banner('The Zenro range', 'Four types of electric two-wheeler. Drag any of them to turn it. Specifications and prices will be added as models are confirmed.', 'sport')}
${range.map((r, i) => `<section class="model" id="${r[0]}"><div class="wrap">${spin(r[0], `${r[1]} concept, drag to rotate`, '#d0111b', i % 2 ? -.6 : .5)}<div class="rv"><h2>${r[1].replace("e-scooters", "<nobr>e-scooters</nobr>")}</h2><p>${r[3]}</p><div class="acts"><a class="btn" href="contact.html?type=${r[0]}">Ask about this type</a><a class="link" href="index.html?m=${r[0]}">Open in the showroom</a></div></div></div></section>`).join('')}
<section class="sec black"><div class="wrap"><h2 class="rv">What to check on any electric bike</h2><ul class="specs">
${[['Battery capacity, in kWh', 'A good first guide to how far it can go.'], ['Range, and how it was tested', 'Load, speed and heat all bring the figure down.'], ['Charging time from a home socket', 'Zero to full, using the charger in the box.'], ['Battery warranty', 'Years, kilometres and what counts as a fault.'], ['Top speed and load limit', 'With a passenger, not just a single rider.'], ['Parts and service near you', 'Ask where the closest workshop is.']].map(([a, b]) => `<li class="rv"><b>${a}</b>${b}</li>`).join('')}</ul></div></section>`);

page('about', 'About | Zenro', 'Zenro Automobiles is a Lahore-based company entering the electric two-wheeler market in Pakistan.', `
${banner('A Lahore company going electric', 'Zenro Automobiles is entering the electric two-wheeler market with sports bikes, motorcycles and scooters.', 'scooter')}
<section class="sec"><div class="wrap two"><h2 class="rv">Where we are now</h2><div class="t rv"><p>We are in the early stages of establishing our operations and assembly process in Pakistan. Launch dates and prices have not been announced.</p><p>The range is planned to cover different kinds of rider, from someone who needs a simple scooter for the city to someone who wants a sports bike.</p><p>When a model is ready, its specifications and price will be published on this site.</p><a class="btn" href="range.html">See the range</a></div></div></section>`);

page('dealers', 'Dealers | Zenro', 'Apply to sell and service Zenro electric scooters and bikes in your city.', `
${banner('Sell Zenro in your city', 'We want to hear from showrooms and workshops that can look after customers after the sale as well as before it.', 'motorcycle')}
<section class="sec"><div class="wrap two"><div class="t rv"><h2>What to tell us</h2><p>Your city, the business you run now, and whether you have a showroom, a workshop or both.</p><p>Dealer terms have not been published yet. Applying does not commit you to anything.</p></div>
<form class="enq plain rv" data-enquiry="Zenro dealer application"><div class="pair">${NAME}${PHONE}</div>
<div class="pair">${field('business', 'Business name', 'required autocomplete="organization"')}${CITY}</div>
<div><label for="premises">Premises</label><select id="premises" name="premises"><option>Showroom and workshop</option><option>Showroom only</option><option>Workshop only</option><option>Planning to open</option></select></div>
${message('About your business')}${send}</form></div></section>`);

page('contact', 'Register interest | Zenro', 'Register your interest in a Zenro electric scooter or bike.', `
${banner('Register your interest', 'Tell us what you want to ride and where you are. The form opens WhatsApp with your message ready to send.', 'kick', .4)}
<section class="sec"><div class="wrap two"><div class="rv"><h2>Contact</h2><dl class="facts" data-contact><div><dt>Based in</dt><dd>Lahore, Pakistan</dd></div></dl></div>${enquiry('plain rv')}</div></section>`);

out('favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#d0111b" d="M0 0h64v64H0z"/><path fill="#fff" transform="translate(-34 6) scale(.66)" d="M74 6H140L135 25L95 53H129L123 73H59L64 54L104 26H69Z"/></svg>');
console.log('Built 5 pages');
