// Phase 2 objects: night market, station & town, farm, forest, park, home, harbour/underwater.
// Imported by objects.mjs (same drawing helpers, same 100 × 100 canvas standing on y≈92).
export function addMore({ def, P, M, A, MS, eye, shut, cheek, smile, hl, INK }) {
  const NM = ['nightmarket'], ST = ['station'], FM = ['farm'], FR = ['forest'], PK = ['park'], HM = ['home'], HB = ['harbour'];
  const ko = { zh: '個', ja: 'こ' }, hiki = { zh: '隻', ja: 'ひき' }, wa = { zh: '隻', ja: 'わ' }, hon = (zh) => ({ zh, ja: 'ほん' });
  const wheel = (x, y, r = 10) => `<circle ${P('#55506A')} cx="${x}" cy="${y}" r="${r}"/><circle fill="#C9C7D6" cx="${x}" cy="${y}" r="${r * 0.4}"/>`;

  // ───── night market ─────
  def({ id: 'bubbletea', n: ['bubble tea', '珍珠奶茶', 'タピオカミルクティー'], pl: 'bubble teas', counter: { zh: '杯', ja: 'はい' }, cats: ['food', 'table', 'bench', 'ground'], envs: [...NM, 'station', 'park'], size: .046, svg: `
<path ${P('#F7EFE6')} d="M26 36 L74 36 L68 90 Q50 95 32 90Z"/>
<path fill="#C99A6A" d="M29 50 L71 50 L68 88 Q50 92 32 88Z"/>
<g fill="${INK}"><circle cx="38" cy="82" r="4"/><circle cx="48" cy="85" r="4"/><circle cx="58" cy="83" r="4"/><circle cx="44" cy="76" r="4"/><circle cx="54" cy="77" r="4"/><circle cx="63" cy="76" r="3.5"/></g>
<path ${P('#FFFFFF')} d="M25 37 Q25 22 50 22 Q75 22 75 37Z" opacity=".92"/>
<path d="M60 4 L54 34" stroke="#FF7A6B" stroke-width="6"/>${hl(34, 60, 2.5, 10, 5)}` });
  def({ id: 'skewer', n: ['skewer', '烤肉串', 'くしやき'], pl: 'skewers', counter: hon('串'), cats: ['food', 'table'], envs: NM, size: .052, svg: `
<path d="M16 94 L86 8" stroke="#C9A060" stroke-width="4"/>
${[[33, 73], [50, 52], [67, 31]].map(([x, y]) => `<rect ${P('#B8693A')} x="${x - 13}" y="${y - 10}" width="26" height="20" rx="7" transform="rotate(-50 ${x} ${y})"/><path d="M${x - 5} ${y - 2} l8 -6" stroke="#7A3A1A" stroke-width="2.4"/>`).join('')}` });
  def({ id: 'cottoncandy', n: ['cotton candy', '棉花糖', 'わたあめ'], pl: 'cotton candies', counter: hon('支'), cats: ['food', 'table', 'ground'], envs: [...NM, 'park'], size: .055,
    colors: ['pink', 'blue', 'purple'], svg: `
<path d="M50 94 L50 50" stroke="#E8D2B0" stroke-width="5"/>
<g ${M}><circle cx="36" cy="38" r="16"/><circle cx="64" cy="38" r="16"/><circle cx="50" cy="24" r="17"/><circle cx="50" cy="46" r="16"/></g>
<g ${M} stroke="none"><circle cx="50" cy="36" r="16"/></g>${hl(42, 24, 6, 3)}` });
  def({ id: 'pinwheel', n: ['pinwheel', '風車', 'かざぐるま'], pl: 'pinwheels', counter: ko, cats: ['toy', 'ground', 'table'], envs: [...NM, 'park', 'farm'], size: .055,
    colors: ['red', 'blue', 'green', 'purple'], accent: 'yellow', svg: `
<path d="M50 40 L52 94" stroke="#A9744F" stroke-width="4"/>
<path ${M} d="M50 40 L46 10 L68 20Z"/><path ${A} d="M50 40 L80 36 L70 58Z"/><path ${M} d="M50 40 L54 70 L32 60Z"/><path ${A} d="M50 40 L20 44 L30 22Z"/>
<circle ${P('#FFFFFF')} cx="50" cy="40" r="4.5"/>` });
  def({ id: 'scooter', n: ['scooter', '機車', 'バイク'], pl: 'scooters', counter: { zh: '台', ja: 'だい' }, cats: ['thing', 'ground'], envs: [...NM, 'station'], size: .09,
    colors: ['red', 'blue', 'green', 'yellow'], svg: `
${wheel(24, 80, 11)}${wheel(76, 80, 11)}
<path ${M} d="M12 78 Q12 60 30 58 L58 58 L64 38 L70 38 L74 62 Q90 64 90 78Z"/>
<rect fill="#55506A" x="26" y="49" width="28" height="10" rx="5"/>
<path d="M67 38 L62 20 L52 18" stroke="#55506A" stroke-width="4" fill="none"/>
<circle fill="#FFE9A0" cx="68" cy="30" r="4.5" stroke="#C0A040"/>${hl(40, 66, 8, 3, 0)}` });
  def({ id: 'robot', n: ['toy robot', '機器人', 'ロボット'], pl: 'toy robots', counter: ko, cats: ['toy', 'ground', 'shelf', 'table'], envs: [...NM, 'home'], size: .058,
    colors: ['blue', 'red', 'grey'], svg: `
<rect ${M} x="17" y="50" width="12" height="24" rx="6"/><rect ${M} x="71" y="50" width="12" height="24" rx="6"/>
<rect ${P('#55506A')} x="34" y="80" width="12" height="12" rx="3"/><rect ${P('#55506A')} x="54" y="80" width="12" height="12" rx="3"/>
<rect ${M} x="28" y="46" width="44" height="38" rx="9"/>
<rect fill="#FFE27A" stroke="#C0A040" x="39" y="56" width="22" height="14" rx="4"/>
<path d="M50 18 L50 8" stroke="#55506A" stroke-width="3"/><circle ${P('#E85A5A')} cx="50" cy="7" r="4"/>
<rect ${M} x="32" y="16" width="36" height="28" rx="9"/>
<circle fill="#FFE27A" stroke="#C0A040" cx="42" cy="29" r="5.5"/><circle fill="#FFE27A" stroke="#C0A040" cx="58" cy="29" r="5.5"/>${smile(50, 37, 3)}` });
  def({ id: 'popcorn', n: ['popcorn', '爆米花', 'ポップコーン'], pl: 'boxes of popcorn', counter: { zh: '盒', ja: 'こ' }, cats: ['food', 'table', 'bench', 'ground'], envs: [...NM, 'park'], size: .05, svg: `
<g fill="#FFF6D0" stroke="#E8C870"><circle cx="34" cy="38" r="9"/><circle cx="48" cy="30" r="10"/><circle cx="62" cy="36" r="9"/><circle cx="42" cy="42" r="8"/><circle cx="58" cy="44" r="8"/><circle cx="70" cy="44" r="7"/><circle cx="28" cy="46" r="7"/></g>
<path ${P('#FFFFFF')} d="M24 46 L76 46 L68 92 L32 92Z"/>
<path fill="#E85A5A" d="M32 46 L40 46 L42 92 L36 92Z M48 46 L56 46 L55 92 L49 92Z M64 46 L72 46 L66 92 L62 92Z"/>` });
  def({ id: 'sausage', n: ['sausage', '香腸', 'ソーセージ'], pl: 'sausages', counter: hon('根'), cats: ['food', 'table'], envs: NM, size: .05, svg: `
<path d="M14 94 L44 64" stroke="#C9A060" stroke-width="4"/>
<rect ${P('#C8503A')} x="26" y="36" width="64" height="22" rx="11" transform="rotate(-42 58 47)"/>
<path d="M48 58 l6 -6 M60 46 l6 -6 M72 34 l5 -5" stroke="#8A2A1A" stroke-width="2.6"/>${hl(56, 40, 10, 2.5, -42)}` });
  def({ id: 'shavedice', n: ['shaved ice', '剉冰', 'かきごおり'], pl: 'bowls of shaved ice', counter: { zh: '碗', ja: 'はい' }, cats: ['food', 'table'], envs: NM, size: .056,
    colors: ['pink', 'green', 'yellow'], svg: `
<path ${P('#F4F8FD')} d="M18 56 Q18 16 50 14 Q82 16 82 56Z"/>
<path ${M} d="M30 22 Q50 10 70 22 Q72 30 66 28 Q64 40 58 32 Q52 44 46 32 Q40 42 36 30 Q28 34 30 22Z" stroke="none" opacity=".9"/>
<circle ${P('#E85A5A')} cx="50" cy="13" r="5"/>
<path ${P('#FFFFFF')} d="M12 56 L88 56 Q86 84 50 86 Q14 84 12 56Z"/>
<path d="M16 64 Q50 72 84 64" fill="none" stroke="#4A86E8" stroke-width="3"/><rect ${P('#FFFFFF')} x="38" y="84" width="24" height="6" rx="2"/>` });
  def({ id: 'pineapple', n: ['pineapple', '鳳梨', 'パイナップル'], pl: 'pineapples', counter: { zh: '顆', ja: 'こ' }, cats: ['food', 'fruit', 'table', 'ground', 'shelf'], envs: [...NM, 'home'], size: .056, svg: `
<path ${P('#6FB85C')} d="M50 34 L40 6 L48 18 L50 2 L54 18 L62 6 L58 24 L72 14 L60 34Z"/>
<ellipse ${P('#FFC94A')} cx="50" cy="64" rx="22" ry="28"/>
<path d="M32 50 L66 84 M30 66 L52 90 M40 38 L70 68 M68 50 L34 84 M70 66 L48 90 M60 38 L30 68" stroke="#D99A2A" stroke-width="2" fill="none"/>` });

  // ───── station & town ─────
  def({ id: 'bicycle', n: ['bicycle', '腳踏車', 'じてんしゃ'], pl: 'bicycles', counter: { zh: '台', ja: 'だい' }, cats: ['thing', 'ground'], envs: [...ST, 'park', 'farm'], size: .09,
    colors: ['red', 'blue', 'green', 'yellow'], svg: `
<circle cx="24" cy="72" r="17" fill="none" stroke="#55506A" stroke-width="5"/><circle cx="76" cy="72" r="17" fill="none" stroke="#55506A" stroke-width="5"/>
<path ${MS} d="M24 72 L44 72 L62 46 L36 46 Z M44 72 L36 40 M62 46 L76 72 M62 46 L60 32" stroke-width="5.5"/>
<path d="M28 38 L44 38" stroke="#55506A" stroke-width="6"/><path d="M52 30 L66 32" stroke="#55506A" stroke-width="5"/>
<circle fill="#55506A" cx="44" cy="72" r="4"/>` });
  def({ id: 'bus', n: ['bus', '公車', 'バス'], pl: 'buses', counter: { zh: '台', ja: 'だい' }, cats: ['thing', 'ground'], envs: ST, size: .1,
    colors: ['yellow', 'red', 'green', 'blue'], svg: `
<rect ${M} x="6" y="26" width="88" height="54" rx="12"/>
<g fill="#BFE3F7" stroke="#6A8AA8" stroke-width="2"><rect x="12" y="34" width="16" height="18" rx="3"/><rect x="32" y="34" width="16" height="18" rx="3"/><rect x="52" y="34" width="16" height="18" rx="3"/><rect x="72" y="34" width="16" height="22" rx="3"/></g>
<rect fill="#fff" opacity=".6" x="6" y="58" width="88" height="5"/>
${wheel(26, 82, 10)}${wheel(74, 82, 10)}<circle fill="#FFE9A0" cx="90" cy="68" r="3"/>` });
  def({ id: 'suitcase', n: ['suitcase', '行李箱', 'スーツケース'], pl: 'suitcases', counter: ko, cats: ['thing', 'ground'], envs: [...ST, 'home'], size: .06,
    colors: ['blue', 'red', 'purple', 'green'], accent: 'yellow', svg: `
<path d="M38 36 L38 22 L62 22 L62 36" fill="none" stroke="#55506A" stroke-width="5"/>
<rect ${M} x="20" y="34" width="60" height="52" rx="10"/>
<path d="M36 38 L36 82 M64 38 L64 82" stroke="#fff" stroke-width="2.4" opacity=".5"/>
<circle ${A} cx="50" cy="58" r="8"/><rect ${A} x="66" y="66" width="10" height="8" rx="2"/>
<circle fill="#55506A" cx="30" cy="90" r="3.5"/><circle fill="#55506A" cx="70" cy="90" r="3.5"/>` });
  def({ id: 'backpack', n: ['backpack', '背包', 'リュック'], pl: 'backpacks', counter: ko, cats: ['thing', 'ground', 'bench'], envs: [...ST, 'park', 'home', 'forest'], size: .056,
    colors: ['red', 'blue', 'yellow', 'green'], accent: 'white', svg: `
<path d="M38 26 Q38 12 50 12 Q62 12 62 26" fill="none" stroke="#55506A" stroke-width="4"/>
<path ${M} d="M22 44 Q22 24 50 24 Q78 24 78 44 L78 82 Q78 90 70 90 L30 90 Q22 90 22 82Z"/>
<rect ${A} x="32" y="58" width="36" height="24" rx="7" opacity=".85"/>
<path ${M} d="M22 44 Q50 54 78 44" fill="none"/>${hl(34, 40, 3, 7, 10)}` });
  def({ id: 'cone', n: ['traffic cone', '三角錐', 'コーン'], pl: 'traffic cones', counter: ko, cats: ['thing', 'ground'], envs: [...ST, 'park'], size: .05, svg: `
<rect ${P('#FF8A3A')} x="18" y="82" width="64" height="10" rx="3"/>
<path ${P('#FF8A3A')} d="M42 12 L58 12 L74 84 L26 84Z"/>
<path fill="#fff" d="M38 34 L62 34 L65 46 L35 46Z M33 58 L67 58 L70 70 L30 70Z"/>` });
  def({ id: 'pigeon', n: ['pigeon', '鴿子', 'ハト'], pl: 'pigeons', counter: wa, cats: ['animal', 'bird', 'ground', 'roof', 'sky', 'bench', 'tree'], envs: [...ST, 'park', 'nightmarket'], size: .052, svg: `
<path fill="#55506A" d="M18 62 L6 56 L10 70Z"/>
<path ${P('#A8A9C0')} d="M16 64 Q20 46 46 46 Q72 46 76 62 Q70 78 46 78 Q24 78 16 64Z"/>
<path ${P('#8A8AA8')} d="M30 58 Q46 44 64 58 Q48 66 30 58Z"/>
<path fill="#7AB89A" opacity=".8" d="M60 50 Q66 40 72 48 Q70 56 62 56Z"/>
<circle ${P('#A8A9C0')} cx="70" cy="40" r="11"/><path ${P('#E8A0A0')} d="M80 40 L90 43 L80 46Z"/>${eye(72, 38, 2.4)}
<path d="M42 78 L40 90 M52 78 L54 90" stroke="#E87A7A" stroke-width="2.4"/>` });
  def({ id: 'mailbox', n: ['mailbox', '郵筒', 'ポスト'], pl: 'mailboxes', counter: ko, cats: ['thing', 'ground'], envs: ST, size: .062, svg: `
<rect ${P('#7A7A8A')} x="38" y="80" width="24" height="12" rx="3"/>
<path ${P('#E8473A')} d="M26 84 L26 34 Q26 12 50 12 Q74 12 74 34 L74 84Z"/>
<rect fill="${INK}" x="36" y="32" width="28" height="6" rx="3"/><rect fill="#fff" opacity=".85" x="38" y="48" width="24" height="18" rx="3"/>
${hl(34, 30, 3, 10, 0)}` });
  def({ id: 'newspaper', n: ['newspaper', '報紙', 'しんぶん'], pl: 'newspapers', counter: { zh: '份', ja: 'まい' }, cats: ['thing', 'ground', 'bench', 'table'], envs: [...ST, 'home', 'park'], size: .056, svg: `
<path ${P('#F2EEE4')} d="M12 50 L60 38 L88 62 L40 76Z"/>
<path ${P('#E2DCCC')} d="M12 50 L40 76 L40 84 L12 58Z"/>
<g stroke="#A8A0A0" stroke-width="2.4"><path d="M28 50 L52 44 M32 56 L60 49 M36 62 L66 54 M44 68 L72 61"/></g>
<rect fill="#9CC4F5" x="56" y="44" width="12" height="9" transform="rotate(-14 62 48)"/>` });
  def({ id: 'clock', n: ['alarm clock', '鬧鐘', 'めざましどけい'], pl: 'alarm clocks', counter: ko, cats: ['thing', 'shelf', 'table', 'sill'], envs: [...ST, 'home'], size: .05,
    colors: ['red', 'blue', 'yellow', 'green'], svg: `
<circle ${M} cx="28" cy="24" r="9"/><circle ${M} cx="72" cy="24" r="9"/>
<path d="M32 82 L26 92 M68 82 L74 92" stroke="#55506A" stroke-width="4"/>
<circle ${M} cx="50" cy="56" r="32"/><circle ${P('#FFFFFF')} cx="50" cy="56" r="24"/>
<path d="M50 56 L50 40 M50 56 L62 62" stroke="${INK}" stroke-width="3"/><circle fill="${INK}" cx="50" cy="56" r="2.6"/>` });

  // ───── farm ─────
  def({ id: 'cow', n: ['cow', '乳牛', 'うし'], pl: 'cows', counter: { zh: '頭', ja: 'とう' }, cats: ['animal', 'ground'], envs: FM, size: .092, svg: `
<path d="M30 74 L30 92 M42 76 L42 92 M64 76 L64 92 M76 74 L76 92" stroke="#55506A" stroke-width="5"/>
<path d="M88 60 Q96 70 92 80" fill="none" stroke="#55506A" stroke-width="3"/>
<ellipse ${P('#FFFFFF')} cx="56" cy="62" rx="34" ry="18"/>
<g fill="${INK}"><ellipse cx="50" cy="56" rx="8" ry="6"/><ellipse cx="72" cy="66" rx="7" ry="5"/><ellipse cx="62" cy="50" rx="5" ry="3"/></g>
<path d="M14 26 L10 16 M30 26 L34 16" stroke="#E8D29A" stroke-width="4"/>
<ellipse ${P('#FFFFFF')} cx="22" cy="40" rx="15" ry="15"/>
<ellipse ${P('#FFB8C0')} cx="22" cy="52" rx="12" ry="8"/><circle fill="#C86A80" cx="18" cy="52" r="1.8"/><circle fill="#C86A80" cx="26" cy="52" r="1.8"/>
${eye(16, 38, 2.4)}${eye(28, 38, 2.4)}<ellipse ${P('#FFFFFF')} cx="6" cy="34" rx="6" ry="3"/>` });
  def({ id: 'pig', n: ['pig', '小豬', 'ぶた'], pl: 'pigs', counter: hiki, cats: ['animal', 'ground'], envs: FM, size: .072, svg: `
<path d="M84 62 q8 -4 4 -10 q-6 -2 -4 6" fill="none" stroke="#E08A9A" stroke-width="3"/>
<path d="M34 78 L34 90 M46 80 L46 90 M62 80 L62 90 M74 78 L74 90" stroke="#E08A9A" stroke-width="6"/>
<ellipse ${P('#FFB8C8')} cx="56" cy="64" rx="30" ry="20"/>
<path ${P('#FFA8BA')} d="M18 34 L20 22 L30 30Z M38 30 L44 20 L48 32Z"/>
<circle ${P('#FFB8C8')} cx="30" cy="48" r="18"/>
<ellipse ${P('#FF98AE')} cx="24" cy="56" rx="9" ry="6.5"/><circle fill="#C8607A" cx="21" cy="56" r="1.8"/><circle fill="#C8607A" cx="27" cy="56" r="1.8"/>
${eye(24, 44, 2.4)}${eye(36, 44, 2.4)}${cheek(40, 52)}` });
  def({ id: 'sheep', n: ['sheep', '綿羊', 'ひつじ'], pl: 'sheep', counter: hiki, cats: ['animal', 'ground'], envs: FM, size: .075, svg: `
<path d="M36 76 L36 92 M48 78 L48 92 M62 78 L62 92 M74 76 L74 92" stroke="${INK}" stroke-width="5"/>
<g ${P('#FBF8F0')}><circle cx="40" cy="58" r="14"/><circle cx="56" cy="52" r="15"/><circle cx="72" cy="58" r="14"/><circle cx="48" cy="70" r="14"/><circle cx="66" cy="70" r="14"/></g>
<g fill="#FBF8F0"><circle cx="56" cy="62" r="16"/></g>
<ellipse ${P('#55506A')} cx="26" cy="54" rx="11" ry="13"/><ellipse ${P('#55506A')} cx="14" cy="48" rx="6" ry="3"/>
<g ${P('#FBF8F0')}><circle cx="26" cy="40" r="7"/></g>
<circle fill="#fff" cx="22" cy="52" r="2.2"/><circle fill="#fff" cx="30" cy="52" r="2.2"/>` });
  def({ id: 'chicken', n: ['hen', '母雞', 'にわとり'], pl: 'hens', counter: wa, cats: ['animal', 'bird', 'ground', 'roof'], envs: FM, size: .062, svg: `
<path d="M44 80 L42 92 M56 80 L58 92" stroke="#FFA94A" stroke-width="3"/>
<path ${P('#FFFFFF')} d="M18 56 Q14 34 26 40 Q30 50 40 50 Q50 30 64 30 Q80 32 78 52 Q82 80 50 82 Q22 82 18 56Z"/>
<path ${P('#F0E8DC')} d="M36 60 Q50 54 62 66 Q48 74 36 60Z"/>
<path ${P('#E8473A')} d="M58 30 Q58 18 64 22 Q66 14 72 20 Q78 18 74 30Z"/>
<path ${P('#FFC94A')} d="M78 40 L88 44 L78 48Z"/><path fill="#E8473A" d="M76 50 Q80 58 74 58Z"/>${eye(68, 38, 2.4)}` });
  def({ id: 'chick', n: ['chick', '小雞', 'ひよこ'], pl: 'chicks', counter: wa, cats: ['animal', 'bird', 'ground', 'table'], envs: [...FM, 'park'], size: .04, svg: `
<path d="M42 84 L40 92 M56 84 L58 92" stroke="#FFA94A" stroke-width="3"/>
<ellipse ${P('#FFE06A')} cx="50" cy="66" rx="26" ry="20"/>
<circle ${P('#FFE06A')} cx="50" cy="40" r="18"/>
<path d="M48 22 Q50 14 54 20" fill="none" stroke="#E0B030" stroke-width="2.4"/>
<path ${P('#FFA94A')} d="M46 46 L54 46 L50 52Z"/>${eye(43, 40, 2.6)}${eye(57, 40, 2.6)}${cheek(38, 48)}${cheek(62, 48)}
<path ${P('#FFD44A')} d="M26 62 Q18 70 30 74Z"/><path ${P('#FFD44A')} d="M74 62 Q82 70 70 74Z"/>` });
  def({ id: 'horse', n: ['horse', '馬', 'うま'], pl: 'horses', counter: { zh: '匹', ja: 'とう' }, cats: ['animal', 'ground'], envs: FM, size: .095, svg: `
<path d="M34 70 L32 92 M44 72 L44 92 M68 72 L68 92 M78 70 L80 92" stroke="#7A4A30" stroke-width="5"/>
<path d="M88 52 Q98 64 90 80" fill="none" stroke="#5E3A26" stroke-width="6"/>
<ellipse ${P('#B9824E')} cx="58" cy="58" rx="30" ry="16"/>
<path ${P('#B9824E')} d="M30 58 L22 26 Q22 16 30 14 L42 20 L44 52Z"/>
<path fill="#5E3A26" d="M30 14 Q42 12 46 28 L46 50 L40 46 L38 24Z"/>
<ellipse ${P('#C99460')} cx="18" cy="34" rx="9" ry="12" transform="rotate(30 18 34)"/>
<path ${P('#B9824E')} d="M26 14 L28 4 L34 12Z"/>${eye(22, 26, 2.4)}<circle fill="${INK}" cx="12" cy="40" r="1.8"/>` });
  def({ id: 'carrot', n: ['carrot', '紅蘿蔔', 'にんじん'], pl: 'carrots', counter: hon('根'), cats: ['food', 'ground', 'table', 'shelf'], envs: [...FM, 'home'], size: .05, svg: `
<path ${P('#6FB85C')} d="M50 30 Q38 8 44 6 Q50 18 50 22 Q52 4 58 6 Q58 20 52 30Z"/>
<path ${P('#FF8A3A')} d="M36 30 Q50 22 64 30 Q60 70 50 94 Q40 70 36 30Z"/>
<path d="M42 44 L48 46 M52 58 L58 56 M44 68 L50 70" stroke="#D9601E" stroke-width="2.2"/>` });
  def({ id: 'egg', n: ['egg', '雞蛋', 'たまご'], pl: 'eggs', counter: { zh: '顆', ja: 'こ' }, cats: ['food', 'ground', 'table', 'shelf'], envs: [...FM, 'home'], size: .038, svg: `
<path ${P('#FFF4E0')} d="M50 20 Q74 20 76 60 Q76 90 50 90 Q24 90 24 60 Q26 20 50 20Z"/>${hl(40, 42, 5, 9, 15)}` });
  def({ id: 'pumpkin', n: ['pumpkin', '南瓜', 'かぼちゃ'], pl: 'pumpkins', counter: { zh: '顆', ja: 'こ' }, cats: ['food', 'ground', 'table'], envs: [...FM, 'forest'], size: .065, svg: `
<path d="M50 38 Q50 24 58 20" stroke="#6E8A3C" stroke-width="5" fill="none"/>
<ellipse ${P('#FF9A3A')} cx="32" cy="64" rx="18" ry="24"/><ellipse ${P('#FF9A3A')} cx="68" cy="64" rx="18" ry="24"/>
<ellipse ${P('#FFA94A')} cx="50" cy="64" rx="18" ry="26"/>${hl(44, 52, 3, 8, 0)}` });
  def({ id: 'tomato', n: ['tomato', '番茄', 'トマト'], pl: 'tomatoes', counter: { zh: '顆', ja: 'こ' }, cats: ['food', 'fruit', 'ground', 'table', 'shelf'], envs: [...FM, 'home'], size: .042, svg: `
<circle ${P('#F0503A')} cx="50" cy="62" r="28"/>
<path ${P('#6FB85C')} d="M50 36 L40 28 L46 38 L34 40 L48 42 L50 50 L52 42 L66 40 L54 38 L60 28Z"/>${hl(38, 50, 6, 4)}` });
  def({ id: 'basket', n: ['basket', '籃子', 'かご'], pl: 'baskets', counter: ko, cats: ['thing', 'ground', 'table'], envs: [...FM, 'forest', 'park'], size: .062, svg: `
<path d="M24 50 Q50 0 76 50" fill="none" stroke="#A9744F" stroke-width="6"/>
<path ${P('#D9A86A')} d="M16 48 L84 48 L74 90 L26 90Z"/>
<path d="M22 60 L78 60 M24 72 L76 72 M26 84 L74 84 M34 48 L38 90 M50 48 L50 90 M66 48 L62 90" stroke="#B08040" stroke-width="2.2"/>
<rect ${P('#C9925E')} x="14" y="44" width="72" height="8" rx="4"/>` });
  def({ id: 'wateringcan', n: ['watering can', '澆水壺', 'じょうろ'], pl: 'watering cans', counter: ko, cats: ['thing', 'ground'], envs: [...FM, 'park', 'home'], size: .065,
    colors: ['green', 'blue', 'red', 'yellow'], svg: `
<path ${M} d="M70 62 L92 34 L96 38 L76 72Z"/><ellipse ${M} cx="93" cy="35" rx="5" ry="3" transform="rotate(40 93 35)"/>
<path ${M} d="M22 44 Q14 44 14 56 Q14 66 24 66" fill="none" stroke-width="6"/>
<path ${M} d="M24 40 L74 40 L70 90 L28 90Z"/>
<path ${M} d="M30 40 Q50 18 70 40" fill="none" stroke-width="6"/>${hl(34, 58, 3, 12, 5)}` });
  def({ id: 'milk', n: ['milk bottle', '牛奶瓶', 'ぎゅうにゅう'], pl: 'milk bottles', counter: hon('瓶'), cats: ['food', 'table', 'shelf', 'ground', 'sill'], envs: [...FM, 'home'], size: .042, svg: `
<path ${P('#FFFFFF')} d="M38 12 L62 12 L62 26 Q74 34 74 50 L74 86 Q74 92 66 92 L34 92 Q26 92 26 86 L26 50 Q26 34 38 26Z"/>
<rect ${P('#4A86E8')} x="36" y="8" width="28" height="9" rx="3"/>
<rect fill="#9CC4F5" x="30" y="56" width="40" height="18" rx="4"/>${hl(34, 44, 3, 8, 0)}` });

  // ───── forest ─────
  def({ id: 'mushroom', n: ['mushroom', '香菇', 'きのこ'], pl: 'mushrooms', counter: hon('朵'), cats: ['plant', 'ground'], envs: [...FR, 'farm'], size: .05,
    colors: ['red', 'brown', 'yellow'], accent: 'white', svg: `
<path ${P('#FFF4E0')} d="M40 50 L36 90 Q50 94 64 90 L60 50Z"/>
<path ${M} d="M10 56 Q10 16 50 14 Q90 16 90 56 Q50 64 10 56Z"/>
<g ${A} stroke="none"><circle cx="32" cy="38" r="6"/><circle cx="56" cy="28" r="7"/><circle cx="72" cy="44" r="5"/><circle cx="46" cy="48" r="4"/></g>
${eye(44, 72, 2.2)}${eye(56, 72, 2.2)}${smile(50, 78, 2.2)}` });
  def({ id: 'squirrel', n: ['squirrel', '松鼠', 'リス'], pl: 'squirrels', counter: hiki, cats: ['animal', 'ground', 'tree', 'roof', 'bench'], envs: [...FR, 'park'], size: .062, svg: `
<path ${P('#D9874E')} d="M62 86 Q96 84 92 50 Q90 20 70 22 Q84 36 78 54 Q74 70 60 74Z"/>
<path fill="#F0B07A" d="M70 30 Q84 38 80 54 Q78 46 70 30Z"/>
<ellipse ${P('#D9874E')} cx="44" cy="70" rx="18" ry="20"/>
<ellipse fill="#FFE4C8" cx="42" cy="74" rx="9" ry="12"/>
<path ${P('#D9874E')} d="M28 30 L26 18 L36 26Z M48 26 L52 14 L56 28Z"/>
<circle ${P('#D9874E')} cx="40" cy="40" r="15"/>${eye(34, 38, 2.4)}${eye(46, 38, 2.4)}<circle fill="${INK}" cx="40" cy="45" r="2"/>${cheek(30, 46)}
<ellipse ${P('#A9744F')} cx="42" cy="58" rx="6" ry="5"/>` });
  def({ id: 'acorn', n: ['acorn', '橡實', 'どんぐり'], pl: 'acorns', counter: { zh: '顆', ja: 'こ' }, cats: ['plant', 'ground', 'table'], envs: [...FR, 'park'], size: .036, svg: `
<path ${P('#C98A48')} d="M26 48 L74 48 Q76 82 50 92 Q24 82 26 48Z"/>
<path ${P('#8A5A3C')} d="M20 50 Q20 28 50 26 Q80 28 80 50Z"/>
<path d="M50 26 Q50 16 56 12" stroke="#6E4A30" stroke-width="4" fill="none"/>
<path d="M30 40 L70 40 M26 46 L74 46" stroke="#6E4A30" stroke-width="1.6" opacity=".6"/>${hl(38, 62, 3, 8, 10)}` });
  def({ id: 'leaf', n: ['leaf', '葉子', 'はっぱ'], pl: 'leaves', counter: { zh: '片', ja: 'まい' }, cats: ['plant', 'ground', 'water', 'table', 'bench'], envs: [...FR, 'park'], size: .046,
    colors: ['red', 'orange', 'yellow', 'green'], shadow: false, svg: `
<path ${M} d="M50 90 Q20 80 14 52 Q12 30 30 34 Q30 14 50 8 Q70 14 70 34 Q88 30 86 52 Q80 80 50 90Z"/>
<path d="M50 94 L50 22 M50 70 L30 50 M50 70 L70 50 M50 50 L36 34 M50 50 L64 34" stroke="#fff" stroke-width="2.2" opacity=".55" fill="none"/>` });
  def({ id: 'pinecone', n: ['pinecone', '松果', 'まつぼっくり'], pl: 'pinecones', counter: { zh: '顆', ja: 'こ' }, cats: ['plant', 'ground'], envs: FR, size: .042, svg: `
<path ${P('#A9744F')} d="M50 92 Q24 74 28 44 Q32 18 50 14 Q68 18 72 44 Q76 74 50 92Z"/>
<g fill="none" stroke="#7A4A30" stroke-width="2.2"><path d="M32 40 Q40 46 50 40 Q60 46 68 40"/><path d="M30 54 Q40 60 50 54 Q60 60 70 54"/><path d="M32 68 Q40 74 50 68 Q60 74 68 68"/><path d="M38 80 Q44 84 50 80 Q56 84 62 80"/><path d="M38 28 Q44 32 50 28 Q56 32 62 28"/></g>` });
  def({ id: 'ladybug', n: ['ladybug', '瓢蟲', 'てんとうむし'], pl: 'ladybugs', counter: hiki, cats: ['animal', 'ground', 'tree', 'table', 'sill', 'bench'], envs: [...FR, 'park', 'farm'], size: .04, svg: `
<circle ${P('#55506A')} cx="50" cy="36" r="13"/>
<path ${P('#E8473A')} d="M18 66 Q18 36 50 36 Q82 36 82 66 Q82 90 50 90 Q18 90 18 66Z"/>
<path d="M50 38 L50 90" stroke="${INK}" stroke-width="2.6"/>
<g fill="${INK}"><circle cx="34" cy="56" r="5"/><circle cx="66" cy="56" r="5"/><circle cx="36" cy="76" r="5"/><circle cx="64" cy="76" r="5"/></g>
<circle fill="#fff" cx="45" cy="32" r="3"/><circle fill="#fff" cx="55" cy="32" r="3"/>${hl(30, 48, 5, 3)}` });
  def({ id: 'bee', n: ['bee', '蜜蜂', 'ミツバチ'], pl: 'bees', counter: hiki, cats: ['animal', 'sky', 'ground', 'tree'], envs: [...FR, 'farm', 'park'], size: .042, shadow: false, svg: `
<ellipse fill="#DDF0FF" stroke="#9CC4F5" cx="38" cy="32" rx="12" ry="16" transform="rotate(-20 38 32)" opacity=".9"/><ellipse fill="#DDF0FF" stroke="#9CC4F5" cx="60" cy="30" rx="12" ry="16" transform="rotate(20 60 30)" opacity=".9"/>
<ellipse ${P('#FFD24A')} cx="50" cy="60" rx="28" ry="22"/>
<path d="M44 40 Q40 60 44 80 M58 40 Q54 60 58 80" stroke="${INK}" stroke-width="7" fill="none"/>
<path fill="${INK}" d="M78 58 L88 60 L78 64Z"/>${eye(30, 56, 2.6)}${smile(28, 64, 2.4)}${cheek(36, 64)}` });
  def({ id: 'strawberry', n: ['strawberry', '草莓', 'いちご'], pl: 'strawberries', counter: { zh: '顆', ja: 'こ' }, cats: ['food', 'fruit', 'ground', 'table'], envs: [...FR, 'farm', 'home', 'nightmarket'], size: .042, svg: `
<path ${P('#F0473A')} d="M20 40 Q50 28 80 40 Q80 70 50 92 Q20 70 20 40Z"/>
<g fill="#FFE27A"><circle cx="36" cy="50" r="1.8"/><circle cx="50" cy="48" r="1.8"/><circle cx="64" cy="50" r="1.8"/><circle cx="42" cy="62" r="1.8"/><circle cx="58" cy="62" r="1.8"/><circle cx="50" cy="74" r="1.8"/></g>
<path ${P('#6FB85C')} d="M50 36 L34 30 L44 26 L40 18 L50 24 L60 18 L56 26 L66 30Z"/>` });
  def({ id: 'beetle', n: ['beetle', '獨角仙', 'カブトムシ'], pl: 'beetles', counter: hiki, cats: ['animal', 'ground', 'tree'], envs: FR, size: .05, svg: `
<path d="M28 60 L14 54 M28 72 L12 74 M72 60 L86 54 M72 72 L88 74 M34 82 L24 92 M66 82 L76 92" stroke="#3A2A20" stroke-width="3.5"/>
<ellipse ${P('#7A4A2A')} cx="50" cy="68" rx="24" ry="22"/>
<path d="M50 48 L50 90" stroke="#4A2A1A" stroke-width="2.4"/>
<ellipse ${P('#5E3A26')} cx="50" cy="40" rx="14" ry="10"/>
<path ${P('#5E3A26')} d="M46 34 Q44 14 50 8 Q54 16 56 12 Q58 22 54 34Z"/>${hl(40, 60, 4, 8, 10)}` });

  // ───── park ─────
  def({ id: 'skateboard', n: ['skateboard', '滑板', 'スケボー'], pl: 'skateboards', counter: { zh: '塊', ja: 'まい' }, cats: ['toy', 'ground'], envs: [...PK, 'station'], size: .07,
    colors: ['red', 'blue', 'green', 'purple'], accent: 'yellow', svg: `
${wheel(26, 82, 6)}${wheel(74, 82, 6)}
<path ${M} d="M6 66 Q8 76 18 76 L82 76 Q92 76 94 66 Q88 70 80 70 L20 70 Q12 70 6 66Z"/>
<path ${A} d="M36 72 L46 72 L50 70 L54 72 L64 72" fill="none" stroke-width="2.5"/>` });
  def({ id: 'frisbee', n: ['flying disc', '飛盤', 'フリスビー'], pl: 'flying discs', counter: { zh: '個', ja: 'まい' }, cats: ['toy', 'ground', 'sky', 'tree'], envs: [...PK, 'beach'], size: .052,
    colors: ['red', 'yellow', 'blue', 'green'], accent: 'white', svg: `
<ellipse ${M} cx="50" cy="70" rx="38" ry="14"/><ellipse ${M} cx="50" cy="66" rx="36" ry="12"/>
<ellipse ${A} cx="50" cy="64" rx="22" ry="6" fill="none" stroke-width="2.5" opacity=".8"/>${hl(32, 62, 6, 2, 0)}` });
  def({ id: 'jumprope', n: ['jump rope', '跳繩', 'なわとび'], pl: 'jump ropes', counter: hon('條'), cats: ['toy', 'ground', 'bench'], envs: [...PK, 'home'], size: .065,
    colors: ['pink', 'blue', 'green', 'yellow'], accent: 'red', svg: `
<path ${MS} d="M20 50 Q16 92 50 88 Q84 84 80 50" stroke-width="3.5"/>
<rect ${A} x="14" y="24" width="12" height="28" rx="6" transform="rotate(-10 20 38)"/><rect ${A} x="74" y="24" width="12" height="28" rx="6" transform="rotate(10 80 38)"/>` });
  def({ id: 'sandwich', n: ['sandwich', '三明治', 'サンドイッチ'], pl: 'sandwiches', counter: ko, cats: ['food', 'table', 'bench', 'ground'], envs: [...PK, 'station', 'home'], size: .05, svg: `
<path ${P('#F4D9A0')} d="M14 84 L50 28 L86 84Z"/>
<path fill="#7DBE6A" d="M20 80 Q30 74 36 80 Q44 74 50 80 Q58 74 64 80 Q72 74 80 80 L82 84 L18 84Z"/>
<path fill="#F0503A" d="M26 74 L74 74 L78 80 L22 80Z" opacity=".9"/>
<path ${P('#FFF4DA')} d="M20 74 L50 30 L80 74Z"/>` });

  // ───── home ─────
  def({ id: 'lamp', n: ['lamp', '檯燈', 'ランプ'], pl: 'lamps', counter: { zh: '盞', ja: 'こ' }, cats: ['thing', 'table', 'shelf', 'ground'], envs: HM, size: .06,
    colors: ['yellow', 'pink', 'blue', 'green'], svg: `
<ellipse ${P('#A9744F')} cx="50" cy="88" rx="20" ry="5"/><path d="M50 86 L50 46" stroke="#A9744F" stroke-width="5"/>
<path ${M} d="M30 14 L70 14 L84 50 L16 50Z"/>
<path d="M30 14 L70 14" stroke="#fff" stroke-width="3" opacity=".6"/>` });
  def({ id: 'pillow', n: ['pillow', '枕頭', 'まくら'], pl: 'pillows', counter: ko, cats: ['thing', 'ground', 'bench', 'shelf'], envs: HM, size: .064,
    colors: ['pink', 'blue', 'yellow', 'green'], accent: 'white', svg: `
<path ${M} d="M10 44 Q14 34 24 38 Q50 30 76 38 Q86 34 90 44 Q86 64 90 84 Q86 94 76 88 Q50 96 24 88 Q14 94 10 84 Q14 64 10 44Z"/>
<g ${A} stroke="none" opacity=".7"><circle cx="36" cy="54" r="4"/><circle cx="64" cy="54" r="4"/><circle cx="50" cy="66" r="4"/><circle cx="36" cy="76" r="4"/><circle cx="64" cy="76" r="4"/></g>` });
  def({ id: 'sock', n: ['sock', '襪子', 'くつした'], pl: 'socks', counter: { zh: '隻', ja: 'こ' }, cats: ['thing', 'ground', 'bench', 'shelf'], envs: HM, size: .046,
    colors: ['red', 'blue', 'green', 'yellow'], accent: 'white', svg: `
<path ${M} d="M36 10 L64 10 L64 58 Q86 60 86 76 Q86 92 66 92 L44 92 Q30 92 34 76 L36 58Z"/>
<path ${A} d="M36 22 L64 22 L64 30 L36 30Z M36 40 L64 40 L64 48 L36 48Z" stroke="none"/>
<path ${A} d="M66 78 Q78 76 82 86 Q76 92 66 92Z" stroke="none"/>` });
  def({ id: 'toothbrush', n: ['toothbrush', '牙刷', 'はブラシ'], pl: 'toothbrushes', counter: hon('支'), cats: ['thing', 'shelf', 'table', 'sill'], envs: HM, size: .05,
    colors: ['blue', 'pink', 'green', 'yellow'], hit: { rx: .42, ry: .28 }, svg: `
<rect ${M} x="8" y="62" width="62" height="12" rx="6" transform="rotate(-16 40 68)"/>
<rect ${P('#FFFFFF')} x="66" y="40" width="24" height="12" rx="3" transform="rotate(-16 78 46)"/>
<path fill="#9CDCF0" d="M70 38 Q78 30 88 34 Q84 40 72 42Z"/>` });
  def({ id: 'blocks', n: ['toy block', '積木', 'つみき'], pl: 'toy blocks', counter: ko, cats: ['toy', 'ground', 'shelf', 'table'], envs: [...HM, 'park'], size: .046,
    colors: ['red', 'blue', 'yellow', 'green'], accent: 'white', svg: `
<path ${M} d="M20 40 L50 28 L80 40 L80 78 L50 92 L20 78Z"/>
<path d="M20 40 L50 52 L80 40 M50 52 L50 92" stroke="rgba(0,0,0,.25)" stroke-width="2.4" fill="none"/>
<path fill="#fff" opacity=".3" d="M20 40 L50 28 L80 40 L50 52Z"/>
<path ${A} d="M35 58 L37 64 L43 64 L38 68 L40 74 L35 70 L30 74 L32 68 L27 64 L33 64Z"/><circle ${A} cx="65" cy="66" r="6"/>` });
  def({ id: 'crayon', n: ['crayon', '蠟筆', 'クレヨン'], pl: 'crayons', counter: hon('支'), cats: ['toy', 'table', 'ground', 'shelf'], envs: HM, size: .048,
    colors: ['red', 'blue', 'yellow', 'green', 'purple'], hit: { rx: .42, ry: .26 }, svg: `
<g transform="rotate(-30 50 60)"><rect ${M} x="18" y="52" width="56" height="16" rx="4"/><path ${M} d="M74 52 L90 60 L74 68Z"/>
<rect fill="#fff" opacity=".7" x="30" y="52" width="28" height="16"/><path d="M34 56 L54 56 M34 64 L54 64" stroke="#C9C7D6" stroke-width="2"/></g>` });
  def({ id: 'key', n: ['key', '鑰匙', 'かぎ'], pl: 'keys', counter: { zh: '把', ja: 'ほん' }, cats: ['thing', 'table', 'ground', 'shelf', 'sill'], envs: [...HM, 'station'], size: .042, hit: { rx: .42, ry: .3 }, svg: `
<circle cx="28" cy="58" r="16" fill="none" stroke="#E0A92A" stroke-width="10"/><circle cx="28" cy="58" r="16" fill="none" stroke="#FFD24A" stroke-width="6"/>
<path d="M44 58 L88 58 M70 58 L70 70 M82 58 L82 68" stroke="#E0A92A" stroke-width="9"/><path d="M44 58 L88 58 M70 58 L70 70 M82 58 L82 68" stroke="#FFD24A" stroke-width="5"/>` });
  def({ id: 'glasses', n: ['glasses', '眼鏡', 'めがね'], pl: 'glasses', counter: { zh: '副', ja: 'こ' }, cats: ['thing', 'table', 'shelf', 'bench'], envs: [...HM, 'station'], size: .052,
    colors: ['red', 'blue', 'black', 'brown'], svg: `
<circle cx="30" cy="62" r="14" fill="#DDF0FF" opacity=".7"/><circle cx="70" cy="62" r="14" fill="#DDF0FF" opacity=".7"/>
<g ${MS} stroke-width="4.5"><circle cx="30" cy="62" r="14"/><circle cx="70" cy="62" r="14"/><path d="M44 60 Q50 54 56 60 M16 58 L6 52 M84 58 L94 52"/></g>` });
  def({ id: 'toytrain', n: ['toy train', '玩具火車', 'きしゃのおもちゃ'], pl: 'toy trains', counter: { zh: '台', ja: 'だい' }, cats: ['toy', 'ground', 'shelf', 'table'], envs: [...HM, 'station'], size: .07,
    colors: ['red', 'blue', 'green', 'yellow'], accent: 'yellow', svg: `
<rect ${P('#55506A')} x="22" y="22" width="12" height="20" rx="3"/>
<rect ${M} x="12" y="40" width="54" height="36" rx="6"/><rect ${M} x="56" y="24" width="32" height="52" rx="6"/>
<rect fill="#BFE3F7" stroke="#6A8AA8" x="63" y="32" width="18" height="16" rx="3"/>
<path ${A} d="M12 60 L88 60 L88 66 L12 66Z" stroke="none"/>
${wheel(26, 82, 9)}${wheel(50, 82, 9)}${wheel(74, 82, 9)}` });

  // ───── harbour & underwater ─────
  const UW = ['animal', 'sea', 'underwater'];
  def({ id: 'jellyfish', n: ['jellyfish', '水母', 'クラゲ'], pl: 'jellyfish', counter: hiki, cats: UW, envs: HB, size: .056, shadow: false, svg: `
<g fill="none" stroke="#E39AD4" stroke-width="3.5"><path d="M30 58 Q24 72 32 82 Q38 92 30 98"/><path d="M44 60 Q40 76 46 86"/><path d="M58 60 Q62 76 56 88"/><path d="M70 58 Q78 72 70 84"/></g>
<path ${P('#F2B0E4')} d="M16 58 Q14 16 50 14 Q86 16 84 58 Q76 54 68 60 Q58 54 50 60 Q42 54 32 60 Q24 54 16 58Z" opacity=".95"/>
${eye(40, 40, 2.6)}${eye(60, 40, 2.6)}${smile(50, 46, 2.6)}${cheek(32, 46)}${cheek(68, 46)}${hl(34, 26, 8, 4)}` });
  def({ id: 'seahorse', n: ['seahorse', '海馬', 'タツノオトシゴ'], pl: 'seahorses', counter: hiki, cats: UW, envs: HB, size: .05, shadow: false, svg: `
<path ${P('#FFB84A')} d="M48 18 Q72 14 70 34 Q68 46 58 50 Q70 60 66 76 Q62 92 46 90 Q34 88 38 78 Q44 84 50 80 Q56 72 48 62 Q36 56 38 42 Q38 30 30 28 L22 30 Q20 24 30 22 Q40 18 48 18Z"/>
<path ${P('#FFD08A')} d="M58 22 L66 10 L68 22 M66 30 L78 26 L70 36" stroke-width="2"/>
${eye(50, 28, 2.4)}<path d="M50 58 Q56 62 52 70" fill="none" stroke="#D9902A" stroke-width="2"/>` });
  def({ id: 'dolphin', n: ['dolphin', '海豚', 'イルカ'], pl: 'dolphins', counter: { zh: '隻', ja: 'とう' }, cats: [...UW, 'water'], envs: HB, size: .085, shadow: false, svg: `
<path ${P('#7FA8D8')} d="M8 64 Q20 34 56 34 Q80 34 92 54 Q84 54 80 58 Q76 70 56 72 L44 72 Q30 74 20 82 L14 92 L10 78 Q4 74 8 64Z"/>
<path ${P('#6A94C8')} d="M48 34 L56 18 L64 36Z"/>
<path fill="#E4EEFA" d="M30 66 Q50 74 74 62 Q66 70 48 72 Q36 72 30 66Z"/>
<path ${P('#7FA8D8')} d="M88 52 L98 50 L92 58Z"/>${eye(78, 48, 2.4)}${smile(84, 56, 2)}` });
  def({ id: 'whale', n: ['whale', '鯨魚', 'クジラ'], pl: 'whales', counter: { zh: '隻', ja: 'とう' }, cats: [...UW, 'water'], envs: HB, size: .1, shadow: false, svg: `
<path d="M38 26 Q34 14 28 12 M40 26 Q42 12 48 10" stroke="#9CDCF0" stroke-width="4" fill="none"/>
<path ${P('#5A8ADA')} d="M10 60 Q10 30 44 30 Q74 30 80 52 L92 40 Q98 52 90 62 Q98 74 92 82 L80 72 Q72 88 44 88 Q10 88 10 60Z"/>
<path fill="#DDEBFA" d="M14 66 Q40 84 74 70 Q66 86 44 86 Q22 86 14 66Z"/>
${eye(28, 54, 3)}${smile(22, 64, 3)}${cheek(34, 62)}${hl(34, 40, 9, 3, -10)}` });
  def({ id: 'pufferfish', n: ['pufferfish', '河豚', 'フグ'], pl: 'pufferfish', counter: hiki, cats: UW, envs: HB, size: .052, shadow: false, svg: `
<g stroke="#D9A02A" stroke-width="3">${Array.from({ length: 12 }, (_, i) => { const a = i / 12 * Math.PI * 2; return `<path d="M${50 + Math.cos(a) * 28} ${56 + Math.sin(a) * 28} L${50 + Math.cos(a) * 38} ${56 + Math.sin(a) * 38}"/>`; }).join('')}</g>
<path ${P('#FFD24A')} d="M84 56 L96 44 L96 68Z"/>
<circle ${P('#FFD24A')} cx="50" cy="56" r="30"/><path fill="#FFF4C8" d="M24 64 Q50 90 76 64 Q70 82 50 84 Q30 82 24 64Z"/>
${eye(40, 50, 3.4)}${eye(58, 50, 3.4)}<ellipse fill="#E87A5A" cx="49" cy="64" rx="5" ry="4"/>${cheek(32, 60)}${cheek(66, 60)}` });
  def({ id: 'submarine', n: ['submarine', '潛水艇', 'せんすいかん'], pl: 'submarines', counter: { zh: '艘', ja: 'そう' }, cats: ['thing', 'underwater', 'water'], envs: HB, size: .09, shadow: false, svg: `
<path d="M54 30 L54 14 L66 14" stroke="#55506A" stroke-width="4" fill="none"/>
<rect ${P('#FFC94A')} x="40" y="28" width="26" height="16" rx="5"/>
<path ${P('#FFC94A')} d="M10 58 Q10 40 34 40 L74 40 Q92 40 92 58 Q92 76 74 76 L34 76 Q10 76 10 58Z"/>
<path ${P('#E0A92A')} d="M92 58 L100 48 L100 68Z"/>
<g fill="#BFE3F7" stroke="#C08A1E" stroke-width="3"><circle cx="34" cy="58" r="6"/><circle cx="52" cy="58" r="6"/><circle cx="70" cy="58" r="6"/></g>` });
}
