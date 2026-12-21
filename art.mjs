// Side-view drawings. Bodywork colour comes from CSS (--body, --shade), so the
// same drawing works in red on white and in white on red.
const D = '#17181a', M = '#3b3e43', S = '#b4b8bd';

const wheel = (x, y, r, { tyre = 15, spokes = 5, disc = r * 0.42 } = {}) => {
  const rim = r - tyre, a = [];
  for (let i = 0; i < spokes; i++) {
    const t = (i / spokes) * Math.PI * 2 - Math.PI / 2, w = 0.13;
    const p = (ang, rad) => `${(x + Math.cos(ang) * rad).toFixed(1)} ${(y + Math.sin(ang) * rad).toFixed(1)}`;
    a.push(`<path d="M${p(t - w * 1.8, r * 0.2)}L${p(t - w * 0.7, rim)}L${p(t + w * 0.7, rim)}L${p(t + w * 1.8, r * 0.2)}Z" fill="${M}"/>`);
  }
  return `<circle cx="${x}" cy="${y}" r="${r - tyre / 2}" fill="none" stroke="${D}" stroke-width="${tyre}"/>
  <circle cx="${x}" cy="${y}" r="${rim - 2}" fill="none" stroke="${M}" stroke-width="5"/>${a.join('')}
  <circle cx="${x}" cy="${y}" r="${disc}" fill="none" stroke="${S}" stroke-width="4"/>
  <circle cx="${x}" cy="${y}" r="${r * 0.2}" fill="${D}"/><circle cx="${x}" cy="${y}" r="${r * 0.08}" fill="${S}"/>`;
};
const line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d, c) => `<path d="${d}" fill="${c}"/>`;
const B = 'var(--body)', H = 'var(--shade)';

export const art = {
  scooter: `
  ${line('M318 356L196 378', D, 20)}${line('M232 300L200 372', M, 9)}
  ${wheel(190, 376, 64, { tyre: 19, disc: 30 })}
  ${line('M556 176L618 376', D, 15)}${line('M566 208L618 376', S, 5)}
  ${wheel(620, 376, 64, { tyre: 19, disc: 28 })}
  ${fill('M543 336C556 298 600 288 640 302C668 312 688 332 694 356C668 330 640 320 610 322C585 324 565 332 552 350Z', B)}
  ${fill('M318 340H520L506 384H330C318 384 310 360 318 340Z', D)}
  ${fill('M322 338H522L518 350H320Z', M)}
  ${fill('M548 128C580 132 602 152 604 178C606 238 580 306 524 372H480C508 330 526 276 530 214C532 180 534 150 548 128Z', B)}
  ${fill('M530 214C532 180 534 150 548 128L560 131C548 160 550 190 548 226C544 286 526 334 500 372H480C508 330 526 276 530 214Z', H)}
  ${fill('M584 150C604 154 616 168 618 184L598 192C586 186 580 168 584 150Z', '#fff')}
  ${line('M584 150C604 154 616 168 618 184L598 192C586 186 580 168 584 150Z', D, 4)}
  ${fill('M104 276C150 244 290 238 350 250C372 290 366 336 344 380H286C276 330 236 296 176 296C152 296 134 300 118 306Z', B)}
  ${fill('M350 250C372 290 366 336 344 380H286C284 366 279 352 272 341C304 332 328 300 330 248Z', H)}
  ${line('M140 280C190 264 250 262 300 268', H, 5)}
  ${fill('M100 274L128 262L134 282L112 294Z', '#8f0d13')}
  ${line('M104 258C92 244 100 232 122 232L160 234', M, 8)}
  ${fill('M140 252C140 226 172 216 206 220C240 224 252 232 284 226C318 220 346 222 358 238C364 250 354 258 342 257C280 250 200 250 148 262C142 260 140 256 140 252Z', D)}
  ${line('M556 134L540 104', D, 13)}${line('M546 106L494 96', D, 13)}${line('M516 100L492 96', M, 17)}
  ${fill('M530 98C548 88 572 98 580 118L576 134L540 130Z', B)}
  ${line('M546 100L528 58', D, 5)}${fill('M506 40H544C550 40 550 62 542 64H514C506 62 502 46 506 40Z', D)}
  ${line('M352 384L330 430', M, 7)}`,

  motorcycle: `
  ${line('M340 338L172 356', D, 20)}${line('M262 238L206 344', S, 13)}${line('M262 238L206 344', D, 5)}
  ${wheel(168, 356, 84, { tyre: 21, disc: 34 })}
  ${line('M536 158L632 356', D, 16)}${line('M546 180L590 270', S, 11)}
  ${wheel(634, 356, 84, { tyre: 20, disc: 44 })}
  ${fill('M546 290C572 256 640 246 690 280C704 290 712 302 716 314C680 288 612 282 566 310Z', B)}
  ${line('M520 178L486 352H340L272 238', D, 15)}
  ${fill('M338 232H500L478 362C476 370 470 374 462 374H352C342 374 336 368 336 358Z', M)}
  ${fill('M354 250H480L464 352H354Z', D)}
  ${line('M368 276H462M368 296H459M368 316H456M368 336H453', M, 5)}
  ${line('M340 380H470', S, 8)}${line('M392 380L380 398H424', D, 9)}
  ${fill('M336 236C344 186 396 158 456 160C500 160 530 172 540 192C530 218 508 238 482 244H352Z', B)}
  ${fill('M336 236L338 226C400 222 462 214 538 188L540 192C530 218 508 238 482 244H352Z', H)}
  ${line('M394 186C424 174 458 172 492 178', '#fff', 5)}
  ${line('M150 232L104 290', D, 7)}
  ${fill('M150 214C210 206 270 214 340 212C346 222 344 236 338 246C280 246 220 246 168 238Z', B)}
  ${fill('M148 212C146 196 176 188 210 194C250 200 290 208 350 190C352 206 346 218 336 222C280 226 210 222 148 212Z', D)}
  ${fill('M134 208L158 212L170 236L148 230Z', '#8f0d13')}
  ${line('M532 164L512 118L462 112', D, 11)}${line('M486 114L458 111', M, 17)}
  ${line('M514 118L506 78', D, 5)}${fill('M484 58H524C532 60 528 82 518 82H492C484 80 480 64 484 58Z', D)}
  ${fill('M536 140H574C594 148 600 184 584 206H548C534 190 530 160 536 140Z', D)}
  ${fill('M578 146C596 156 598 190 584 202C576 188 574 162 578 146Z', '#fff')}`,

  sport: `
  ${line('M350 330L172 354', D, 24)}${line('M306 262L250 336', S, 12)}
  ${wheel(168, 354, 86, { tyre: 25, disc: 34 })}
  ${line('M548 190L630 354', D, 17)}${line('M572 238L630 354', S, 7)}
  ${wheel(634, 354, 84, { tyre: 21, disc: 48 })}
  ${fill('M552 286C580 250 640 244 688 274L712 304C670 282 612 280 566 308Z', B)}
  ${fill('M318 230L520 214L500 380H366C340 350 322 296 318 230Z', D)}
  ${fill('M356 172C400 140 470 144 520 168L500 236C440 252 380 250 330 236C332 208 338 186 356 172Z', B)}
  ${fill('M330 236L332 222C392 230 452 224 508 206L500 236C440 252 380 250 330 236Z', H)}
  ${fill('M470 196C510 160 560 138 606 150C636 158 660 178 668 198C640 214 606 222 584 246C560 276 548 330 508 388H372C420 372 440 330 446 280C450 244 454 214 470 196Z', B)}
  ${fill('M584 246C560 276 548 330 508 388H372C392 381 407 370 418 355C470 350 510 300 526 254C540 222 600 214 668 198C640 214 606 222 584 246Z', H)}
  ${fill('M472 262L530 236L514 270L466 292ZM462 306L508 284L494 314L454 332Z', D)}
  ${fill('M604 168C628 170 648 182 660 196L622 200C608 194 602 180 604 168Z', '#fff')}${line('M604 168C628 170 648 182 660 196L622 200C608 194 602 180 604 168Z', D, 4)}
  ${fill('M500 158C520 122 556 112 584 124L614 152C580 146 540 150 508 170Z', M)}
  ${line('M514 168L472 170', D, 13)}${line('M560 134L540 104', D, 5)}${fill('M516 90H552L556 110H526Z', D)}
  ${line('M160 200L112 262', D, 7)}
  ${fill('M104 162C160 164 220 182 268 196L346 212L336 268C280 262 240 240 206 218C170 200 132 186 104 162Z', B)}
  ${fill('M206 218C260 234 300 238 342 236L336 268C280 262 240 240 206 218Z', H)}
  ${fill('M120 156C160 146 196 158 226 174L214 184C180 178 150 172 120 164ZM232 186C270 194 310 200 344 188L350 214C310 216 264 206 232 192Z', D)}
  ${fill('M100 160L124 166L144 184L118 176Z', '#8f0d13')}
  ${line('M330 310L300 322', S, 9)}`,

  kick: `
  ${wheel(172, 396, 44, { tyre: 15, spokes: 5, disc: 16 })}
  ${wheel(650, 396, 44, { tyre: 15, spokes: 5, disc: 16 })}
  ${line('M618 296L650 396', D, 17)}
  ${fill('M600 356C612 336 640 332 668 340C686 346 698 360 702 376C680 356 650 350 618 362Z', B)}
  ${fill('M116 372C126 344 160 334 196 342L238 366L226 378C190 352 150 354 122 384Z', B)}
  ${line('M172 396L250 382', D, 17)}
  ${fill('M226 364H536L604 302L622 324L556 396C550 402 544 404 536 404H252C238 404 226 384 226 364Z', B)}
  ${fill('M232 384H562L556 396C550 402 544 404 536 404H252C243 404 236 396 232 384Z', H)}
  ${fill('M226 358H540V370H226Z', D)}
  ${line('M616 306L556 74', D, 21)}${line('M614 288L562 88', M, 7)}
  ${fill('M594 270L620 262L632 308L606 318Z', B)}
  ${line('M558 72L500 62', D, 13)}${line('M528 67L498 62', M, 19)}${line('M556 72L584 58', D, 13)}
  ${fill('M568 94L590 88L594 106L574 112Z', '#fff')}${line('M568 94L590 88L594 106L574 112Z', D, 4)}
  ${line('M330 404L312 438', M, 6)}
  ${fill('M112 370L122 364L128 380L116 388Z', '#8f0d13')}`,
};

// label '' = decorative
export const vehicle = (id, label) =>
  `<svg class="veh" viewBox="60 20 680 422" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><ellipse cx="402" cy="439" rx="310" ry="4" class="cast"/>${art[id]}</svg>`;

export const wordmark = `<svg class="mark" viewBox="0 0 260 40" role="img" aria-label="Zenro"><g transform="translate(9) skewX(-12)" fill="currentColor" fill-rule="evenodd"><path d="M0 0H44V9L16 31H44V40H0V31L28 9H0Z"/><path transform="translate(52)" d="M0 0H40V9H10V15.5H36V24.5H10V31H40V40H0Z"/><path transform="translate(100)" d="M0 0H11L33 25V0H43V40H32L10 15V40H0Z"/><path transform="translate(151)" d="M0 0H34Q43 0 43 9V17Q43 25 35 26L44 40H32L24 26H10V40H0ZM10 9V17.5H33V9Z"/><path transform="translate(203)" d="M8 0H38Q46 0 46 8V32Q46 40 38 40H8Q0 40 0 32V8Q0 0 8 0ZM10 9V31H36V9Z"/></g></svg>`;

// Winged Z emblem, redrawn from photos of the Zenro showroom wall. Replace with the official file.
const Z = 'M74 6H140L135 25L95 53H129L123 73H59L64 54L104 26H69Z';
const wings = 'M0 6H63L58 18H18Q6 17 0 6ZM22 25H88L72 37H40Q28 36 22 25ZM44 44H62L57 56Q49 55 44 44ZM200 6H151L148 18H182Q194 17 200 6ZM178 25H146L143 36H160Q172 35 178 25ZM156 44H140L136 55H142Q151 54 156 44Z';
export const emblem = `<svg class="emb" viewBox="0 0 200 80" role="img" aria-label="Zenro winged Z"><path d="${Z}"/><path d="${wings}"/></svg>`;
export const logo = `<svg class="logo" viewBox="0 0 400 80" aria-hidden="true"><g class="z"><path d="${Z}"/><path d="${wings}"/></g><g transform="translate(224 22) scale(.68)">${wordmark.replace(/<svg[^>]*>|<\/svg>/g, '')}</g></svg>`;
