const paths = {
  tap: "M3 10h10V8h4v2h2q4 0 4 6h-5l-1-2H3zm8-5h8m-4 0v3m5 10q-4 5 0 5t0-5",
  plane: "M12 1l2 2v6l9 6v2l-9-3v5l3 2v2l-5-1-5 1v-2l3-2v-5l-9 3v-2l9-6V3z",
  bolt: "M14 1L4 14h7l-2 9L21 9h-8z",
  boat: "M2 13l10-4 10 4-4 7H6zM6 11V6h12v5M10 6V2h4v4M2 22h20M12 9v10",
  train:
    "M5 17V4q7-5 14 0v13zM6 10h12M12 4v6M8 14h1m6 0h1M8 17l-5 6m13-6 5 6M6 20h12",
  bus: "M4 19V5q0-3 3-3h10q3 0 3 3v14zM4 6h16M4 13h16M7 16h2m6 0h2M7 19v3m10-3v3",
  1: "M5 22V3h14v19zM9 7h1m4 0h1M9 11h1m4 0h1M9 15h1m4 0h1m-4 7v-4h2v4",
  2: "M2 12l10-9 10 9M5 10v11h14V10M10 21v-7h4v7M16 6V4h2v5",
  3: "M2 21V9l10-6 10 6v12zM6 21V11h12v10M6 14h12M6 17h12",
  4: "M2 22V9h5V2h10v7h5v13zM10 5v6m4-6v6m-4-3h4M6 14h12M10 22v-5h4v5",
  book: "M12 6Q7 2 2 4v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15",
  bank: "M2 8l10-6 10 6zM5 11v7m5-7v7m4-7v7m5-7v7M2 21h20",
};
export const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>';
// Seven receding galleries, a Kerala-style tiled roof and the temple tank.
function gallery(i) {
  const width = 154 - i * 11,
    y = 177 - i * 21;
  const shrines = Array.from({ length: 5 }, (_, j) => {
    const x = 11 + (j * (width / 2 - 14)) / 5;
    return `<g transform="translate(${x} 0)"><path d="M-4 0v-8l4-4 4 4v8" fill="var(--bg)" stroke="currentColor" stroke-width=".8"/><path d="M-2 0v-5l2-2 2 2v5" fill="currentColor"/><circle cy="-10" r="1.2"/></g>`;
  }).join("");
  return `<g transform="translate(300 ${y})">
 <path d="M-${width / 2} 0l4-19h${width - 8}l4 19Z" fill="url(#sandstone)"/>
 <g id="tier${i}">${shrines}</g><use href="#tier${i}" transform="scale(-1 1)"/>
 <path d="M-5 0v-11q5-5 10 0V0" fill="var(--bg)"/>
 <path d="M-${width / 2 + 4} -19h${width + 8}l-5 4H-${width / 2 - 1}Z" fill="currentColor"/>
 <path d="M-${width / 2 + 2} -20h${width + 4}M-${width / 2} -14h${width}" stroke="var(--bg)" stroke-width="1.4"/>
 <path d="M-10 -15Q0 -27 10 -15" stroke="currentColor" stroke-width="2" fill="var(--bg)"/></g>`;
}
export const temple = `<svg class="temple" viewBox="0 0 600 272" role="img" aria-label="Temple gateway inspired by Sree Padmanabhaswamy, reflected in the temple tank">
<defs>
<linearGradient id="sandstone" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".65"/><stop offset="1" stop-color="currentColor"/></linearGradient>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".26"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient>
<pattern id="colonnade" width="16" height="32" patternUnits="userSpaceOnUse"><path d="M5 0h6v32H5zM2 0h12v4H2zM3 24h10v6H3z"/></pattern>
<g id="wing"><path d="M54 215v-25h175v25" fill="url(#colonnade)"/>
<path d="M39 190l19-4 27-21h107l30 21 18 4zM81 163l-5-5 11 3h102l10-3-5 5Z"/>
<path d="M47 193h186M62 183h149M73 176h128" stroke="var(--bg)" stroke-width="2"/>
<path d="M42 194h185M47 214h191" stroke="currentColor" stroke-width="3"/>
<path d="M125 212v-26l15-14 15 14v26Z" stroke="currentColor" stroke-width="3" fill="var(--bg)"/>
<path d="M112 191l28-25 28 25-28-17z"/>
<path d="M172 216l2-93h2l2 93M167 124l8-14 8 14Z"/>
${Array.from({ length: 8 }, (_, i) => '<path d="M165 ' + (131 + i * 10) + 'h20l-4 3h-12Z"/>').join("")}
</g>
<g id="palm"><path d="M0 0q8-40-6-72Q5-54 6 0M-6-72q-24-10-36 14 17-11 36-14-23 7-19 29 5-14 19-29 8 16 29 15-8-12-29-15 23-7 34-1-8-14-34 1 2-18 21-23-20-2-21 23-13-19-34-8 16-1 34 8Z"/></g></defs>
<circle cx="300" cy="135" r="119" fill="url(#sky)"/>
<circle cx="300" cy="135" r="111" fill="none" stroke="currentColor" opacity=".35" stroke-dasharray="1 4" stroke-width="2"/>
<g fill="currentColor"><g id="skyline">
<use href="#palm" transform="translate(76 192) scale(.86)"/><use href="#palm" transform="translate(516 185) scale(-1 1)"/><use href="#palm" transform="translate(546 194) scale(.74)"/>
<use href="#wing"/><use href="#wing" transform="translate(600) scale(-1 1)"/>
<path d="M214 216v-37h172v37h-66v-27h-40v27Z" fill="url(#sandstone)"/>
<path d="M208 177h184l-8 6H216Z"/>
<path d="M226 185h46v29h-46zM328 185h46v29h-46z" fill="var(--bg)"/>
<path d="M226 185h46v29h-46zM328 185h46v29h-46z" fill="url(#colonnade)"/>
${Array.from({ length: 7 }, (_, i) => gallery(i)).join("")}
<path d="M250 32q8-16 17-13h66q9-3 17 13zM248 29l-6-13 13 9m97 4 6-13-13 9"/>
${Array.from({ length: 7 }, (_, i) => '<path transform="translate(' + (267 + i * 11) + ' 19)" d="M-3 0q-3-5 2-8l1-6 1 6q5 3 2 8Z"/>').join("")}
<path d="M28 218h544v3H28zM65 224h470v2H65z"/></g>
<use href="#skyline" transform="translate(0 277) scale(1 -.22)" opacity=".27"/>
<path d="M118 235h325m-245 8h145m-87 8h110m-84 8h34M72 240h82m260 2h94m-373 7h77" stroke="currentColor" opacity=".64" stroke-width="1.5"/></g></svg>`;
