// Zenro lettering and winged Z, redrawn from photos. Swap for the official files when they arrive.
export const wordmark = `<svg class="mark" viewBox="0 0 260 40" role="img" aria-label="Zenro"><g transform="translate(9) skewX(-12)" fill="currentColor" fill-rule="evenodd"><path d="M0 0H44V9L16 31H44V40H0V31L28 9H0Z"/><path transform="translate(52)" d="M0 0H40V9H10V15.5H36V24.5H10V31H40V40H0Z"/><path transform="translate(100)" d="M0 0H11L33 25V0H43V40H32L10 15V40H0Z"/><path transform="translate(151)" d="M0 0H34Q43 0 43 9V17Q43 25 35 26L44 40H32L24 26H10V40H0ZM10 9V17.5H33V9Z"/><path transform="translate(203)" d="M8 0H38Q46 0 46 8V32Q46 40 38 40H8Q0 40 0 32V8Q0 0 8 0ZM10 9V31H36V9Z"/></g></svg>`;

// Winged Z emblem, redrawn from photos of the Zenro showroom wall. Replace with the official file.
const Z = 'M74 6H140L135 25L95 53H129L123 73H59L64 54L104 26H69Z';
const wings = 'M0 6H63L58 18H18Q6 17 0 6ZM22 25H88L72 37H40Q28 36 22 25ZM44 44H62L57 56Q49 55 44 44ZM200 6H151L148 18H182Q194 17 200 6ZM178 25H146L143 36H160Q172 35 178 25ZM156 44H140L136 55H142Q151 54 156 44Z';
export const emblem = `<svg class="emb" viewBox="0 0 200 80" role="img" aria-label="Zenro winged Z"><path d="${Z}"/><path d="${wings}"/></svg>`;
export const logo = `<svg class="logo" viewBox="0 0 400 80" aria-hidden="true"><g class="z"><path d="${Z}"/><path d="${wings}"/></g><g transform="translate(224 22) scale(.68)">${wordmark.replace(/<svg[^>]*>|<\/svg>/g, '')}</g></svg>`;
