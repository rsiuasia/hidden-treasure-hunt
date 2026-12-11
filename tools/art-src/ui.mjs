// Draws UI art: mascot 小栗 (awake + asleep), treasure chest, app icon. Run: node tools/art-src/ui.mjs
import { write } from './common.mjs';
const INK = '#3A3350';
function xiaoli(sleep) {
  const spikes = Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI * (0.92 + i * 0.095), r1 = 62, r2 = 84;
    const a2 = a + 0.0475;
    return `${(100 + Math.cos(a) * r1).toFixed(1)},${(112 + Math.sin(a) * r1).toFixed(1)} ${(100 + Math.cos(a2) * r2).toFixed(1)},${(112 + Math.sin(a2) * r2).toFixed(1)}`;
  }).join(' ');
  const eyes = sleep
    ? `<path d="M106 116 q7 6 14 0 M134 116 q7 6 14 0" fill="none" stroke="${INK}" stroke-width="4"/>`
    : `<circle cx="113" cy="114" r="7" fill="${INK}"/><circle cx="141" cy="114" r="7" fill="${INK}"/><circle cx="116" cy="111" r="2.4" fill="#fff"/><circle cx="144" cy="111" r="2.4" fill="#fff"/>`;
  const glass = sleep ? '' : `<g transform="rotate(-25 170 150)"><rect x="164" y="150" width="12" height="40" rx="6" fill="#8A5A3C" stroke="#5E3A26" stroke-width="3"/><circle cx="170" cy="134" r="22" fill="#CFEFFF" fill-opacity=".75" stroke="#E0A92A" stroke-width="7"/><path d="M160 126 q6 -8 14 -6" stroke="#fff" stroke-width="4" fill="none"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><g stroke-linejoin="round" stroke-linecap="round">
<ellipse cx="100" cy="186" rx="64" ry="8" fill="${INK}" opacity=".15"/>
<polygon points="38,140 ${spikes} 160,96" fill="#8A5A3C" stroke="#5E3A26" stroke-width="4"/>
<ellipse cx="100" cy="128" rx="64" ry="54" fill="#A9744F" stroke="#6E4A30" stroke-width="4"/>
<path d="M92 104 Q100 76 132 78 Q168 82 168 122 Q168 168 126 172 Q96 172 90 146Z" fill="#F6E0C0" stroke="#C9A47A" stroke-width="4"/>
${eyes}<ellipse cx="160" cy="126" rx="7" ry="5.5" fill="${INK}"/><path d="M122 134 q8 7 16 0" fill="none" stroke="${INK}" stroke-width="3.5"/>
<ellipse cx="106" cy="130" rx="8" ry="5" fill="#FF8FA0" opacity=".6"/><ellipse cx="150" cy="134" rx="7" ry="4.5" fill="#FF8FA0" opacity=".6"/>
<path d="M60 150 Q100 170 150 156 L154 170 Q100 186 58 164Z" fill="#E85A5A" stroke="#A8383F" stroke-width="4"/>
<path d="M74 160 L64 190 L84 186 L88 164Z" fill="#E85A5A" stroke="#A8383F" stroke-width="4"/>
<ellipse cx="74" cy="182" rx="14" ry="8" fill="#A9744F" stroke="#6E4A30" stroke-width="3"/><ellipse cx="124" cy="182" rx="14" ry="8" fill="#A9744F" stroke="#6E4A30" stroke-width="3"/>
<g transform="rotate(${sleep ? 8 : -8} 110 64)"><ellipse cx="110" cy="70" rx="58" ry="12" fill="#D9C08A" stroke="#A88A50" stroke-width="4"/><path d="M76 68 Q78 28 110 26 Q142 28 144 68Z" fill="#E8D29A" stroke="#A88A50" stroke-width="4"/><path d="M77 60 Q110 68 143 60 L144 68 Q110 76 76 68Z" fill="#E85A5A"/></g>
${glass}</g></svg>
`;
}
write('art/ui/xiaoli.svg', xiaoli(false));
write('art/ui/xiaoli-sleep.svg', xiaoli(true));

const chest = (open) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><g stroke-linejoin="round" stroke-width="5">
<ellipse cx="100" cy="182" rx="80" ry="10" fill="${INK}" opacity=".15" stroke="none"/>
${open ? `<circle cx="100" cy="80" r="78" fill="#FFE27A" opacity=".55" stroke="none"/><path d="M40 98 L26 40 Q90 6 156 34 L160 98Z" fill="#9E3A2A" stroke="#8A3A2A"/><path d="M48 92 L38 48 Q92 22 146 42 L150 92Z" fill="#6E2A1E" stroke="none"/><g fill="#FFD24A" stroke="#E0A92A" stroke-width="3"><circle cx="70" cy="92" r="15"/><circle cx="98" cy="84" r="16"/><circle cx="128" cy="92" r="15"/><circle cx="84" cy="74" r="13"/><circle cx="114" cy="72" r="13"/></g><g fill="#fff"><path d="M60 40 l4 10 l10 2 l-10 3 l-4 10 l-3 -10 l-10 -3 l10 -2Z"/><path d="M142 50 l3 7 l7 2 l-7 2 l-3 7 l-2 -7 l-7 -2 l7 -2Z"/></g>` : ''}
<rect x="30" y="98" width="140" height="80" rx="12" fill="#C9563A" stroke="#8A3A2A"/>
${open ? '' : `<path d="M30 102 Q30 46 100 44 Q170 46 170 102Z" fill="#D9674A" stroke="#8A3A2A"/><path d="M40 98 Q40 58 100 56 Q160 58 160 98" fill="none" stroke="#E0A92A" stroke-width="8"/>`}
<rect x="30" y="96" width="140" height="16" fill="#E0A92A" stroke="#A8781A"/>
<rect x="44" y="98" width="14" height="80" fill="#E0A92A" stroke="#A8781A"/><rect x="142" y="98" width="14" height="80" fill="#E0A92A" stroke="#A8781A"/>
<rect x="86" y="100" width="28" height="34" rx="6" fill="#FFD24A" stroke="#A8781A"/><circle cx="100" cy="114" r="5" fill="#6E4A30" stroke="none"/>
<path d="M58 140 q20 -6 30 4" stroke="#fff" stroke-width="5" opacity=".35" fill="none"/>
</g></svg>
`;
write('art/ui/chest.svg', chest(false));
write('art/ui/chest-open.svg', chest(true));

write('icons/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" width="180" height="180">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A86E8"/><stop offset="1" stop-color="#BFDDF8"/></linearGradient></defs>
<rect width="180" height="180" fill="url(#s)"/>
<g fill="#fff" opacity=".95"><circle cx="40" cy="44" r="16"/><circle cx="58" cy="38" r="20"/><circle cx="78" cy="46" r="14"/><circle cx="132" cy="30" r="12"/><circle cx="146" cy="34" r="14"/></g>
<path d="M0 132 Q50 92 100 112 Q140 128 180 104 L180 180 L0 180Z" fill="#7DBE6A" stroke="#5A9A4A" stroke-width="4"/>
<g transform="translate(40 58) scale(.5)">${chest(false).replace(/<\/?svg[^>]*>/g, '')}</g>
</svg>
`);
// Hanging paper lantern (restaurant ambient sprite: hangs from its top centre and sways).
write('art/ui/lantern.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" width="200" height="300"><g stroke-linejoin="round">
<path d="M100 0 L100 44" stroke="#7A3A2C" stroke-width="6"/>
<ellipse cx="100" cy="150" rx="78" ry="95" fill="#E8473A" stroke="#B8302A" stroke-width="7"/>
<path d="M60 65 Q30 150 60 235 M100 55 L100 245 M140 65 Q170 150 140 235" fill="none" stroke="#B8302A" stroke-width="5"/>
<ellipse cx="78" cy="110" rx="14" ry="34" fill="#fff" opacity=".22"/>
<rect x="60" y="42" width="80" height="24" rx="6" fill="#E8B84A"/><rect x="60" y="234" width="80" height="24" rx="6" fill="#E8B84A"/>
<path d="M100 258 L100 300" stroke="#E8B84A" stroke-width="10" stroke-linecap="round"/></g></svg>
`);
console.log('ui art written');
