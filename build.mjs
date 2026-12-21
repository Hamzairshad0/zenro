// Builds the HTML pages into public/.  Run: node build.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { wordmark, emblem, logo } from './art.mjs';
import { models, paints, compare, versus, guides, faqs, finder } from './content.mjs';

const built = [], points = JSON.parse(readFileSync(new URL('./studio/points.json', import.meta.url)));
const out = (file, text) => writeFileSync(new URL(`./public/${file}`, import.meta.url), text);
const nb = s => s.replace(/e-scooters?/, '<nobr>$&</nobr>');

const top = [['range', 'Models'], ['compare', 'Compare'], ['guides', 'Guides'], ['about', 'About'], ['dealers', 'Dealers'], ['contact', 'Register interest']];
const nav = cur => top.map(([f, t]) => `<a href="${f}.html"${f === cur ? ' aria-current="page"' : ''}${f === 'contact' ? ' class="btn"' : ''}>${t}</a>`).join('');
const col = (h, list) => `<div><h2>${h}</h2><ul>${list.map(([f, t]) => `<li><a href="${f}.html">${t}</a></li>`).join('')}</ul></div>`;

const page = (file, title, desc, body, { cur = file, cls = '' } = {}) => {
  built.push(file);
  out(`${file}.html`, `<!DOCTYPE html>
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
<link rel="preconnect" href="https://images.unsplash.com">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap">
<link rel="stylesheet" href="style.css">
</head>
<body class="p-${file} ${cls}">
<a class="skip" href="#main">Skip to content</a>
<header><div class="wrap"><a class="home" href="index.html" aria-label="Zenro home">${logo}</a><button class="menu" aria-expanded="false" aria-controls="nav">Menu</button><nav id="nav">${nav(cur)}</nav></div></header>
<main id="main">${body}</main>
<footer><div class="wrap"><div class="ft">${emblem}
${col('Models', models.map(m => [m.id, m.name]))}
${col('Guides', guides.map(g => ['guide-' + g.id, g.title]))}
${col('Zenro', [['about', 'About'], ['dealers', 'Become a dealer'], ['faq', 'Questions'], ['contact', 'Register interest']])}</div>
${wordmark}
<p>Zenro Automobiles, Lahore, Pakistan. Zenro vehicles are shown as concept illustrations, not final designs. Road photographs are from Unsplash and show other makes of bike.</p></div></footer>
<script src="config.js"></script>
<script src="site.js"></script>
<script type="module" src="viewer.js"></script>
</body>
</html>
`);
};

const pic = (src, alt, w = 900, h = 600, eager) => `<img src="img/${src}.webp" alt="${alt}" width="${w}" height="${h}" draggable="false"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
const spin = (id, alt, { paint = 'red', frame = 0, drag = true, eager } = {}) => `<div class="spin" data-id="${id}" data-paint="${paint}" data-frame="${frame}"${drag ? ` data-drag role="group" aria-label="${alt}. Drag, or use the left and right arrow keys, to turn it."` : ''}>${pic(`${id}/${paint}-${frame}`, drag ? '' : alt, 900, 600, eager)}</div>`;
// Photographs, served by Unsplash (free licence). To use your own, put the file in public/photos and return its path here.
const PH = {
  sunset: '1758714144057-aae0194dfde5', fort: '1767126427076-b69111c731d6', mosque: '1631448603127-352bcaaa4323', lane: '1641923175592-f10228d6f6b8', arches: '1530549784468-814ad9b838b7',
  night: '1790427982317-444583f84cfd', blur: '1771575519871-685aace1e53a', city: '1780866701429-e542473644a8', junction: '1629445526736-9efffab9ae64', stars: '1552306062-29a5560e1c31',
  pass: '1770899235413-3c75535b018a', evening: '1665660763401-9a32333def5c', bazaar: '1629444783980-7ce325f7e2d3', scooter: '1762967305119-66a735f1d3a8', kick: '1675332647352-73e2371eaca1',
  mechanic: '1517524206127-48bbd363f3d7', hands: '1636761358760-101cabeeb699', pump: '1626853710438-360061f283af',
};
const photo = (k, alt = '', { sizes = '100vw', eager, ratio } = {}) => { const u = w => `https://images.unsplash.com/photo-${PH[k]}?auto=format&amp;fit=crop&amp;q=68&amp;w=${w}${ratio ? `&amp;ar=${ratio}` : ''}`; return `<img src="${u(1200)}" srcset="${[640, 1000, 1600, 2200].map(w => u(w) + ' ' + w + 'w').join(', ')}" sizes="${sizes}" alt="${alt}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`; };
const banner = (h, p, k) => `<section class="ban">${photo(k, '', { eager: true })}<div class="wrap"><h1>${h}</h1><p>${p}</p></div></section>`;
const swatches = `<div class="sw" role="group" aria-label="Paint colour">${paints.map(([k, c, n], i) => `<button data-paint-to="${k}" style="--c:${c}" aria-label="${n}" title="${n}" aria-pressed="${!i}"></button>`).join('')}</div>`;
const field = (id, label, attrs) => `<div><label for="${id}">${label}</label><input id="${id}" name="${id}" ${attrs}></div>`;
const num = (id, label, value, extra = 'min="0"') => field(id, label, `type="number" ${extra} value="${value}" inputmode="decimal"`);
const NAME = field('name', 'Name', 'required autocomplete="name"');
const PHONE = field('phone', 'Mobile number', 'required type="tel" autocomplete="tel" placeholder="0300 1234567"');
const CITY = field('city', 'City', 'required autocomplete="address-level2"');
const message = label => `<div><label for="message">${label} <small>(optional)</small></label><textarea id="message" name="message" rows="3"></textarea></div>`;
const send = '<button class="btn">Send on WhatsApp</button><p class="say" role="status"></p>';
const enquiry = (cls, want) => `<form class="enq ${cls}" data-enquiry="Zenro website enquiry">
<div class="pair">${NAME}${PHONE}</div>
<div class="pair">${CITY}<div><label for="interest">Interested in</label><select id="interest" name="interest">${models.map(m => `<option data-k="${m.id}"${m.id === want ? ' selected' : ''}>${m.name}</option>`).join('')}<option>Not sure yet</option></select></div></div>
${message('Question')}${send}</form>`;
const register = want => `<section class="sec join">${photo('stars', '')}<div class="wrap two"><div class="t rv"><h2>Tell us what you want to ride</h2><p>Fill in your details and the form opens WhatsApp with your message ready to go.</p></div>${enquiry('rv', want)}</div></section>`;
const qa = (list, open) => list.map(([q, a], i) => `<details name="q"${open && !i ? ' open' : ''}><summary>${q}</summary><p>${a}</p></details>`).join('');
const apart = m => `<section class="apart" data-id="${m.id}"><div class="hold"><div class="wrap"><div class="words"><h2>${m.batt}</h2><p>${m.parts}</p>
<ol><li><b>Battery</b>Holds the energy. The largest and most expensive single part.</li><li><b>Hub motor</b>Turns the back wheel directly, so there is no chain, clutch or gearbox.</li><li><b>Front brake</b>Works like the brake on any bike, and needs the same care.</li></ol></div>
<div class="bits">${pic(m.id + '/x0', `${m.name} taken apart to show the battery and motor`, 1000, 720)}${points[m.id].map(([x, y], i) => `<span class="pin-no" style="left:${x}%;top:${y}%" aria-hidden="true">${i + 1}</span>`).join('')}</div></div></div></section>`;
const guideCard = g => `<a class="gc rv" href="guide-${g.id}.html">${pic(`${g.bike}/d-${g.shot}`, '', 900, 660)}<h3>${g.title}</h3><p>${g.short}</p></a>`;
const table = (head, rows) => `<div class="scroll" tabindex="0" role="region" aria-label="Comparison table"><table><thead><tr><th></th>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([h, ...c]) => `<tr><th scope="row">${h}</th>${c.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

const calculator = `<section class="sec cost"><div class="wrap"><form id="calc" class="rv"><h2>What would you spend on charging?</h2><p>Compare petrol with electricity, using your own numbers.</p>
<label for="km">Distance each day <output id="kmout" for="km">40 km</output></label><input id="km" name="km" type="range" min="5" max="120" step="5" value="40">
<div class="pair" style="margin-top:14px">
${num('petrol', 'Petrol, Rs per litre', 301)}${num('kml', 'Your bike, km per litre', 45, 'min="1"')}
${num('unit', 'Electricity, Rs per unit', 48)}${num('kwh', 'Electric, units per 100 km', 3, 'min="0" step="0.1"')}
</div></form>
<div class="res rv" aria-live="polite"><div class="bar"><p><span>Petrol, each month</span><b id="pcost"></b></p><i id="pbar"></i></div>
<div class="bar"><p><span>Electric, each month</span><b id="ecost"></b></p><i class="e" id="ebar"></i></div>
<p id="save"></p><p class="note">Based on 26 riding days. Petrol is the price on 21 December 2026. Electricity is about what a home using 201 to 300 units pays with taxes. The two efficiency figures are examples, not Zenro test results. Battery wear, servicing and purchase price are not included.</p></div></div></section>`;

const rangeTool = `<form id="reach" class="tool"><h2>Range calculator</h2><div class="trio">${num('volts', 'Battery volts', 72, 'min="12"')}${num('amps', 'Amp-hours', 30, 'min="1"')}
<div><label for="kind">Vehicle</label><select id="kind" name="kind"><option value="3.4">Sports bike</option><option value="3" selected>Motorcycle</option><option value="2.6">Scooter</option><option value="1.6">Kick scooter</option></select></div></div>
<fieldset><legend>Your ride</legend><label><input type="checkbox" name="x" value="1.15"> With a passenger</label><label><input type="checkbox" name="x" value="1.3"> Mostly above 50 km/h</label><label><input type="checkbox" name="x" value="1.15"> Heavy stop-start traffic</label><label><input type="checkbox" name="x" value="1.25"> Battery is a few years old</label></fieldset>
<p class="ans" aria-live="polite"><b id="far"></b> <span id="farnote"></span></p><p class="note">A rule of thumb, not a Zenro test result. It assumes 1.6 to 3.4 units per 100 km depending on the vehicle, and leaves 10% in the battery.</p></form>`;

/* ---------- Home ---------- */
const slides = [
  ['sunset', 'Badshahi Mosque in Lahore at sunset', 'Lahore', 'Lahore is going electric', 'Zenro is preparing electric sports bikes, motorcycles and scooters for the roads you ride every day.', 'range.html', 'See the models'],
  ['night', 'Rider passing city lights at night', 'Night', 'Hear the city, not the engine', 'No exhaust, no gears and no clutch. Twist the throttle and it goes.', 'compare.html', 'Petrol or electric?'],
  ['pass', 'Mountain road in northern Pakistan', 'Distance', 'Know how far you can go', 'Put in the battery size and the way you ride. Get an estimate in kilometres.', 'guide-range.html', 'Work out your range'],
];
const tiles = [['sport', 'blur', 'For the ride itself'], ['motorcycle', 'arches', 'For every day, with two up'], ['scooter', 'scooter', 'For errands, school and work'], ['kick', 'kick', 'For the last few kilometres']];
const day = [
  ['evening', 'Rider in low sun on a city street', '7:40 am', 'Leave with a full battery', 'It charged while you slept, from an ordinary wall socket. There is no petrol stop on the way.'],
  ['bazaar', 'Man loading a motorbike with goods in Lahore', '1:15 pm', 'Through the bazaar', 'Nothing to hold in and nothing to change down. Slow traffic is only slow, not hard work for your left hand.'],
  ['junction', 'Motorbikes passing Chauburji in Lahore at dusk', '9:30 pm', 'Home, and plugged in', 'If the power goes, charging stops. When it comes back, charging carries on.'],
];
page('index', 'Zenro | Electric bikes and scooters, Pakistan', 'Zenro Automobiles is a Lahore company preparing electric sports bikes, motorcycles and scooters for Pakistan.', `
<section class="hero" aria-label="Introduction">${slides.map(([k, alt, , h, p, href, cta], i) => `<div class="slide${i ? '' : ' on'}"${i ? ' inert' : ''}>${photo(k, alt, { eager: !i })}<div class="wrap"><${i ? 'h2' : 'h1'}>${h}</${i ? 'h2' : 'h1'}><p>${p}</p><div class="acts"><a class="btn" href="${href}">${cta}</a>${i ? '' : '<a class="link" href="contact.html">Register interest</a>'}</div></div></div>`).join('')}
<div class="wrap picks" role="group" aria-label="Choose a picture">${slides.map((s, i) => `<button aria-pressed="${!i}">${s[2]}</button>`).join('')}</div></section>

<section class="sec intro"><div class="wrap"><p class="say-it rv">Most journeys in Pakistan are short, daily and on two wheels. We think that is exactly the journey electricity is good at.</p>
<dl class="rv"><div><dt>Based in</dt><dd>Lahore</dd></div><div><dt>Planned range</dt><dd>4 types of vehicle</dd></div><div><dt>Now</dt><dd>Setting up assembly</dd></div></dl></div></section>

<section class="tiles">${tiles.map(([id, k, line]) => { const m = models.find(x => x.id === id); return `<a href="${id}.html">${photo(k, '', { sizes: '(max-width:900px) 100vw, 50vw' })}<div><p>${line}</p><h2>${nb(m.name)}</h2></div><span class="cut">${pic(id + '/red-0', '', 900, 600)}</span></a>`; }).join('')}</section>

<section class="sec daily"><div class="wrap"><div class="head rv"><h2>One ordinary day</h2><p>What changes when the bike runs on electricity, hour by hour.</p></div>
${day.map(([k, alt, t, h, p]) => `<article class="rv"><div class="ph">${photo(k, alt, { sizes: '(max-width:900px) 100vw, 60vw' })}</div><div><time>${t}</time><h3>${h}</h3><p>${p}</p></div></article>`).join('')}</div></section>

<section class="band">${photo('lane', 'Man riding through a narrow lane in the old city')}<div class="wrap"><h2>Roads are not showrooms</h2><div class="cols"><p><b>Broken surfaces.</b> Larger wheels cope better. Look at the wheel size before you look at the top speed.</p><p><b>Summer heat.</b> It ages a battery faster than riding does. Shade and a rest before charging both help.</p><p><b>Water.</b> Rain is normal. Water up to the wheel hub is not, because that is where the motor sits.</p></div><a class="link" href="guide-care.html">Looking after it in heat and rain</a></div></section>

${calculator.replace('class="sec cost"', 'class="cost pumped"').replace('<div class="wrap">', `<div class="pump">${photo('pump', 'Motorcyclist at an old petrol pump', { sizes: '(max-width:900px) 100vw, 50vw' })}</div><div class="wrap">`).replace('What would you spend on charging?', 'What does the pump cost you?')}

<section class="sec works"><div class="wrap"><div class="head rv"><h2>What is inside</h2><p>Fewer moving parts than the bike you ride now. These are the three that matter.</p></div><div class="cards">
${[['motorcycle/d-battery', 'The battery', 'It decides the range, the weight and most of the price. Ask what type it is and what a new one costs.', 'battery', 'Graphene or lithium?'], ['sport/rear', 'The motor', 'Built into the back wheel, so there is no chain, clutch or gearbox to look after.', 'care', 'What still needs care'], ['scooter/d-battery', 'The charger', 'It plugs into a wall socket at home. A full charge takes hours, so most people do it overnight.', 'charging', 'Charging at home']].map(([s, h, p, g, l]) => `<article class="rv">${pic(s, '', 900, 660)}<h3>${h}</h3><p>${p}</p><a class="link" href="guide-${g}.html">${l}</a></article>`).join('')}</div></div></section>

<section class="band right">${photo('mechanic', 'Mechanic working on a motorcycle engine')}<div class="wrap"><h2>Run a showroom or a workshop?</h2><p>We want to hear from people who will still be there after the sale. Tell us your city and what you do now.</p><a class="btn" href="dealers.html">Become a dealer</a></div></section>

<section class="sec"><div class="wrap"><div class="head rv"><h2>Read before you buy</h2><p>Six short guides for Pakistan, useful whichever make you choose.</p></div><div class="reads">${[['range', 'pass'], ['subsidy', 'mosque'], ['registration', 'city']].map(([id, k], i) => { const g = guides.find(x => x.id === id); return `<a class="rv" href="guide-${id}.html"><div class="ph">${photo(k, '', { sizes: i ? '(max-width:900px) 100vw, 40vw' : '(max-width:900px) 100vw, 60vw' })}</div><h3>${g.title}</h3><p>${g.short}</p></a>`; }).join('')}</div><p class="after"><a class="link" href="guides.html">All guides</a></p></div></section>

<section class="sec pale"><div class="wrap two"><h2 class="rv">Common questions</h2><div class="rv">${qa([faqs[0][1][0], faqs[0][1][1], faqs[1][1][1], faqs[2][1][0], faqs[2][1][4]], true)}<p class="after"><a class="link" href="faq.html">All questions</a></p></div></div></section>
${register()}`);

/* ---------- Models ---------- */
page('range', 'Models | Zenro', 'Electric sports bikes, motorcycles, scooters and kick e-scooters planned by Zenro.', `
${banner('The Zenro range', 'Four types of electric two-wheeler. Specifications and prices will be added as models are confirmed.', 'city')}
${models.map((m, i) => `<section class="model" id="${m.id}"><div class="wrap">${spin(m.id, `Red ${m.name} concept`, { frame: i % 2 ? 24 : 0 })}<div class="rv"><h2>${nb(m.name)}</h2><p>${m.intro}</p><div class="acts"><a class="btn" href="${m.id}.html">See this model</a><a class="link" href="contact.html?type=${m.id}">Register interest</a></div></div></div></section>`).join('')}
<section class="sec pale"><div class="wrap two"><div class="t rv"><h2>Not sure? Answer four questions</h2><p>Tell us about your normal day and we will suggest a type of vehicle.</p></div>
<form id="finder" class="rv">${finder.map(([q, a], i) => `<fieldset${i ? ' hidden' : ''}><legend><small>${i + 1} of ${finder.length}</small>${q}</legend>${a.map(([t, s]) => `<button type="button" data-s="${s}">${t}</button>`).join('')}</fieldset>`).join('')}
<div class="found" hidden aria-live="polite">${models.map(m => `<div data-f="${m.id}" hidden>${pic(m.id + '/red-0', '', 900, 600)}<h3>Try ${m.one}</h3><p>${m.fit[0]}, or ${m.fit[1][0].toLowerCase() + m.fit[1].slice(1)}: that is what it is for.</p><a class="btn" href="${m.id}.html">See this model</a></div>`).join('')}<button type="button" class="link" data-again>Start again</button></div></form></div></section>

<section class="sec black"><div class="wrap"><h2 class="rv">What to check on any electric bike</h2><ul class="specs">
${[['Battery capacity, in kWh', 'A good first guide to how far it can go.'], ['Range, and how it was tested', 'Load, speed and heat all bring the figure down.'], ['Charging time from a home socket', 'Zero to full, using the charger in the box.'], ['Battery warranty', 'Years, kilometres and what counts as a fault.'], ['Top speed and load limit', 'With a passenger, not just a single rider.'], ['Parts and service near you', 'Ask where the closest workshop is.']].map(([a, b]) => `<li class="rv"><b>${a}</b>${b}</li>`).join('')}</ul></div></section>`);

models.forEach((m, k) => page(m.id, `${m.name} | Zenro`, m.intro, `
<section class="mh" data-room><div class="wrap"><div class="mt"><h1>${nb(m.name)}</h1><p>${m.intro}</p><div class="acts"><a class="btn" href="contact.html?type=${m.id}">Register interest</a></div>
<div class="opts">${swatches}<button class="link" data-light aria-pressed="false">Lights off</button></div></div>
${spin(m.id, `${m.name} concept`, { eager: true })}</div></section>
<section class="sec"><div class="wrap two fits"><div class="rv"><h2>Good for you if</h2><ul class="yes">${m.fit.map(x => `<li>${x}</li>`).join('')}</ul></div><div class="rv"><h2>Look at another if</h2><ul class="no">${m.skip.map(x => `<li>${x}</li>`).join('')}</ul></div></div></section>
<section class="shots"><div class="wrap">${m.details.map(([s, h, p]) => `<figure class="rv">${pic(`${m.id}/d-${s}`, '', 900, 660)}<figcaption><h3>${h}</h3><p>${p}</p></figcaption></figure>`).join('')}</div></section>
${apart(m)}
<section class="band slim">${photo({ sport: 'blur', motorcycle: 'arches', scooter: 'evening', kick: 'kick' }[m.id], '')}<div class="wrap"><h2>${{ sport: 'Made for the ride home', motorcycle: 'The bike Pakistan already knows', scooter: 'One for the whole family', kick: 'The last few kilometres' }[m.id]}</h2></div></section>
<section class="sec"><div class="wrap two"><div class="t rv"><h2>The motor is in the wheel</h2><p>A hub motor turns the back wheel directly. There is no chain to oil, no clutch to work and no gearbox.</p><p>You twist the throttle and it goes. Ease off and it slows. Stopping at a signal is just stopping: there is no neutral to find and no engine idling under you.</p></div><div class="rear rv">${pic(m.id + '/rear', `${m.name} from behind, showing the motor in the back wheel`, 800, 760)}</div></div></section>
<section class="sec pale"><div class="wrap two"><div class="t rv"><h2>Specifications</h2><p>We have not published figures for this model. When it is confirmed, this page will list its battery size, range and how that was measured, charging time, top speed, load limit, weight, warranty and price.</p></div>
<div class="rv t"><h3>Meanwhile, work out what you need</h3><p>Our range calculator turns a battery size into kilometres for the way you ride.</p><div class="acts"><a class="btn" href="guide-range.html#reach">Range calculator</a><a class="link" href="guide-battery.html">Which battery?</a></div></div></div></section>
<section class="sec red"><div class="wrap"><h2 class="rv">The other three</h2><div class="line three">${models.filter(x => x !== m).map(x => `<a class="rv" href="${x.id}.html">${spin(x.id, '', { paint: 'white', drag: false })}<h3>${nb(x.name)}</h3><span>${x.line}</span></a>`).join('')}</div></div></section>
<section class="sec"><div class="wrap two"><div class="t rv"><h2>Ask us about it</h2><p>The form opens WhatsApp with your message ready to go.</p></div>${enquiry('plain rv', m.id)}</div></section>`, { cur: 'range' }));

page('compare', 'Compare | Zenro', 'Compare electric sports bikes, motorcycles, scooters and kick e-scooters, and electric with petrol.', `
<section class="sec tophead"><div class="wrap"><h1>Compare the four types</h1><p class="big">These are differences between types of vehicle, not Zenro test figures. Swipe the table on a phone.</p>
${table(models.map(m => `<a href="${m.id}.html">${pic(m.id + '/red-0', '', 900, 600)}${m.tab}</a>`), compare).replace('class="scroll"', 'class="scroll four"')}</div></section>
${calculator}
<section class="sec"><div class="wrap"><h2 class="rv">Petrol and electric</h2>${table(['Petrol bike', 'Electric bike'], versus)}</div></section>${register()}`);

/* ---------- Guides and questions ---------- */
page('guides', 'Guides | Zenro', 'Plain guides to electric bikes in Pakistan: batteries, range, charging, the PAVE subsidy, registration and care.', `
<section class="sec tophead"><div class="wrap"><h1>Guides to going electric</h1><p class="big">Written for Pakistan, and useful whichever make you buy.</p><div class="cards">${guides.map(guideCard).join('')}</div></div></section>`);
guides.forEach((g, i) => { const next = guides[(i + 1) % guides.length]; page('guide-' + g.id, `${g.title} | Zenro`, g.short, `
<article class="sec tophead"><div class="wrap"><div class="ah"><div><a class="link" href="guides.html">All guides</a><h1>${g.title}</h1><p class="note">${g.mins} minute read. Checked December 2026.</p></div>${pic(`${g.bike}/d-${g.shot}`, '', 900, 660, true)}</div><div class="prose">${g.body.replace('{{tool}}', rangeTool)}</div></div></article>
<section class="sec pale"><div class="wrap nx"><h2>Next: ${next.title}</h2><a class="btn" href="guide-${next.id}.html">Read it</a></div></section>`, { cur: 'guides' }); });

page('faq', 'Questions | Zenro', 'Answers about buying, charging, riding and owning a Zenro electric bike or scooter.', `
<section class="sec tophead"><div class="wrap"><h1>Questions</h1>${faqs.map(([h, l]) => `<div class="two group"><h2>${h}</h2><div>${qa(l)}</div></div>`).join('')}</div></section>${register()}`);

/* ---------- Company ---------- */
page('about', 'About | Zenro', 'Zenro Automobiles is a Lahore-based company entering the electric two-wheeler market in Pakistan.', `
${banner('A Lahore company going electric', 'Zenro Automobiles is entering the electric two-wheeler market with sports bikes, motorcycles and scooters.', 'fort')}
<section class="sec"><div class="wrap two"><h2 class="rv">Where we are now</h2><div class="t rv"><p class="big">We are in the early stages of establishing our operations and assembly process in Pakistan. Launch dates and prices have not been announced.</p><p>The range is planned to cover different kinds of rider, from someone who needs a simple scooter for the city to someone who wants a sports bike.</p><p>When a model is ready, its specifications and price will be published on this site.</p><div class="acts"><a class="btn" href="range.html">See the models</a></div></div></div></section>
<section class="sec black"><div class="wrap"><h2 class="rv">Ask us these</h2><ul class="specs">${[['How far does it really go?', 'And with what load, at what speed, and in what heat.'], ['What is the battery?', 'Its type and capacity, and what a replacement costs.'], ['What does the warranty cover?', 'And what does it leave out.']].map(([a, b]) => `<li class="rv"><b>${a}</b>${b}</li>`).join('')}</ul></div></section>
<section class="sec"><div class="wrap two"><h2 class="rv">Why start with two wheels</h2><div class="t rv"><p>Motorcycles are how much of Pakistan gets to work, to school and to the shops. Most of those trips are short, start and end at the same home, and repeat every day.</p><p>That suits an electric bike well: it charges overnight where it is parked and is ready in the morning.</p><p><a href="guides.html">Read our guides</a> to work out if it suits you.</p></div></div></section>${register()}`);

page('dealers', 'Dealers | Zenro', 'Apply to sell and service Zenro electric scooters and bikes in your city.', `
${banner('Sell Zenro in your city', 'We want to hear from showrooms and workshops that can look after customers after the sale as well as before it.', 'mechanic')}
<section class="sec"><div class="wrap"><h2 class="rv">What helps an application</h2><ul class="specs lt">${[['A place people can find', 'A showroom, or a workshop with space to display a few bikes.'], ['Someone who can repair', 'Brakes, tyres and wiring now. Battery and motor work can be taught.'], ['A safe place to charge', 'Good wiring, moving air and room to keep bikes apart.']].map(([a, b]) => `<li class="rv"><b>${a}</b>${b}</li>`).join('')}</ul></div></section>
<section class="sec pale"><div class="wrap two"><div class="t rv"><h2>Apply</h2><p>Tell us your city, the business you run now, and whether you have a showroom, a workshop or both.</p><p>Dealer terms have not been published yet. Applying does not commit you to anything, and we do not ask for money at this stage.</p></div>
<form class="enq plain rv" data-enquiry="Zenro dealer application"><div class="pair">${NAME}${PHONE}</div>
<div class="pair">${field('business', 'Business name', 'required autocomplete="organization"')}${CITY}</div>
<div><label for="premises">Premises</label><select id="premises" name="premises"><option>Showroom and workshop</option><option>Showroom only</option><option>Workshop only</option><option>Planning to open</option></select></div>
${message('About your business')}${send}</form></div></section>`);

page('contact', 'Register interest | Zenro', 'Register your interest in a Zenro electric scooter or bike.', `
${banner('Register your interest', 'Tell us what you want to ride and where you are. The form opens WhatsApp with your message ready to send.', 'stars')}
<section class="sec"><div class="wrap two"><div class="rv"><h2>Contact</h2><dl class="facts" data-contact><div><dt>Based in</dt><dd>Lahore, Pakistan</dd></div></dl></div>${enquiry('plain rv')}</div></section>
<section class="sec pale"><div class="wrap two"><h2 class="rv">Before you write</h2><div class="rv">${qa(faqs[0][1])}</div></div></section>`);

out('favicon.svg', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path fill="#d0111b" d="M0 0h64v64H0z"/><path fill="#fff" transform="translate(-34 6) scale(.66)" d="M74 6H140L135 25L95 53H129L123 73H59L64 54L104 26H69Z"/></svg>');
console.log(`Built ${built.length} pages`);
