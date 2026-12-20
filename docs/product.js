// Reusable vector parts for the illustrative product thumbnails.
export function product(id) {
  const pipe = (
    x,
    y,
    w,
    angle = 0,
    scale = 1,
  ) => `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
 <rect x="0" y="-10" width="${w}" height="20" fill="url(#tube${id})"/>
 <ellipse cx="${w}" rx="4" ry="10" fill="#cd531a"/>
 <rect x="-2" y="-12" width="12" height="24" rx="2" fill="url(#tube${id})"/>
 <rect x="-2" y="-13" width="5" height="26" rx="1" fill="url(#tube${id})"/>
 <ellipse cx="-2" rx="5.6" ry="13" fill="#ff9851"/>
 <ellipse cx="-2" rx="4.3" ry="11.4" fill="url(#hole${id})"/></g>`;
  let shape = pipe(10, 32, 49);
  if (id === 2) shape = pipe(14, 32, 40);
  if (id === 3 || id === 4)
    shape = pipe(43, 15, 24, id === 3 ? 105 : 82) + pipe(15, 39, 29);
  if (id === 5 || id === 10)
    shape = pipe(10, 38, 47) + pipe(45, 16, 24, 115, 0.8);
  if (id === 6) shape = pipe(17, 32, 29, 0, 1.15);
  if (id === 7) shape = pipe(25, 32, 12, 0, 1.4);
  if (id === 8) shape = pipe(11, 32, 40, 0, 1.19);
  if (id === 9)
    shape =
      pipe(10, 35, 48) +
      '<rect x="20" y="13" width="26" height="34" fill="#bd4817" rx="5"/><rect x="18" y="13" width="30" height="7" fill="#43434b" rx="3"/>';
  return `<svg class="thumb" aria-hidden="true" viewBox="0 0 66 66"><defs>
 <linearGradient id="tube${id}" x2="0" y2="1"><stop stop-color="#b83d0c"/><stop offset=".18" stop-color="#f77935"/><stop offset=".32" stop-color="#ffac68"/><stop offset=".47" stop-color="#f87b34"/><stop offset=".78" stop-color="#db5114"/><stop offset=".94" stop-color="#98310d"/><stop offset="1" stop-color="#e96925"/></linearGradient>
 <linearGradient id="hole${id}" x2="0" y2="1"><stop stop-color="#601e08"/><stop offset="1" stop-color="#c54a15"/></linearGradient></defs>
 <g transform="rotate(-32 33 33)">${shape}</g></svg>`;
}
