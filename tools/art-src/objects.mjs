// Draws every findable object as a small painted SVG (viewBox 0 0 100 100, standing on y≈92)
// and writes data/objects.json + data/colors.json.  Run: node tools/art-src/objects.mjs
import { write, dk, P } from './common.mjs';
import { addMore } from './objects-more.mjs';

export const COLORS = {
  red:    { main: '#E85A5A', names: { en: 'red', zh: '紅色', ja: 'あかい' } },
  blue:   { main: '#4A86E8', names: { en: 'blue', zh: '藍色', ja: 'あおい' } },
  yellow: { main: '#FFC94A', names: { en: 'yellow', zh: '黃色', ja: 'きいろい' } },
  green:  { main: '#6FB85C', names: { en: 'green', zh: '綠色', ja: 'みどりの' } },
  white:  { main: '#F7F3EA', names: { en: 'white', zh: '白色', ja: 'しろい' } },
  pink:   { main: '#FF9EC0', names: { en: 'pink', zh: '粉紅色', ja: 'ピンクの' } },
  orange: { main: '#FF9A4A', names: { en: 'orange', zh: '橘色', ja: 'オレンジの' } },
  purple: { main: '#A27BE0', names: { en: 'purple', zh: '紫色', ja: 'むらさきの' } },
  brown:  { main: '#A9744F', names: { en: 'brown', zh: '咖啡色', ja: 'ちゃいろい' } },
  black:  { main: '#55506A', names: { en: 'black', zh: '黑色', ja: 'くろい' } },
  grey:   { main: '#A8A9B4', names: { en: 'grey', zh: '灰色', ja: 'はいいろの' } },
  gold:   { main: '#FFD24A', names: { en: 'golden', zh: '金色', ja: 'きんいろの' } },
};
for (const c of Object.values(COLORS)) c.dark = dk(c.main);

const INK = '#3A3350';
const eye = (x, y, r = 2.8) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="none"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.33}" fill="#fff" stroke="none"/>`;
const shut = (x, y) => `<path d="M${x - 3} ${y} Q${x} ${y + 2.6} ${x + 3} ${y}" fill="none" stroke="${INK}" stroke-width="1.8"/>`;
const cheek = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="2.2" fill="#FF8FA0" opacity=".55" stroke="none"/>`;
const smile = (x, y, w = 3.2) => `<path d="M${x - w} ${y} Q${x} ${y + w * 0.9} ${x + w} ${y}" fill="none" stroke="${INK}" stroke-width="1.7"/>`;
const hl = (x, y, rx, ry, rot = -25) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="#fff" opacity=".42" stroke="none"/>`;
const M = 'class="m"', A = 'class="a"', MS = 'class="ms"';

// cats: placement tags (ground, table, shelf, water, sky, roof, ice, sill) + meaning tags.
// counter.ja must be one of the reading tables in lang/ja.json.
const O = [];
const def = (o) => O.push(o);
const A_ = { zh: '隻', ja: 'ひき' }, B_ = { zh: '隻', ja: 'わ' }, G_ = { zh: '個', ja: 'こ' };
const ALL = ['restaurant', 'beach', 'hokkaido'];
const R0 = ['restaurant'];

// ───────────── Common things ─────────────
def({ id: 'cat', n: ['cat', '貓咪', 'ねこ'], pl: 'cats', counter: A_, cats: ['animal', 'ground', 'table', 'shelf', 'sill', 'roof', 'ice'], envs: ALL, size: .075,
  colors: ['orange', 'grey', 'white', 'black'], accent: 'pink', svg: `
<path ${M} d="M68 86 Q94 80 86 56 Q83 49 79 54 Q84 66 70 76Z"/>
<ellipse ${M} cx="50" cy="74" rx="23" ry="17"/>
<path ${M} d="M31 42 L28 17 L45 31Z"/><path ${M} d="M69 42 L72 17 L55 31Z"/>
<path ${A} d="M33 34 L31 22 L40 30Z" stroke="none"/><path ${A} d="M67 34 L69 22 L60 30Z" stroke="none"/>
<circle ${M} cx="50" cy="45" r="20"/>
<ellipse ${M} cx="41" cy="90" rx="7" ry="4.5"/><ellipse ${M} cx="59" cy="90" rx="7" ry="4.5"/>
${eye(42, 44)}${eye(58, 44)}<path d="M48 50 L52 50 L50 52.5Z" fill="#E87A8A" stroke="none"/>${smile(47.5, 53, 2.4)}${smile(52.5, 53, 2.4)}${cheek(36, 51)}${cheek(64, 51)}` });

def({ id: 'dog', n: ['dog', '小狗', 'いぬ'], pl: 'dogs', counter: A_, cats: ['animal', 'ground', 'ice'], envs: ALL, size: .08, svg: `
<path d="M72 74 Q90 62 84 52" fill="none" stroke="#8A5A3C" stroke-width="5"/>
<ellipse ${P('#C98A5A')} cx="52" cy="73" rx="25" ry="17"/>
<ellipse ${P('#C98A5A')} cx="38" cy="89" rx="7" ry="4.5"/><ellipse ${P('#C98A5A')} cx="62" cy="89" rx="7" ry="4.5"/>
<circle ${P('#D9A070')} cx="48" cy="43" r="20"/>
<ellipse ${P('#8A5A3C')} cx="29" cy="44" rx="7" ry="14" transform="rotate(18 29 44)"/><ellipse ${P('#8A5A3C')} cx="67" cy="44" rx="7" ry="14" transform="rotate(-18 67 44)"/>
<ellipse ${P('#FFF4E4')} cx="48" cy="53" rx="11" ry="8"/>
${eye(41, 41)}${eye(55, 41)}<ellipse cx="48" cy="49" rx="4" ry="3" fill="${INK}" stroke="none"/>${smile(48, 54, 3)}${cheek(35, 50)}${cheek(61, 50)}` });

def({ id: 'bird', n: ['bird', '小鳥', 'ことり'], pl: 'birds', counter: B_, cats: ['animal', 'bird', 'sky', 'roof', 'ground', 'table', 'sill', 'shelf'], envs: ALL, size: .055,
  colors: ['blue', 'red', 'yellow'], accent: 'white', shadow: false, svg: `
<path ${M} d="M30 58 L10 50 L16 66Z"/>
<ellipse ${M} cx="48" cy="60" rx="25" ry="19"/>
<ellipse ${A} cx="44" cy="58" rx="13" ry="8" transform="rotate(-15 44 58)"/>
<circle ${M} cx="66" cy="44" r="13"/>
<path ${P('#FFA94A')} d="M77 43 L88 46 L77 50Z"/>
${eye(69, 42, 2.4)}${cheek(66, 50)}
<path d="M44 79 L42 88 M54 79 L56 88" stroke="#C08A1E" stroke-width="2.4" fill="none"/>` });

def({ id: 'duck', n: ['duck', '鴨子', 'アヒル'], pl: 'ducks', counter: B_, cats: ['animal', 'bird', 'water', 'ground', 'ice'], envs: ALL, size: .068,
  colors: ['yellow', 'white'], svg: `
<path ${M} d="M22 66 Q14 56 20 52 Q26 60 32 62Z"/>
<ellipse ${M} cx="48" cy="71" rx="29" ry="18"/>
<path ${M} d="M34 66 Q46 60 58 68 Q46 76 34 66Z" opacity=".9"/>
<circle ${M} cx="66" cy="44" r="15"/>
<ellipse ${P('#FF9A3A')} cx="82" cy="49" rx="9" ry="4.5"/>
${eye(70, 41, 2.6)}${cheek(65, 50)}${hl(60, 38, 4, 2.5)}` });

def({ id: 'ball', n: ['ball', '球', 'ボール'], pl: 'balls', counter: { zh: '顆', ja: 'こ' }, cats: ['toy', 'ground', 'shelf', 'ice', 'water'], envs: ALL, size: .058,
  colors: ['red', 'blue', 'yellow', 'green'], accent: 'white', svg: `
<circle ${M} cx="50" cy="62" r="29"/>
<path ${A} d="M24 50 Q50 64 76 50 Q78 56 78.5 60 Q50 76 21.5 60 Q22 55 24 50Z" stroke="none"/>
${hl(38, 47, 7, 4)}` });

def({ id: 'apple', n: ['apple', '蘋果', 'りんご'], pl: 'apples', counter: { zh: '顆', ja: 'こ' }, cats: ['food', 'fruit', 'table', 'shelf', 'ground'], envs: ALL, size: .05,
  colors: ['red', 'green'], svg: `
<path d="M50 38 Q52 24 57 17" fill="none" stroke="#6E4A30" stroke-width="4"/>
<path ${P('#7DBE6A')} d="M54 27 Q66 14 78 22 Q66 33 54 27Z"/>
<path ${M} d="M50 38 C30 24 13 42 18 63 C22 84 40 95 50 88 C60 95 78 84 82 63 C87 42 70 24 50 38Z"/>
${hl(32, 52, 6, 9, 20)}` });

def({ id: 'umbrella', n: ['umbrella', '雨傘', 'かさ'], pl: 'umbrellas', counter: { zh: '把', ja: 'ほん' }, cats: ['thing', 'ground', 'ice'], envs: ALL, size: .075,
  colors: ['red', 'blue', 'yellow', 'green', 'pink', 'purple'], accent: 'white', svg: `
<path d="M50 50 L50 86 Q50 94 42 92" fill="none" stroke="#6E4A30" stroke-width="4"/>
<path ${M} d="M8 52 Q50 -4 92 52 Q82 45 71 52 Q61 45 50 52 Q39 45 29 52 Q18 45 8 52Z"/>
<path ${A} d="M50 14 Q40 30 39 47 Q44 46 50 52 Q56 46 61 47 Q60 30 50 14Z" stroke="none" opacity=".75"/>
<circle ${P('#FFC94A')} cx="50" cy="12" r="3.4"/>` });

def({ id: 'kite', n: ['kite', '風箏', 'たこ'], pl: 'kites', counter: { zh: '個', ja: 'こ' }, cats: ['toy', 'sky'], envs: ['beach', 'hokkaido'], size: .065,
  colors: ['red', 'blue', 'yellow', 'green'], accent: 'white', shadow: false, svg: `
<path d="M50 80 Q42 86 50 90 Q58 94 52 99" fill="none" stroke="#6E4A30" stroke-width="1.8"/>
<path ${P('#FF7A6B')} d="M47 86 L40 82 L41 90Z M53 92 L60 88 L60 96Z" stroke-width="1.5"/>
<path ${M} d="M50 6 L78 40 L50 80 L22 40Z"/>
<path ${A} d="M50 6 L50 80 M22 40 L78 40" fill="none" stroke-width="2.5" opacity=".9"/>
<path ${A} d="M50 6 L78 40 L50 40Z" opacity=".35" stroke="none"/>` });

def({ id: 'balloon', n: ['balloon', '氣球', 'ふうせん'], pl: 'balloons', counter: G_, cats: ['toy', 'sky', 'ground'], envs: ALL, size: .052,
  colors: ['red', 'blue', 'yellow', 'pink', 'green', 'purple'], shadow: false, svg: `
<path d="M50 66 Q44 76 52 82 Q58 88 50 96" fill="none" stroke="#8B7A90" stroke-width="1.6"/>
<ellipse ${M} cx="50" cy="36" rx="23" ry="28"/>
<path ${M} d="M46 66 L54 66 L50 61Z"/>
${hl(40, 24, 5, 9, 25)}` });

def({ id: 'book', n: ['book', '書', 'ほん'], pl: 'books', counter: { zh: '本', ja: 'さつ' }, cats: ['thing', 'table', 'shelf', 'ground', 'sill'], envs: ALL, size: .056,
  colors: ['blue', 'red', 'green', 'purple'], svg: `
<path ${P('#FFF9EE')} d="M18 70 L50 82 L84 66 L84 74 L50 90 L18 78Z"/>
<path ${M} d="M16 68 L50 80 L86 64 L52 52Z"/>
<path ${M} d="M16 68 L16 76 L50 88 L50 80Z"/>
<path d="M36 64 L60 60" stroke="#fff" stroke-width="3" opacity=".6" fill="none"/>` });

def({ id: 'teddy', n: ['teddy bear', '泰迪熊', 'くまのぬいぐるみ'], pl: 'teddy bears', counter: { zh: '隻', ja: 'こ' }, cats: ['toy', 'ground', 'shelf', 'table', 'sill'], envs: ALL, size: .065, svg: `
<ellipse ${P('#C98A5A')} cx="50" cy="72" rx="21" ry="19"/>
<ellipse ${P('#F1D3B0')} cx="50" cy="75" rx="11" ry="11"/>
<ellipse ${P('#C98A5A')} cx="33" cy="88" rx="8" ry="6"/><ellipse ${P('#C98A5A')} cx="67" cy="88" rx="8" ry="6"/>
<circle ${P('#C98A5A')} cx="33" cy="26" r="8"/><circle ${P('#C98A5A')} cx="67" cy="26" r="8"/>
<circle ${P('#C98A5A')} cx="50" cy="40" r="19"/>
<ellipse ${P('#F1D3B0')} cx="50" cy="47" rx="8" ry="6"/>
${eye(43, 38)}${eye(57, 38)}<ellipse cx="50" cy="45" rx="3" ry="2.2" fill="${INK}" stroke="none"/>
<path d="M44 58 Q50 62 56 58 L54 64 L50 61 L46 64Z" fill="#E85A5A" stroke="#A8383F"/>` });

def({ id: 'flower', n: ['flower', '花', 'おはな'], pl: 'flowers', counter: { zh: '朵', ja: 'ほん' }, cats: ['thing', 'plant', 'ground', 'sill', 'shelf', 'table'], envs: ALL, size: .052,
  colors: ['pink', 'red', 'yellow', 'purple'], svg: `
<path d="M50 44 L50 70" stroke="#4E8A3F" stroke-width="4" fill="none"/>
<path ${P('#7DBE6A')} d="M50 62 Q36 54 32 60 Q40 68 50 64Z"/>
<path ${P('#D9774E')} d="M32 70 L68 70 L63 92 L37 92Z"/>
<rect ${P('#E8895E')} x="29" y="66" width="42" height="9" rx="3"/>
<g ${M}><circle cx="50" cy="20" r="9"/><circle cx="62" cy="30" r="9"/><circle cx="58" cy="44" r="9"/><circle cx="42" cy="44" r="9"/><circle cx="38" cy="30" r="9"/></g>
<circle ${P('#FFC94A')} cx="50" cy="33" r="7"/>` });

def({ id: 'hat', n: ['hat', '帽子', 'ぼうし'], pl: 'hats', counter: { zh: '頂', ja: 'こ' }, cats: ['thing', 'ground', 'table', 'shelf'], envs: ALL, size: .062,
  colors: ['yellow', 'pink', 'blue', 'red'], accent: 'red', svg: `
<ellipse ${M} cx="50" cy="78" rx="40" ry="12"/>
<path ${M} d="M28 76 Q28 44 50 44 Q72 44 72 76Z"/>
<path ${A} d="M28.5 68 Q50 74 71.5 68 L72 75 Q50 81 28 75Z" stroke="none"/>
${hl(40, 56, 6, 3)}` });

def({ id: 'cup', n: ['cup', '杯子', 'コップ'], pl: 'cups', counter: { zh: '個', ja: 'こ' }, cats: ['thing', 'table', 'shelf', 'sill'], envs: R0, size: .045,
  colors: ['red', 'blue', 'yellow', 'green', 'white'], svg: `
<path ${M} d="M68 52 Q84 52 82 66 Q80 78 66 76" fill="none" stroke-width="6"/>
<path ${M} d="M26 40 L74 40 L70 86 Q50 94 30 86Z"/>
<ellipse cx="50" cy="40" rx="24" ry="5" fill="#8A5A3C" stroke="${dk('#8A5A3C')}" stroke-width="2"/>
${hl(36, 58, 3, 10, 5)}` });

def({ id: 'fish', n: ['fish', '魚', 'さかな'], pl: 'fish', counter: { zh: '條', ja: 'ひき' }, cats: ['animal', 'water', 'sea', 'tank'], envs: ALL, size: .058,
  colors: ['orange', 'blue', 'red', 'yellow'], accent: 'white', shadow: false, svg: `
<path ${M} d="M24 60 L6 44 L8 76Z"/>
<ellipse ${M} cx="50" cy="60" rx="30" ry="19"/>
<path ${A} d="M44 42 Q52 32 60 42Z" opacity=".85"/>
<path ${A} d="M40 46 Q36 60 40 74" fill="none" stroke-width="2.5" opacity=".8"/>
${eye(67, 56, 3)}${smile(74, 64, 2.4)}${hl(52, 50, 8, 3, -10)}` });

def({ id: 'car', n: ['toy car', '玩具車', 'ミニカー'], pl: 'toy cars', counter: { zh: '台', ja: 'だい' }, cats: ['toy', 'ground', 'shelf', 'table'], envs: ALL, size: .066,
  colors: ['red', 'blue', 'yellow', 'green'], svg: `
<path ${M} d="M12 78 L12 64 Q14 56 24 56 L32 56 L40 40 Q42 36 48 36 L66 36 Q72 36 74 42 L80 56 Q90 57 90 66 L90 78Z"/>
<path ${P('#BFE3F7')} d="M44 42 L56 42 L56 55 L38 55Z M61 42 L68 42 L73 55 L61 55Z"/>
<circle ${P('#55506A')} cx="30" cy="80" r="10"/><circle fill="#C9C7D6" cx="30" cy="80" r="4"/>
<circle ${P('#55506A')} cx="72" cy="80" r="10"/><circle fill="#C9C7D6" cx="72" cy="80" r="4"/>
<circle fill="#FFE9A0" cx="86" cy="64" r="3"/>` });

def({ id: 'butterfly', n: ['butterfly', '蝴蝶', 'ちょうちょ'], pl: 'butterflies', counter: { zh: '隻', ja: 'ひき' }, cats: ['animal', 'sky', 'ground', 'sill'], envs: ['beach', 'restaurant'], size: .05,
  colors: ['pink', 'blue', 'yellow', 'orange'], accent: 'white', shadow: false, svg: `
<path ${M} d="M48 50 Q20 14 12 36 Q8 56 46 56Z"/><path ${M} d="M52 50 Q80 14 88 36 Q92 56 54 56Z"/>
<path ${M} d="M47 58 Q24 62 26 78 Q34 88 48 64Z"/><path ${M} d="M53 58 Q76 62 74 78 Q66 88 52 64Z"/>
<circle ${A} cx="28" cy="38" r="5"/><circle ${A} cx="72" cy="38" r="5"/>
<ellipse ${P('#55506A')} cx="50" cy="58" rx="4" ry="16"/>
<path d="M48 43 Q44 32 40 30 M52 43 Q56 32 60 30" fill="none" stroke="#55506A" stroke-width="2"/>` });

def({ id: 'snail', n: ['snail', '蝸牛', 'かたつむり'], pl: 'snails', counter: A_, cats: ['animal', 'ground', 'sill'], envs: ['restaurant', 'beach'], size: .05, svg: `
<path ${P('#E9D7A6')} d="M12 88 Q16 76 30 78 L70 80 Q78 80 78 68 L82 54 Q86 50 88 56 L86 84 Q82 90 70 90Z"/>
<path d="M80 56 L76 42 M86 56 L90 42" stroke="#B9A574" stroke-width="2.4" fill="none"/><circle fill="${INK}" cx="76" cy="41" r="2.4"/><circle fill="${INK}" cx="90" cy="41" r="2.4"/>
<circle ${P('#D9874E')} cx="46" cy="62" r="24"/>
<path d="M46 62 m0 0 a5 5 0 1 1 5 5 a11 11 0 1 1 -11 -11 a17 17 0 1 1 17 17" fill="none" stroke="#A85A30" stroke-width="2.6"/>
${smile(83, 66, 2.2)}` });

def({ id: 'frog', n: ['frog', '青蛙', 'かえる'], pl: 'frogs', counter: A_, cats: ['animal', 'ground', 'water'], envs: ['beach', 'restaurant'], size: .056, svg: `
<ellipse ${P('#7DBE6A')} cx="50" cy="72" rx="30" ry="19"/>
<ellipse ${P('#6AAA58')} cx="24" cy="88" rx="11" ry="5"/><ellipse ${P('#6AAA58')} cx="76" cy="88" rx="11" ry="5"/>
<circle ${P('#7DBE6A')} cx="34" cy="50" r="11"/><circle ${P('#7DBE6A')} cx="66" cy="50" r="11"/>
<circle fill="#fff" cx="34" cy="49" r="6.5"/><circle fill="#fff" cx="66" cy="49" r="6.5"/>${eye(34, 50, 3.4)}${eye(66, 50, 3.4)}
<ellipse fill="#E7F5C8" cx="50" cy="78" rx="17" ry="9"/>
<path d="M36 66 Q50 76 64 66" fill="none" stroke="${INK}" stroke-width="2"/>${cheek(28, 64)}${cheek(72, 64)}` });

def({ id: 'banana', n: ['banana', '香蕉', 'バナナ'], pl: 'bananas', counter: { zh: '根', ja: 'ほん' }, cats: ['food', 'fruit', 'table', 'shelf', 'ground'], envs: ALL, size: .056, svg: `
<path ${P('#FFD55A')} d="M14 50 Q16 86 52 86 Q80 84 88 60 Q86 56 82 60 Q72 74 52 72 Q28 70 22 48Z"/>
<path d="M18 50 Q24 76 52 78" fill="none" stroke="#E0A92A" stroke-width="2"/>
<path ${P('#8A6A3C')} d="M14 50 L16 42 L22 44 L22 48Z"/>` });

def({ id: 'orange', n: ['orange', '柳丁', 'みかん'], pl: 'oranges', counter: { zh: '顆', ja: 'こ' }, cats: ['food', 'fruit', 'table', 'shelf', 'ground'], envs: ALL, size: .046, svg: `
<circle ${P('#FF9A3A')} cx="50" cy="60" r="29"/>
<path ${P('#6FB85C')} d="M50 32 Q62 18 74 26 Q62 38 50 32Z"/>
<circle fill="#8A5A3C" cx="50" cy="32" r="2.5"/>
<g fill="#E07A20" opacity=".5"><circle cx="38" cy="66" r="1.4"/><circle cx="60" cy="72" r="1.4"/><circle cx="64" cy="54" r="1.4"/><circle cx="46" cy="78" r="1.4"/></g>
${hl(38, 48, 7, 4)}` });

def({ id: 'sunglasses', n: ['sunglasses', '太陽眼鏡', 'サングラス'], pl: 'sunglasses', counter: { zh: '副', ja: 'こ' }, cats: ['thing', 'ground', 'table'], envs: ['beach', 'restaurant'], size: .058,
  colors: ['red', 'blue', 'yellow', 'pink'], svg: `
<path ${M} d="M8 58 L14 52 L86 52 L92 58" fill="none" stroke-width="4"/>
<path ${M} d="M12 56 L46 56 Q46 82 30 82 Q12 82 12 56Z M54 56 L88 56 Q88 82 72 82 Q54 82 54 56Z"/>
<path fill="#4A4458" d="M16 60 L42 60 Q42 78 30 78 Q16 78 16 60Z M58 60 L84 60 Q84 78 72 78 Q58 78 58 60Z"/>
<path d="M22 64 L28 70 M64 64 L70 70" stroke="#fff" stroke-width="2.4" opacity=".6"/>` });

def({ id: 'icecream', n: ['ice cream', '冰淇淋', 'アイスクリーム'], pl: 'ice creams', counter: { zh: '支', ja: 'こ' }, cats: ['food', 'table', 'ground'], envs: ['beach', 'restaurant'], size: .045,
  colors: ['pink', 'white', 'brown', 'green'], svg: `
<path ${P('#E8B26A')} d="M32 50 L68 50 L50 94Z"/>
<path d="M38 58 L58 78 M62 58 L44 82 M46 54 L64 64" stroke="#C08A4A" stroke-width="1.6" fill="none"/>
<path ${M} d="M28 52 Q22 40 32 32 Q34 16 50 14 Q66 16 68 32 Q78 40 72 52 Q62 58 50 54 Q38 58 28 52Z"/>
<circle fill="#E85A5A" cx="54" cy="16" r="5" stroke="#A8383F"/>${hl(40, 30, 6, 3)}` });

// ───────────── Dim sum restaurant ─────────────
const R = ['restaurant'];
def({ id: 'dumpling', n: ['dumpling', '餃子', 'ぎょうざ'], pl: 'dumplings', counter: G_, cats: ['food', 'table'], envs: R, size: .05, svg: `
<path ${P('#FBEBD0')} d="M10 70 Q14 34 50 32 Q86 34 90 70 Q50 86 10 70Z"/>
<path d="M22 50 Q26 56 30 46 Q34 54 40 42 Q44 52 50 40 Q56 52 60 42 Q66 54 70 46 Q74 56 78 50" fill="none" stroke="#D9BE94" stroke-width="2.2"/>
<path ${P('#E8C890')} d="M16 72 Q50 84 84 72 Q80 80 50 82 Q20 80 16 72Z"/>${shut(42, 64)}${shut(58, 64)}${cheek(36, 68)}${cheek(64, 68)}` });

def({ id: 'bao', n: ['bun', '包子', 'にくまん'], pl: 'buns', counter: G_, cats: ['food', 'table'], envs: R, size: .052, svg: `
<path ${P('#FFF7EA')} d="M12 78 Q10 40 50 36 Q90 40 88 78 Q50 90 12 78Z"/>
<path d="M50 38 Q40 46 34 54 M50 38 Q46 48 44 56 M50 38 Q54 48 56 56 M50 38 Q60 46 66 54" fill="none" stroke="#E2D2B8" stroke-width="2"/>
<circle fill="#E85A5A" cx="50" cy="40" r="3.4"/>${eye(40, 66, 2.4)}${eye(60, 66, 2.4)}${smile(50, 71, 2.6)}${cheek(32, 72)}${cheek(68, 72)}` });

def({ id: 'steamer', n: ['steamer basket', '蒸籠', 'せいろ'], pl: 'steamer baskets', counter: { zh: '籠', ja: 'こ' }, cats: ['thing', 'table', 'shelf'], envs: R, size: .07, svg: `
<path ${P('#D9B276')} d="M12 50 L88 50 L88 84 Q50 96 12 84Z"/>
<path d="M12 62 Q50 72 88 62 M12 74 Q50 84 88 74" fill="none" stroke="#B08A50" stroke-width="2.2"/>
<ellipse ${P('#E8C890')} cx="50" cy="48" rx="40" ry="11"/>
<path ${P('#D9B276')} d="M14 44 Q14 30 50 28 Q86 30 86 44 Q50 54 14 44Z"/>
<path d="M28 34 L30 46 M44 30 L44 48 M58 30 L58 48 M72 34 L70 46" stroke="#B08A50" stroke-width="1.8" fill="none"/>
<path d="M36 22 Q32 14 38 8 M54 20 Q50 12 56 4 M66 22 Q62 14 68 8" stroke="#fff" stroke-width="3" opacity=".7" fill="none"/>` });

def({ id: 'teapot', n: ['teapot', '茶壺', 'きゅうす'], pl: 'teapots', counter: { zh: '個', ja: 'こ' }, cats: ['thing', 'table', 'shelf'], envs: R, size: .068,
  colors: ['white', 'blue', 'brown', 'green'], accent: 'blue', svg: `
<path ${M} d="M74 56 Q86 50 92 36 L96 40 Q92 60 76 72Z"/>
<path ${M} d="M26 52 Q8 52 12 66 Q16 76 28 74" fill="none" stroke-width="5"/>
<path ${M} d="M24 56 Q24 36 50 36 Q76 36 76 56 Q76 88 50 88 Q24 88 24 56Z"/>
<path ${A} d="M26 62 Q50 70 74 62" fill="none" stroke-width="3"/>
<ellipse ${M} cx="50" cy="36" rx="17" ry="5"/><circle ${M} cx="50" cy="29" r="4.5"/>${hl(36, 52, 4, 8, 10)}` });

def({ id: 'teacup', n: ['teacup', '茶杯', 'ゆのみ'], pl: 'teacups', counter: { zh: '個', ja: 'こ' }, cats: ['thing', 'table', 'shelf'], envs: R, size: .04, svg: `
<path ${P('#FFFFFF')} d="M22 48 L78 48 Q76 86 50 88 Q24 86 22 48Z"/>
<path d="M24 58 Q50 64 76 58" fill="none" stroke="#4A86E8" stroke-width="3"/>
<ellipse fill="#C9A060" stroke="#9A7840" cx="50" cy="48" rx="28" ry="6"/>
<path d="M40 40 Q36 32 42 26 M58 40 Q54 32 60 26" stroke="#fff" stroke-width="2.6" opacity=".8" fill="none"/>` });

def({ id: 'chopsticks', n: ['chopsticks', '筷子', 'おはし'], pl: 'pairs of chopsticks', counter: { zh: '雙', ja: 'ぜん' }, cats: ['thing', 'table'], envs: R, size: .065,
  hit: { cx: .5, cy: .55, rx: .42, ry: .3 }, svg: `
<path d="M14 82 L86 44 M18 90 L90 54" stroke="#A9744F" stroke-width="5" fill="none"/>
<path d="M74 50 L86 44 M78 60 L90 54" stroke="#E85A5A" stroke-width="6" fill="none"/>` });

def({ id: 'bowl', n: ['bowl', '碗', 'おちゃわん'], pl: 'bowls', counter: { zh: '個', ja: 'こ' }, cats: ['thing', 'food', 'table', 'shelf'], envs: R, size: .055,
  colors: ['white', 'blue', 'red'], accent: 'blue', svg: `
<path ${P('#FFFFFF')} d="M22 52 Q50 30 78 52Z"/>
<path ${M} d="M12 52 L88 52 Q86 84 50 86 Q14 84 12 52Z"/>
<path ${A} d="M18 62 Q50 70 82 62" fill="none" stroke-width="3"/>
<rect ${M} x="38" y="84" width="24" height="6" rx="2"/>` });

def({ id: 'eggtart', n: ['egg tart', '蛋塔', 'エッグタルト'], pl: 'egg tarts', counter: G_, cats: ['food', 'table'], envs: R, size: .048, svg: `
<path ${P('#E8B060')} d="M10 58 L20 84 Q50 92 80 84 L90 58Z"/>
<path d="M22 62 L28 82 M36 64 L38 86 M50 64 L50 87 M64 64 L62 86 M78 62 L72 82" stroke="#C88A3A" stroke-width="1.8" fill="none"/>
<ellipse ${P('#FFD84A')} cx="50" cy="58" rx="38" ry="12"/>
<ellipse fill="#FFE98A" cx="42" cy="55" rx="14" ry="4"/><ellipse fill="#E0A030" opacity=".45" cx="62" cy="60" rx="6" ry="2.5"/>` });

def({ id: 'hargow', n: ['shrimp dumpling', '蝦餃', 'えびぎょうざ'], pl: 'shrimp dumplings', counter: G_, cats: ['food', 'table'], envs: R, size: .046, svg: `
<path ${P('#F5EEE8')} d="M14 78 Q12 36 50 30 Q88 36 86 78 Q50 88 14 78Z" opacity=".95"/>
<path fill="#FFA98A" opacity=".75" d="M30 68 Q34 48 54 48 Q70 50 70 66 Q60 58 50 62 Q40 66 30 68Z"/>
<path d="M50 30 Q40 40 36 52 M50 30 Q56 40 60 50 M50 30 Q66 36 72 46" fill="none" stroke="#DCCFC4" stroke-width="2"/>${hl(32, 50, 4, 8, 20)}` });

def({ id: 'siumai', n: ['siu mai', '燒賣', 'シューマイ'], pl: 'siu mai', counter: G_, cats: ['food', 'table'], envs: R, size: .044, svg: `
<path ${P('#F7D673')} d="M22 40 Q50 30 78 40 L74 84 Q50 92 26 84Z"/>
<path d="M26 50 Q50 58 74 50" fill="none" stroke="#D9B04A" stroke-width="2"/>
<ellipse ${P('#E8A47A')} cx="50" cy="40" rx="25" ry="7"/>
<circle ${P('#FF8A3A')} cx="50" cy="38" r="5"/>${eye(42, 66, 2.2)}${eye(58, 66, 2.2)}${smile(50, 71, 2.4)}` });

def({ id: 'springroll', n: ['spring roll', '春捲', 'はるまき'], pl: 'spring rolls', counter: { zh: '條', ja: 'ほん' }, cats: ['food', 'table'], envs: R, size: .056, svg: `
<g transform="rotate(-12 50 70)"><rect ${P('#E8A048')} x="10" y="62" width="76" height="20" rx="10"/><path d="M26 64 L30 80 M46 64 L50 80 M66 64 L70 80" stroke="#C07A28" stroke-width="2"/></g>
<g transform="rotate(8 50 60)"><rect ${P('#F0B45A')} x="16" y="44" width="72" height="20" rx="10"/><path d="M32 46 L36 62 M52 46 L56 62 M72 46 L76 62" stroke="#C88A38" stroke-width="2"/></g>` });

def({ id: 'mooncake', n: ['mooncake', '月餅', 'げっぺい'], pl: 'mooncakes', counter: G_, cats: ['food', 'table', 'shelf'], envs: R, size: .05, svg: `
<path ${P('#C88A48')} d="M14 58 L14 74 Q50 92 86 74 L86 58Z"/>
<ellipse ${P('#D99A58')} cx="50" cy="58" rx="36" ry="15"/>
<ellipse cx="50" cy="58" rx="24" ry="9" fill="none" stroke="#A86A30" stroke-width="2"/>
<path d="M42 58 Q50 52 58 58 Q50 64 42 58Z" fill="none" stroke="#A86A30" stroke-width="2"/>` });

def({ id: 'spoon', n: ['spoon', '湯匙', 'れんげ'], pl: 'spoons', counter: { zh: '支', ja: 'ほん' }, cats: ['thing', 'table'], envs: R, size: .048,
  hit: { cx: .5, cy: .6, rx: .4, ry: .3 }, svg: `
<path ${P('#FFFFFF')} d="M12 76 Q12 58 34 58 Q50 58 54 66 L88 56 Q92 60 88 64 L56 76 Q50 86 32 86 Q12 86 12 76Z"/>
<path d="M18 72 Q28 66 44 70" stroke="#4A86E8" stroke-width="2" fill="none"/>` });

def({ id: 'chili', n: ['chili jar', '辣椒醬', 'ラーゆ'], pl: 'chili jars', counter: { zh: '罐', ja: 'こ' }, cats: ['thing', 'table', 'shelf'], envs: R, size: .04, svg: `
<rect ${P('#E8E4F0')} x="28" y="36" width="44" height="54" rx="10" opacity=".95"/>
<rect fill="#E04A3A" x="31" y="50" width="38" height="37" rx="8"/>
<rect ${P('#FFC94A')} x="30" y="26" width="40" height="12" rx="4"/>
<path d="M44 58 Q50 54 54 62 Q50 70 44 66Z" fill="#7DBE6A"/>${hl(36, 46, 2.5, 6, 0)}` });

// ───────────── Beach ─────────────
const BCH = ['beach'];
def({ id: 'shell', n: ['shell', '貝殼', 'かいがら'], pl: 'shells', counter: { zh: '個', ja: 'こ' }, cats: ['sea', 'ground', 'shelf'], envs: ['beach', 'restaurant'], size: .045, svg: `
<path ${P('#FFB8A0')} d="M50 88 L14 56 Q12 28 50 22 Q88 28 86 56Z"/>
<path d="M50 88 L26 34 M50 88 L40 26 M50 88 L60 26 M50 88 L74 34" stroke="#E08A72" stroke-width="2" fill="none"/>
<path ${P('#FFC8B2')} d="M40 88 L60 88 L56 80 L44 80Z"/>${hl(40, 38, 6, 3)}` });

def({ id: 'starfish', n: ['starfish', '海星', 'ヒトデ'], pl: 'starfish', counter: A_, cats: ['animal', 'sea', 'ground', 'water'], envs: BCH, size: .052, svg: `
<path ${P('#FF8A5A')} d="M50 14 Q56 38 60 42 Q84 40 90 46 Q72 58 68 64 Q76 84 72 90 Q56 76 50 74 Q44 76 28 90 Q24 84 32 64 Q28 58 10 46 Q16 40 40 42 Q44 38 50 14Z"/>
<g fill="#FFC08A"><circle cx="50" cy="30" r="2"/><circle cx="76" cy="47" r="2"/><circle cx="66" cy="78" r="2"/><circle cx="34" cy="78" r="2"/><circle cx="24" cy="47" r="2"/></g>
${eye(44, 54, 2.4)}${eye(56, 54, 2.4)}${smile(50, 60, 2.6)}` });

def({ id: 'crab', n: ['crab', '螃蟹', 'カニ'], pl: 'crabs', counter: A_, cats: ['animal', 'sea', 'ground', 'water'], envs: ['beach', 'hokkaido'], size: .06, svg: `
<path d="M24 74 L10 84 M28 80 L18 92 M76 74 L90 84 M72 80 L82 92" stroke="#C8423A" stroke-width="4" fill="none"/>
<path ${P('#E85A4A')} d="M20 50 Q8 40 14 28 Q20 38 28 36 Q22 30 26 22 Q36 34 30 50Z"/>
<path ${P('#E85A4A')} d="M80 50 Q92 40 86 28 Q80 38 72 36 Q78 30 74 22 Q64 34 70 50Z"/>
<ellipse ${P('#F06A5A')} cx="50" cy="68" rx="28" ry="18"/>
<path d="M42 52 L40 42 M58 52 L60 42" stroke="#C8423A" stroke-width="3"/>
<circle fill="#fff" cx="40" cy="40" r="5"/><circle fill="#fff" cx="60" cy="40" r="5"/>${eye(40, 40, 2.6)}${eye(60, 40, 2.6)}${smile(50, 70, 3)}${cheek(38, 68)}${cheek(62, 68)}` });

def({ id: 'bucket', n: ['bucket', '水桶', 'バケツ'], pl: 'buckets', counter: G_, cats: ['toy', 'ground'], envs: ['beach', 'hokkaido'], size: .058,
  colors: ['red', 'blue', 'yellow', 'green'], accent: 'yellow', svg: `
<path d="M24 46 Q50 6 76 46" fill="none" stroke="#8B7A90" stroke-width="3"/>
<path ${M} d="M22 44 L78 44 L70 90 L30 90Z"/>
<ellipse ${M} cx="50" cy="44" rx="28" ry="6"/>
<path ${A} d="M24 58 L76 58 L75 66 L25 66Z" stroke="none"/>${hl(32, 66, 3, 10, 5)}` });

def({ id: 'spade', n: ['spade', '小鏟子', 'スコップ'], pl: 'spades', counter: { zh: '把', ja: 'ほん' }, cats: ['toy', 'ground'], envs: ['beach', 'hokkaido'], size: .055, svg: `
<path d="M50 10 L50 58" stroke="#FFC94A" stroke-width="7" fill="none"/><path d="M50 10 L50 58" stroke="#C08A1E" stroke-width="1.5" fill="none" opacity=".4"/>
<rect ${P('#FFC94A')} x="40" y="6" width="20" height="8" rx="4"/>
<path ${P('#4A86E8')} d="M32 56 L68 56 L66 76 Q50 94 34 76Z"/>` });

def({ id: 'sandcastle', n: ['sandcastle', '沙堡', 'すなのおしろ'], pl: 'sandcastles', counter: G_, cats: ['toy', 'ground'], envs: BCH, size: .08, svg: `
<path d="M50 14 L50 30" stroke="#8B7A90" stroke-width="2"/><path fill="#E85A5A" d="M50 14 L64 18 L50 23Z"/>
<path ${P('#EBC688')} d="M8 92 L8 60 L16 60 L16 54 L24 54 L24 60 L34 60 L34 40 L40 40 L40 34 L46 34 L46 40 L54 40 L54 34 L60 34 L60 40 L66 40 L66 60 L76 60 L76 54 L84 54 L84 60 L92 60 L92 92Z"/>
<path ${P('#C89A5A')} d="M44 92 L44 76 Q50 68 56 76 L56 92Z"/>
<g fill="#D9AE6E"><circle cx="20" cy="76" r="2"/><circle cx="78" cy="80" r="2"/><circle cx="48" cy="54" r="2"/></g>` });

def({ id: 'seagull', n: ['seagull', '海鷗', 'カモメ'], pl: 'seagulls', counter: B_, cats: ['animal', 'bird', 'sky', 'ground', 'water', 'roof'], envs: ['beach', 'hokkaido'], size: .06, shadow: false, svg: `
<path ${P('#FFFFFF')} d="M18 64 Q22 48 46 48 Q70 46 78 58 Q70 74 46 76 Q26 76 18 64Z"/>
<path ${P('#B9C2D0')} d="M30 58 Q46 40 66 56 Q50 64 30 58Z"/>
<path fill="#55506A" d="M18 64 L8 56 L12 68Z"/>
<circle ${P('#FFFFFF')} cx="72" cy="46" r="11"/>
<path ${P('#FFC94A')} d="M81 46 L94 49 L81 52Z"/>${eye(74, 43, 2.3)}
<path d="M42 76 L40 88 M52 76 L54 88" stroke="#FF9A3A" stroke-width="2.4" fill="none"/>` });

def({ id: 'boat', n: ['sailboat', '帆船', 'ヨット'], pl: 'sailboats', counter: { zh: '艘', ja: 'そう' }, cats: ['thing', 'water'], envs: ['beach', 'hokkaido'], size: .09,
  colors: ['red', 'blue', 'yellow', 'green'], shadow: false, svg: `
<path d="M50 10 L50 74" stroke="#6E4A30" stroke-width="3"/>
<path ${P('#FFFFFF')} d="M53 12 Q80 40 80 68 L53 68Z"/>
<path ${P('#F7F0E2')} d="M47 22 Q26 48 22 68 L47 68Z"/>
<path ${M} d="M8 72 L92 72 Q86 90 70 92 L30 92 Q14 90 8 72Z"/>
<path fill="#4FC1C9" opacity=".5" d="M2 92 Q20 86 38 92 Q56 98 74 92 Q88 86 98 92 L98 98 L2 98Z"/>` });

def({ id: 'flipflop', n: ['flip-flop', '拖鞋', 'ビーチサンダル'], pl: 'flip-flops', counter: { zh: '隻', ja: 'こ' }, cats: ['thing', 'ground'], envs: BCH, size: .05,
  colors: ['pink', 'blue', 'yellow', 'green'], accent: 'white', svg: `
<ellipse ${M} cx="50" cy="56" rx="21" ry="36" transform="rotate(-14 50 56)"/>
<ellipse ${A} cx="50" cy="56" rx="13" ry="28" transform="rotate(-14 50 56)" opacity=".35" stroke="none"/>
<path ${A} d="M30 54 Q40 40 46 30 Q54 40 66 50" fill="none" stroke-width="5"/><circle ${A} cx="46" cy="30" r="3.5"/>` });

def({ id: 'watermelon', n: ['watermelon', '西瓜', 'すいか'], pl: 'watermelon slices', counter: { zh: '片', ja: 'こ' }, cats: ['food', 'fruit', 'table', 'ground'], envs: ['beach', 'restaurant'], size: .058, svg: `
<path ${P('#6FB85C')} d="M8 46 L92 46 Q88 92 50 92 Q12 92 8 46Z"/>
<path fill="#F7F3EA" d="M14 46 L86 46 Q82 84 50 84 Q18 84 14 46Z"/>
<path fill="#FF6A6A" d="M18 46 L82 46 Q78 78 50 78 Q22 78 18 46Z"/>
<g fill="#3A3350"><ellipse cx="36" cy="56" rx="2" ry="3"/><ellipse cx="50" cy="64" rx="2" ry="3"/><ellipse cx="64" cy="56" rx="2" ry="3"/><ellipse cx="44" cy="52" rx="2" ry="3"/><ellipse cx="58" cy="68" rx="2" ry="3"/></g>` });

def({ id: 'turtle', n: ['turtle', '烏龜', 'カメ'], pl: 'turtles', counter: A_, cats: ['animal', 'sea', 'ground', 'water'], envs: BCH, size: .068, svg: `
<ellipse ${P('#9CD07A')} cx="24" cy="86" rx="8" ry="5"/><ellipse ${P('#9CD07A')} cx="70" cy="86" rx="8" ry="5"/>
<circle ${P('#9CD07A')} cx="84" cy="66" r="11"/>${eye(87, 63, 2.4)}${smile(88, 70, 2.2)}
<path ${P('#5FA05A')} d="M14 80 Q14 42 48 40 Q80 42 80 80Z"/>
<path d="M30 80 L34 58 L48 50 L62 58 L66 80 M34 58 L20 66 M62 58 L76 66 M48 50 L48 42" fill="none" stroke="#3F7A3A" stroke-width="2.2"/>
<path ${P('#C9A060')} d="M12 80 L82 80 Q82 86 76 86 L18 86 Q12 86 12 80Z"/>` });

def({ id: 'lifebuoy', n: ['swim ring', '游泳圈', 'うきわ'], pl: 'swim rings', counter: G_, cats: ['toy', 'water', 'ground'], envs: BCH, size: .062, svg: `
<circle cx="50" cy="60" r="30" fill="#F7F3EA" stroke="#B9AFA5" stroke-width="2.4"/>
<path fill="#E85A5A" d="M50 30 A30 30 0 0 1 80 60 L64 60 A14 14 0 0 0 50 46Z M50 90 A30 30 0 0 1 20 60 L36 60 A14 14 0 0 0 50 74Z"/>
<circle cx="50" cy="60" r="14" fill="none" stroke="#B9AFA5" stroke-width="2.4"/>${hl(34, 46, 6, 3)}` });

def({ id: 'octopus', n: ['octopus', '章魚', 'タコ'], pl: 'octopuses', counter: A_, cats: ['animal', 'sea', 'water'], envs: BCH, size: .062, shadow: false, svg: `
<path ${P('#D987C8')} d="M22 60 Q10 84 18 90 Q24 80 30 72 Q30 88 38 92 Q42 80 44 74 Q48 90 56 92 Q58 80 58 74 Q64 88 72 90 Q74 78 70 72 Q80 84 86 82 Q84 70 78 60Z"/>
<path ${P('#E39AD4')} d="M20 60 Q16 16 50 14 Q84 16 80 60 Q50 72 20 60Z"/>
${eye(40, 44, 3)}${eye(60, 44, 3)}<ellipse fill="#C86AB0" cx="50" cy="56" rx="5" ry="4"/>${cheek(32, 52)}${cheek(68, 52)}${hl(36, 26, 8, 4)}` });

// ───────────── Hokkaido village ─────────────
const H = ['hokkaido'];
def({ id: 'snowman', n: ['snowman', '雪人', 'ゆきだるま'], pl: 'snowmen', counter: { zh: '個', ja: 'こ' }, cats: ['thing', 'ground'], envs: H, size: .075, svg: `
<circle ${P('#FFFFFF')} cx="50" cy="70" r="24"/>
<circle ${P('#FFFFFF')} cx="50" cy="34" r="17"/>
<path fill="#E85A5A" stroke="#A8383F" d="M33 46 Q50 54 67 46 L68 52 Q60 56 56 55 L58 66 L50 66 L50 56 Q40 56 32 52Z"/>
<path ${P('#55506A')} d="M34 24 L66 24 L62 20 L60 6 L40 6 L38 20Z"/>
${eye(44, 32)}${eye(56, 32)}<path fill="#FF9A3A" d="M50 37 L60 40 L50 42Z"/>${cheek(39, 39)}${cheek(61, 39)}
<g fill="#55506A"><circle cx="50" cy="66" r="2.4"/><circle cx="50" cy="76" r="2.4"/></g>
<path d="M28 64 L12 54 M72 64 L88 52" stroke="#8A5A3C" stroke-width="3" fill="none"/>` });

def({ id: 'fox', n: ['fox', '狐狸', 'キツネ'], pl: 'foxes', counter: A_, cats: ['animal', 'ground', 'ice'], envs: H, size: .075, svg: `
<path ${P('#F08A3A')} d="M66 82 Q96 84 92 56 Q90 46 82 52 Q86 70 64 72Z"/><path fill="#FFF7EA" d="M92 56 Q90 46 82 52 Q86 58 86 64 Q92 62 92 56Z"/>
<ellipse ${P('#F08A3A')} cx="50" cy="74" rx="20" ry="16"/>
<path fill="#FFF7EA" d="M42 62 Q50 92 58 62Z"/>
<path ${P('#F08A3A')} d="M30 36 L26 12 L44 26Z"/><path ${P('#F08A3A')} d="M70 36 L74 12 L56 26Z"/>
<path ${P('#F08A3A')} d="M28 34 Q30 22 50 22 Q70 22 72 34 Q72 48 50 58 Q28 48 28 34Z"/>
<path fill="#FFF7EA" d="M30 40 Q40 42 50 58 Q60 42 70 40 Q70 48 50 58 Q30 48 30 40Z"/>
${eye(41, 37)}${eye(59, 37)}<circle fill="${INK}" cx="50" cy="51" r="2.8"/>
<ellipse ${P('#55506A')} cx="42" cy="90" rx="5" ry="3.5"/><ellipse ${P('#55506A')} cx="58" cy="90" rx="5" ry="3.5"/>` });

def({ id: 'crane', n: ['crane', '丹頂鶴', 'タンチョウ'], pl: 'cranes', counter: B_, cats: ['animal', 'bird', 'ground', 'ice', 'water'], envs: H, size: .07, svg: `
<path d="M44 66 L42 92 M54 66 L56 92" stroke="#55506A" stroke-width="2.4" fill="none"/>
<path ${P('#FFFFFF')} d="M22 56 Q24 40 46 40 Q66 42 68 54 Q60 68 40 68 Q26 68 22 56Z"/>
<path fill="#3A3350" d="M22 56 Q16 60 14 68 Q24 66 30 62Z"/>
<path d="M62 46 Q72 34 68 18" fill="none" stroke="#3A3350" stroke-width="5"/>
<circle ${P('#FFFFFF')} cx="68" cy="16" r="7"/><circle fill="#E83A3A" cx="68" cy="11" r="3.4"/>
<path fill="#B9AF8A" d="M74 16 L88 20 L74 19Z" stroke="#8A8060"/>${eye(70, 15, 1.8)}` });

def({ id: 'mitten', n: ['mitten', '手套', 'てぶくろ'], pl: 'mittens', counter: { zh: '隻', ja: 'こ' }, cats: ['thing', 'ground', 'sill', 'shelf'], envs: H, size: .048,
  colors: ['red', 'blue', 'green', 'yellow'], accent: 'white', svg: `
<path ${M} d="M30 84 L28 40 Q28 16 50 16 Q70 16 70 38 L70 50 Q84 42 86 54 Q86 64 70 72 L70 84Z"/>
<rect ${A} x="26" y="80" width="48" height="12" rx="5"/>
<path ${A} d="M34 48 L42 44 L50 48 L58 44 L64 48" fill="none" stroke-width="2.5" opacity=".9"/>` });

def({ id: 'sled', n: ['sled', '雪橇', 'そり'], pl: 'sleds', counter: { zh: '台', ja: 'だい' }, cats: ['toy', 'ground', 'ice'], envs: H, size: .08, svg: `
<path d="M10 82 L86 82 Q96 82 94 72" fill="none" stroke="#8A8AA0" stroke-width="4"/>
<path d="M24 82 L26 68 M70 82 L68 68" stroke="#8A8AA0" stroke-width="4"/>
<path ${P('#E85A5A')} d="M12 56 L84 56 Q90 56 90 62 L88 70 L14 70 Q10 70 10 64Z"/>
<path d="M30 58 L30 68 M50 58 L50 68 M70 58 L70 68" stroke="#A8383F" stroke-width="2"/>` });

def({ id: 'owl', n: ['owl', '貓頭鷹', 'フクロウ'], pl: 'owls', counter: B_, cats: ['animal', 'bird', 'roof', 'ground', 'sill'], envs: H, size: .056, svg: `
<path ${P('#A9845C')} d="M22 80 Q18 40 30 24 L34 32 Q50 24 66 32 L70 24 Q82 40 78 80 Q50 96 22 80Z"/>
<path fill="#E9D7B4" d="M34 60 Q50 54 66 60 Q66 84 50 88 Q34 84 34 60Z"/>
<circle fill="#FFF7EA" cx="39" cy="46" r="10"/><circle fill="#FFF7EA" cx="61" cy="46" r="10"/>${eye(39, 46, 4)}${eye(61, 46, 4)}
<path fill="#FFA94A" d="M46 52 L54 52 L50 60Z"/>
<path d="M42 70 L46 74 L50 70 L54 74 L58 70" fill="none" stroke="#C9AE84" stroke-width="2"/>` });

def({ id: 'rabbit', n: ['rabbit', '兔子', 'うさぎ'], pl: 'rabbits', counter: { zh: '隻', ja: 'わ' }, cats: ['animal', 'ground', 'ice'], envs: ['hokkaido', 'restaurant'], size: .06, svg: `
<ellipse ${P('#FFFFFF')} cx="38" cy="18" rx="7" ry="18" transform="rotate(-10 38 18)"/><ellipse ${P('#FFFFFF')} cx="60" cy="18" rx="7" ry="18" transform="rotate(10 60 18)"/>
<ellipse fill="#FFC0D0" cx="38" cy="20" rx="3" ry="11" transform="rotate(-10 38 20)"/><ellipse fill="#FFC0D0" cx="60" cy="20" rx="3" ry="11" transform="rotate(10 60 20)"/>
<ellipse ${P('#FFFFFF')} cx="50" cy="74" rx="24" ry="18"/>
<circle ${P('#FFFFFF')} cx="50" cy="48" r="17"/>
${eye(43, 46)}${eye(57, 46)}<path fill="#FF8FA0" d="M48 52 L52 52 L50 54.5Z"/>${cheek(38, 54)}${cheek(62, 54)}
<circle ${P('#FFFFFF')} cx="76" cy="80" r="6"/>` });

def({ id: 'corn', n: ['corn', '玉米', 'とうもろこし'], pl: 'corn cobs', counter: { zh: '根', ja: 'ほん' }, cats: ['food', 'table', 'ground', 'shelf'], envs: ['hokkaido', 'restaurant'], size: .05, svg: `
<path ${P('#FFD84A')} d="M50 12 Q66 16 66 46 Q66 80 50 90 Q34 80 34 46 Q34 16 50 12Z"/>
<g fill="#F0B830" opacity=".7"><circle cx="44" cy="30" r="3"/><circle cx="56" cy="30" r="3"/><circle cx="44" cy="44" r="3"/><circle cx="56" cy="44" r="3"/><circle cx="50" cy="37" r="3"/><circle cx="50" cy="51" r="3"/><circle cx="44" cy="58" r="3"/><circle cx="56" cy="58" r="3"/></g>
<path ${P('#7DBE6A')} d="M50 92 Q24 80 22 46 Q32 60 42 70Z"/><path ${P('#8ACA74')} d="M50 92 Q76 80 78 50 Q68 62 58 70Z"/>` });

def({ id: 'ramen', n: ['ramen', '拉麵', 'ラーメン'], pl: 'bowls of ramen', counter: { zh: '碗', ja: 'はい' }, cats: ['food', 'table'], envs: R, size: .062, svg: `
<path d="M62 12 L50 52 M72 14 L56 52" stroke="#A9744F" stroke-width="3"/>
<ellipse fill="#F2C878" cx="50" cy="50" rx="38" ry="10"/>
<path d="M22 50 Q30 44 38 50 Q46 56 54 50 Q62 44 70 50" fill="none" stroke="#E8B050" stroke-width="2"/>
<circle fill="#FFF7EA" cx="34" cy="48" r="6" stroke="#E0C090"/><circle fill="#FFC94A" cx="34" cy="48" r="3"/>
<path fill="#E89A8A" d="M58 44 Q68 42 72 48 Q64 52 58 48Z"/>
<path ${P('#E85A5A')} d="M10 50 L90 50 Q88 86 50 88 Q12 86 10 50Z"/>
<path d="M20 62 L28 60 L30 68 L38 66 M62 66 L70 68 L72 60 L80 62" fill="none" stroke="#FFF7EA" stroke-width="2.2"/>` });

def({ id: 'deer', n: ['deer', '鹿', 'しか'], pl: 'deer', counter: { zh: '隻', ja: 'とう' }, cats: ['animal', 'ground', 'ice'], envs: H, size: .085, svg: `
<path d="M36 70 L34 92 M44 72 L44 92 M62 72 L62 92 M70 70 L72 92" stroke="#8A5A3C" stroke-width="4"/>
<ellipse ${P('#B9824E')} cx="53" cy="64" rx="24" ry="13"/>
<g fill="#FFF4E4"><circle cx="46" cy="60" r="2"/><circle cx="56" cy="58" r="2"/><circle cx="64" cy="62" r="2"/></g>
<path ${P('#B9824E')} d="M30 62 L26 40 L38 40 L40 60Z"/>
<path d="M24 22 L22 8 M24 22 L16 14 M36 22 L38 8 M36 22 L44 14" stroke="#8A5A3C" stroke-width="2.6" fill="none"/>
<ellipse ${P('#C99460')} cx="30" cy="32" rx="10" ry="12"/>
<ellipse ${P('#C99460')} cx="18" cy="26" rx="6" ry="3" transform="rotate(-20 18 26)"/><ellipse ${P('#C99460')} cx="42" cy="26" rx="6" ry="3" transform="rotate(20 42 26)"/>
${eye(26, 31, 2.2)}${eye(34, 31, 2.2)}<circle fill="${INK}" cx="30" cy="40" r="2.2"/>` });

def({ id: 'bear', n: ['bear', '熊', 'くま'], pl: 'bears', counter: { zh: '隻', ja: 'とう' }, cats: ['animal', 'ground'], envs: H, size: .085, svg: `
<ellipse ${P('#8A5A3C')} cx="50" cy="72" rx="28" ry="20"/>
<ellipse ${P('#7A4A30')} cx="32" cy="90" rx="9" ry="5"/><ellipse ${P('#7A4A30')} cx="68" cy="90" rx="9" ry="5"/>
<circle ${P('#8A5A3C')} cx="30" cy="22" r="8"/><circle ${P('#8A5A3C')} cx="70" cy="22" r="8"/>
<circle ${P('#9A6A48')} cx="50" cy="40" r="22"/>
<ellipse fill="#E9C9A0" cx="50" cy="48" rx="10" ry="7"/>
${eye(42, 37)}${eye(58, 37)}<ellipse fill="${INK}" cx="50" cy="45" rx="3.4" ry="2.4"/>${smile(50, 50, 2.6)}${cheek(36, 46)}${cheek(64, 46)}` });

def({ id: 'beanie', n: ['knit hat', '毛線帽', 'ニットぼう'], pl: 'knit hats', counter: { zh: '頂', ja: 'こ' }, cats: ['thing', 'ground', 'sill', 'shelf'], envs: H, size: .05,
  colors: ['red', 'blue', 'green', 'purple'], accent: 'white', svg: `
<circle ${A} cx="50" cy="18" r="9"/>
<path ${M} d="M18 74 Q18 26 50 26 Q82 26 82 74Z"/>
<path ${A} d="M34 34 L34 72 M50 28 L50 72 M66 34 L66 72" fill="none" stroke-width="2" opacity=".5"/>
<rect ${A} x="14" y="70" width="72" height="16" rx="6"/>` });

def({ id: 'boot', n: ['boot', '雪靴', 'ながぐつ'], pl: 'boots', counter: { zh: '隻', ja: 'こ' }, cats: ['thing', 'ground'], envs: ['hokkaido', 'beach'], size: .05,
  colors: ['red', 'yellow', 'blue', 'green'], svg: `
<path ${M} d="M30 14 L62 14 L62 62 Q86 64 88 80 L88 90 L28 90 Z"/>
<path fill="#55506A" stroke="#26222F" d="M26 86 L90 86 L90 92 L26 92Z"/>
<rect fill="#F7F3EA" stroke="#A99F95" x="27" y="10" width="38" height="10" rx="4"/>${hl(38, 40, 3, 12, 0)}` });

def({ id: 'melon', n: ['melon', '哈密瓜', 'メロン'], pl: 'melons', counter: { zh: '顆', ja: 'こ' }, cats: ['food', 'fruit', 'table', 'shelf', 'ground'], envs: ['hokkaido', 'restaurant'], size: .056, svg: `
<path d="M50 36 Q50 22 60 18" stroke="#6E8A3C" stroke-width="4" fill="none"/>
<circle ${P('#B9D48A')} cx="50" cy="62" r="28"/>
<path d="M28 50 Q50 58 72 46 M24 64 Q50 72 76 60 M30 78 Q50 84 70 76 M40 36 Q36 62 44 88 M60 36 Q66 62 58 88" fill="none" stroke="#E9F2D0" stroke-width="2"/>${hl(38, 48, 6, 4)}` });

def({ id: 'seal', n: ['seal', '海豹', 'アザラシ'], pl: 'seals', counter: A_, cats: ['animal', 'sea', 'ice', 'water', 'ground'], envs: ['hokkaido', 'beach'], size: .075, svg: `
<path ${P('#C9CDD8')} d="M10 86 Q8 74 22 74 L30 80Z"/>
<path ${P('#DDE1EA')} d="M16 84 Q20 54 50 50 Q76 48 82 70 Q84 88 66 90 L22 90 Q14 90 16 84Z"/>
<ellipse ${P('#C9CDD8')} cx="56" cy="84" rx="10" ry="5" transform="rotate(-20 56 84)"/>
<circle ${P('#E9ECF2')} cx="66" cy="50" r="18"/>
${eye(60, 47, 3.4)}${eye(74, 47, 3.4)}<ellipse fill="${INK}" cx="68" cy="54" rx="3" ry="2"/>${smile(68, 58, 2.4)}${cheek(58, 56)}${cheek(78, 56)}
<g fill="#A8ADBA" opacity=".6"><circle cx="40" cy="68" r="2"/><circle cx="30" cy="76" r="2"/><circle cx="46" cy="78" r="2"/></g>` });

// Bonus coin for treasure pictures (Phase 2 uses it).
def({ id: 'coin', n: ['golden coin', '金幣', 'きんか'], pl: 'golden coins', counter: { zh: '枚', ja: 'まい' }, cats: ['bonus', 'ground', 'table', 'shelf', 'sill', 'ice', 'roof'], envs: ALL, size: .035, bonus: true, svg: `
<circle ${P('#FFD24A')} cx="50" cy="60" r="28"/><circle cx="50" cy="60" r="20" fill="none" stroke="#E0A92A" stroke-width="2.6"/>
<path d="M50 46 L54 56 L64 56 L56 62 L59 72 L50 66 L41 72 L44 62 L36 56 L46 56Z" fill="#FFF1A8" stroke="#E0A92A" stroke-width="1.6"/>${hl(38, 46, 6, 3)}` });

addMore({ def, P, M, A, MS, eye, shut, cheek, smile, hl, INK });

// Existing objects also live in the Phase 2 environments (and new placement tags).
const MORE_ENVS = {
  cat: ['home', 'park', 'farm', 'station', 'nightmarket'], dog: ['park', 'farm', 'home', 'station'], bird: ['park', 'forest', 'farm', 'station', 'harbour'],
  duck: ['farm', 'park'], ball: ['park', 'home'], apple: ['farm', 'home', 'nightmarket', 'forest'], umbrella: ['station', 'park', 'nightmarket'],
  kite: ['park', 'farm'], balloon: ['park', 'nightmarket', 'home'], book: ['home', 'station', 'park'], teddy: ['home', 'park'],
  flower: ['home', 'park', 'farm', 'forest'], hat: ['park', 'station', 'home', 'farm'], cup: ['home'], fish: ['harbour', 'nightmarket', 'park'],
  car: ['home', 'park'], butterfly: ['park', 'forest', 'farm'], snail: ['forest', 'park', 'farm'], frog: ['forest', 'park', 'farm'],
  banana: ['home', 'nightmarket'], orange: ['home', 'nightmarket'], sunglasses: ['park', 'station', 'harbour'], icecream: ['park', 'nightmarket'],
  dumpling: ['nightmarket'], bao: ['nightmarket', 'station'], teapot: ['home'], teacup: ['home'], chopsticks: ['nightmarket', 'home'],
  bowl: ['home', 'nightmarket'], eggtart: ['nightmarket'], springroll: ['nightmarket'], corn: ['farm', 'nightmarket'], ramen: ['nightmarket'],
  melon: ['farm', 'nightmarket'], watermelon: ['farm', 'nightmarket', 'park'], shell: ['harbour'], starfish: ['harbour'], crab: ['harbour'],
  seagull: ['harbour'], boat: ['harbour', 'park'], turtle: ['harbour', 'park'], octopus: ['harbour'], lifebuoy: ['harbour'], seal: ['harbour'],
  owl: ['forest'], fox: ['forest', 'farm'], deer: ['forest'], rabbit: ['forest', 'farm', 'park', 'home'], bear: ['forest'],
  mitten: ['home'], beanie: ['home'], boot: ['home', 'station', 'farm'], bucket: ['farm', 'park', 'harbour'], spade: ['farm', 'park'], sandcastle: ['park'],
  coin: ['nightmarket', 'station', 'farm', 'forest', 'park', 'home', 'harbour'],
};
const MORE_CATS = {
  fish: ['underwater'], octopus: ['underwater'], crab: ['underwater'], shell: ['underwater'], starfish: ['underwater'], turtle: ['underwater'], seal: ['underwater'],
  bird: ['tree', 'bench'], owl: ['tree'], butterfly: ['tree'], kite: ['tree'], cat: ['bench'], dog: ['bench'], book: ['bench'], hat: ['bench'],
  icecream: ['bench'], teddy: ['bench'], ball: ['bench'], sunglasses: ['bench'], apple: ['bench', 'tree'], banana: ['bench'], balloon: ['bench', 'tree'],
  cup: ['bench'], bao: ['bench'], seagull: ['bench'], umbrella: ['bench'], coin: ['bench', 'tree', 'underwater', 'water'], rabbit: ['bench'],
};
for (const o of O) {
  if (MORE_ENVS[o.id]) o.envs = [...new Set([...o.envs, ...MORE_ENVS[o.id]])];
  if (MORE_CATS[o.id]) o.cats = [...new Set([...o.cats, ...MORE_CATS[o.id]])];
}

// ───────────── write files ─────────────
const objects = [];
for (const o of O) {
  const colorable = !!o.colors;
  const def0 = colorable ? COLORS[o.colors[0]] : null;
  const acc = o.accent ? COLORS[o.accent] : COLORS.white;
  const style = colorable || /class="(a|ms)"/.test(o.svg)
    ? `<style>.m{fill:var(--main,${def0 ? def0.main : '#E85A5A'});stroke:var(--main-dk,${def0 ? def0.dark : '#A8383F'})}.ms{fill:none;stroke:var(--main,${def0 ? def0.main : '#E85A5A'})}.a{fill:var(--accent,${acc.main});stroke:var(--accent-dk,${acc.dark})}</style>` : '';
  const shadow = o.shadow === false ? '' : `<ellipse cx="50" cy="93" rx="30" ry="4.5" fill="#3A3350" opacity=".13"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">${style}${shadow}<g stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${o.svg.trim()}</g></svg>\n`;
  write(`art/objects/${o.id}.svg`, svg);
  const entry = {
    id: o.id,
    art: `art/objects/${o.id}.svg`,
    names: { en: o.n[0], zh: o.n[1], ja: o.n[2] },
    plural: { en: o.pl },
    counter: o.counter,
    colorable,
    ...(colorable ? { colors: o.colors } : {}),
    categories: o.cats,
    envs: o.envs,
    baseSize: +(o.size * 1.2).toFixed(4),
    hit: { type: 'ellipse', cx: 0.5, cy: 0.62, rx: 0.42, ry: 0.36, ...(o.hit || {}) },
  };
  if (o.bonus) entry.bonus = true;
  objects.push(entry);
}
write('data/objects.json', JSON.stringify({ objects }, null, 1) + '\n');
write('data/colors.json', JSON.stringify({ colors: COLORS }, null, 1) + '\n');
console.log(`wrote ${objects.length} objects`);
