// 暗算道場: 追加のコツ その19(時間・きょり・単位の換算)
// window.TIPS に push するだけ。idはすべて m19_ で始める。
// 返す形は tips.js と同じ: {q, a, u, tol, ex} / 選ぶ問題は {q, ch, a, ex}
// 坪・Mbps など決まりが分かりにくい係数は、問題文で毎回「◯として」と示す。
(function () {
const {R, P, r1, r2, F} = window.AN;
const T = window.TIPS;

const keepBad = (a, tol, bad) => bad.filter(b => Number.isFinite(b.v) && Math.abs(b.v - a) > Math.max((tol || 0) * 1.3, 1, Math.abs(a) * 0.03));
const fin = p => { if (p.bad) { p.bad = keepBad(p.a, p.tol, p.bad); if (!p.bad.length) delete p.bad; } return p; };
const retry = (make, okf, n = 80) => { let p; for (let i = 0; i < n; i++) { p = make(); if (okf(p)) return p; } return p; };
const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const choices = (right, wrongs) => {
  const set = [right];
  for (const w of shuffle(wrongs)) { if (set.length >= 4) break; if (!set.includes(w)) set.push(w); }
  const ch = shuffle(set);
  return {ch, a: ch.indexOf(right)};
};
const MS = s => { const m = Math.floor(s / 60), ss = s % 60; return m ? `${m}分${ss ? ss + '秒' : ''}` : `${ss}秒`; };
const HM = m => { const h = Math.floor(m / 60), mm = m % 60; return h ? `${h}時間${mm ? mm + '分' : ''}` : `${mm}分`; };
const eq = (x) => Number.isInteger(x) ? '＝' : '≒';

// 1 秒 → 分と秒
T.push({id: 'm19_ta_byo_fun', cat: 'tani', t: '秒を「◯分◯秒」にするのは「÷60 の答えが分、あまりが秒」',
  rule: '200秒 → 200÷60＝3あまり20 → 3分20秒。「2分00秒」と「200秒」は別物。100秒で1分にしないこと(1分は60秒)。',
  ex: ['200秒 → 3あまり20 → 3分20秒', '450秒 → 7あまり30 → 7分30秒', '125秒 → 2あまり5 → 2分5秒'],
  use: '動画の長さ、電子レンジ、タイマー、運動の記録が秒で出てきた時。',
  gen(d) {
    return retry(() => {
      const s = d === 1 ? R(2, 9) * 60 + P([10, 20, 30, 40, 50]) : d === 2 ? R(61, 599) : R(600, 3599);
      const right = MS(s), m = Math.floor(s / 60);
      const wrong = [MS(s + 60), MS(Math.max(1, s - 60)), `${Math.floor(s / 100)}分${s % 100 ? s % 100 + '秒' : ''}`, MS(s + 10), MS(Math.max(1, s - 10))].filter(w => w !== right);
      const {ch, a} = choices(right, wrong);
      return {q: `${F(s)}秒は何分何秒？`, ch, a, ex: `${F(s)} ÷ 60 ＝ ${m} あまり ${s % 60}\n→ ${right}`};
    }, p => p.ch.length === 4);
  }});

// 2 時間 → 秒
T.push({id: 'm19_ta_jikan_byo', cat: 'tani', t: '1時間は3,600秒(60×60)。時間を秒にするのは「×3,600」',
  rule: '1分＝60秒、1時間＝60分 → 1時間＝60×60＝3,600秒。2時間なら7,200秒、30分なら1,800秒。「×60」を1回しかしないのは変な型。',
  ex: ['2時間 → 7,200秒', '1時間30分 → 90分 × 60 ＝ 5,400秒', '15分 → 900秒'],
  use: '「◯秒ごと」の決まりが1時間で何回か、秒の記録を時間でくらべる時。',
  gen(d) {
    if (d === 1) {
      const h = R(1, 5), a = h * 3600;
      return fin({q: `${h}時間は何秒？`, a, u: '秒', tol: 0, bad: [{v: h * 60, why: 'それは分。秒にするにはもう一度 ×60'}], ex: `${h} × 3,600 ＝ ${F(a)}秒`});
    }
    if (d === 2) {
      const h = R(1, 3), m = P([10, 15, 20, 30, 40, 45, 50]), tm = h * 60 + m, a = tm * 60;
      return fin({q: `${h}時間${m}分は何秒？`, a, u: '秒', tol: 0, bad: [{v: tm, why: 'それは分。秒にするには ×60'}, {v: h * 3600 + m, why: '分の方も ×60 して秒にする'}], ex: `${h}時間${m}分 ＝ ${tm}分\n${tm} × 60 ＝ ${F(a)}秒`});
    }
    const g = P([5, 10, 12, 15, 20, 30, 45]), h = R(1, 8), a = h * 3600 / g;
    return fin({q: `${g}秒に1回カウントすると、${h}時間で何回？`, a, u: '回', tol: 0, bad: [{v: h * 60 / g, why: '時間を分にしただけ。秒にするには ×3,600'}], ex: `${h}時間 ＝ ${F(h * 3600)}秒\n${F(h * 3600)} ÷ ${g} ＝ ${F(a)}回`});
  }});

// 3 1日と1週間
T.push({id: 'm19_ta_ichinichi', cat: 'tani', t: '1日は1,440分、1週間は168時間',
  rule: '1日＝24時間＝24×60＝1,440分。1週間＝24×7＝168時間。「1日に1時間」は1日の約4％(60÷1,440)。',
  ex: ['3日 → 1,440×3 ＝ 4,320分', '2週間 → 168×2 ＝ 336時間', '1日のうち8時間ねる → 8÷24 ＝ 1/3'],
  use: '「1週間で何時間あるか」から、ねる・働く・遊ぶ時間の割合を考える時。',
  gen(d) {
    if (d === 1) {
      const n = R(2, 6), a = n * 24;
      return fin({q: `${n}日は何時間？`, a, u: '時間', tol: 0, bad: [{v: n * 60, why: '1日は60時間じゃなく24時間'}], ex: `24 × ${n} ＝ ${a}時間`});
    }
    if (d === 2) {
      if (Math.random() < 0.5) { const n = R(2, 5), a = n * 1440; return fin({q: `${n}日は何分？`, a, u: '分', tol: 0, bad: [{v: n * 24, why: 'それは時間。分にするには ×60'}], ex: `1日 ＝ 1,440分\n1,440 × ${n} ＝ ${F(a)}分`}); }
      const w = R(2, 4), a = w * 168; return fin({q: `${w}週間は何時間？`, a, u: '時間', tol: 0, bad: [{v: w * 7, why: 'それは日数。×24 で時間'}], ex: `1週間 ＝ 24×7 ＝ 168時間\n168 × ${w} ＝ ${a}時間`});
    }
    const s = P([6, 7, 8]), wk = P([8, 9]), wd = 5, a = 168 - s * 7 - wk * wd;
    return fin({q: `毎日${s}時間ねて、平日5日は${wk}時間働く。1週間で、ねる・働く以外の時間は何時間？`, a, u: '時間', tol: 0,
      bad: [{v: 168 - s * 7 - wk * 7, why: '働くのは平日の5日だけ'}], ex: `1週間 ＝ 168時間\nねる ${s}×7 ＝ ${s * 7}、働く ${wk}×5 ＝ ${wk * 5}\n168 − ${s * 7} − ${wk * 5} ＝ ${a}時間`});
  }});

// 4 m → km
T.push({id: 'm19_ta_m_km', cat: 'tani', t: 'mをkmにするのは「小数点を3つ左へ」(÷1,000)',
  rule: '2,350m → 2.35km、800m → 0.8km、50m → 0.05km。kmをmにするのは逆に3つ右へ(×1,000)。0.3kmは300m、30mではない。',
  ex: ['2,350m → 2.35km', '800m → 0.8km', '1.2km → 1,200m'],
  use: '地図アプリのmとkmが混ざった時、歩いたきょりを足す時。',
  gen(d) {
    if (d === 1) { const m = R(11, 99) * 100, a = m / 1000; return fin({q: `${F(m)}mは何km？`, a, u: 'km', tol: 0, bad: [{v: m / 100, why: '1kmは100mじゃなく1,000m'}], ex: `${F(m)} ÷ 1,000 ＝ ${F(a)}km`}); }
    if (d === 2) { const k = R(2, 99) / 100 + R(0, 3), a = Math.round(k * 1000); return fin({q: `${F(k)}kmは何m？`, a, u: 'm', tol: 0, bad: [{v: Math.round(k * 100), why: '×100 ではなく ×1,000'}], ex: `${F(k)} × 1,000 ＝ ${F(a)}m`}); }
    const a1 = R(3, 19) * 50, k2 = R(11, 39) / 10, a = r2(a1 / 1000 + k2);
    return fin({q: `${F(a1)}m歩いてから、${F(k2)}km歩いた。合わせて何km？`, a, u: 'km', tol: 0, bad: [{v: a1 / 100 + k2, why: '1kmは1,000m。mを÷1,000してから足す'}], ex: `${F(a1)}m ＝ ${F(a1 / 1000)}km\n${F(a1 / 1000)} ＋ ${F(k2)} ＝ ${F(a)}km`});
  }});

// 5 cm・mm・m
T.push({id: 'm19_ta_cm_mm', cat: 'tani', t: 'mmとcmは10倍、cmとmは100倍',
  rule: '1cm＝10mm、1m＝100cm、1m＝1,000mm。165cm＝1.65m、35mm＝3.5cm。どっちの向きか迷ったら「小さい単位の方が数は大きい」。',
  ex: ['165cm → 1.65m', '35mm → 3.5cm', '1.8m → 180cm'],
  use: '家具のサイズ(mm表示が多い)と部屋の広さ(m)をくらべる時、身長や服のサイズ。',
  gen(d) {
    if (d === 1) { const c = R(120, 199), a = c / 100; return fin({q: `${c}cmは何m？`, a, u: 'm', tol: 0, bad: [{v: c / 10, why: '1mは100cm。÷100'}], ex: `${c} ÷ 100 ＝ ${F(a)}m`}); }
    if (d === 2) { const mm = R(12, 99) * 10 + P([0, 5]), a = mm / 10; return fin({q: `${mm}mmは何cm？`, a, u: 'cm', tol: 0, bad: [{v: mm / 100, why: '1cmは10mm。÷10'}], ex: `${mm} ÷ 10 ＝ ${F(a)}cm`}); }
    const room = R(20, 40) / 10, w = R(60, 180) * 10, a = Math.round(room * 1000 - w);
    return fin({q: `はば${F(room)}mの壁に、はば${F(w)}mmの棚を置く。残りのすき間は何mm？`, a, u: 'mm', tol: 0, bad: [{v: Math.round(room * 100 - w), why: '1mは1,000mm(100ではない)'}], ex: `${F(room)}m ＝ ${F(room * 1000)}mm\n${F(room * 1000)} − ${F(w)} ＝ ${F(a)}mm`});
  }});

// 6 L・mL
T.push({id: 'm19_ta_l_ml', cat: 'tani', t: '1L＝1,000mL。「何杯分」は全部mLにそろえてから割る',
  rule: '2Lのペットボトル ＝ 2,000mL → 200mLのコップで 2,000÷200＝10杯。500mLが3本で1,500mL＝1.5L。',
  ex: ['2L ÷ 200mL → 2,000÷200 ＝ 10杯', '500mL×3本 ＝ 1.5L', '1.5L ÷ 250mL ＝ 6杯'],
  use: '飲み物を何人分買えばいいか、料理の水の量、水分をとった量を数える時。',
  gen(d) {
    if (d === 1) { const L = P([1, 1.5, 2]), c = P([100, 125, 200, 250, 500]), a = L * 1000 / c; return fin({q: `${F(L)}Lは、${c}mLのコップで何杯分？`, a, u: '杯', tol: 0, bad: [{v: L * 100 / c, why: '1Lは1,000mL'}], ex: `${F(L)}L ＝ ${F(L * 1000)}mL\n${F(L * 1000)} ÷ ${c} ＝ ${F(a)}杯`}); }
    if (d === 2) { const v = P([280, 350, 500, 600]), n = R(2, 8), a = r2(v * n / 1000); return fin({q: `${v}mLのペットボトルを${n}本飲んだ。全部で何L？`, a, u: 'L', tol: 0, bad: [{v: v * n / 100, why: '÷100 ではなく ÷1,000'}], ex: `${v} × ${n} ＝ ${F(v * n)}mL\n÷1,000 ＝ ${F(a)}L`}); }
    const p = R(4, 12), c = P([150, 180, 200, 250]), need = p * c * P([2, 3]), L = 2, a = Math.ceil(need / (L * 1000));
    return fin({q: `${p}人に${c}mLずつ${need / (p * c)}杯ずつ配る。2Lのペットボトルは何本いる？`, a, u: '本', tol: 0, side: 'up', ex: `${p} × ${c} × ${need / (p * c)} ＝ ${F(need)}mL\n${F(need)} ÷ 2,000 ＝ ${F(r2(need / 2000))} → 切り上げて ${a}本`});
  }});

// 7 kg・g
T.push({id: 'm19_ta_kg_g', cat: 'tani', t: '1kg＝1,000g。「何袋に分けられる」はgにそろえて割る',
  rule: '2kgのお肉を250gずつ → 2,000÷250＝8袋。0.6kgは600g(60gではない)。1,000gを超えたら「1kg◯g」とも言える。',
  ex: ['2kg ÷ 250g → 8袋', '0.6kg → 600g', '1,350g → 1.35kg'],
  use: '業務用の大袋を小分けする時、送料の重さの区切りをくらべる時。',
  gen(d) {
    if (d === 1) { const kg = R(1, 5), g = P([100, 200, 250, 500]), a = kg * 1000 / g; return fin({q: `${kg}kgを${g}gずつに分けると何袋？`, a, u: '袋', tol: 0, bad: [{v: kg * 100 / g, why: '1kgは1,000g'}], ex: `${kg}kg ＝ ${F(kg * 1000)}g\n${F(kg * 1000)} ÷ ${g} ＝ ${a}袋`}); }
    if (d === 2) { const g = R(11, 99) * 50, a = g / 1000; return fin({q: `${F(g)}gは何kg？`, a, u: 'kg', tol: 0, bad: [{v: g / 100, why: '÷100 ではなく ÷1,000'}], ex: `${F(g)} ÷ 1,000 ＝ ${F(a)}kg`}); }
    const n = R(3, 12), g = R(12, 45) * 10, box = R(3, 9) * 100, a = r2((n * g + box) / 1000);
    return fin({q: `1個${g}gの品物を${n}個、${box}gの箱に入れる。全部で何kg？`, a, u: 'kg', tol: 0, bad: [{v: r2(n * g / 1000), why: '箱の重さも足す'}], ex: `${g} × ${n} ＝ ${F(n * g)}g\n＋ 箱${box}g ＝ ${F(n * g + box)}g\n÷1,000 ＝ ${F(a)}kg`});
  }});

// 8 ㎡ と cm
T.push({id: 'm19_ta_heihou', cat: 'tani', t: '面積はmにそろえてからかける。1㎡＝10,000㎠',
  rule: '縦250cm・横180cmの部屋 → 2.5m × 1.8m ＝ 4.5㎡。cmのままかけたら45,000㎠ → ÷10,000で4.5㎡。÷100だけにするのは変な型(長さが2回かかっているので100×100)。',
  ex: ['2.5m × 1.8m ＝ 4.5㎡', '45,000㎠ ÷ 10,000 ＝ 4.5㎡', '3m × 4m ＝ 12㎡'],
  use: 'ラグ・カーペット・床のシートの大きさ、ペンキやタイルの量を考える時。',
  gen(d) {
    if (d === 1) { const a1 = R(2, 6), b1 = R(2, 6), a = a1 * b1; return fin({q: `縦${a1}m・横${b1}mの部屋は何㎡？`, a, u: '㎡', tol: 0, bad: [{v: (a1 + b1) * 2, why: 'それはまわりの長さ。面積はかけ算'}], ex: `${a1} × ${b1} ＝ ${a}㎡`}); }
    const x = R(12, 40) * 10, y = R(10, 30) * 10, a = r2(x * y / 10000);
    return fin({q: `縦${x}cm・横${y}cmの${d === 2 ? 'ラグ' : '床'}は何㎡？`, a, u: '㎡', tol: 0, bad: [{v: x * y / 100, why: '面積は100×100＝10,000で割る'}, {v: x * y / 1000, why: '1㎡＝10,000㎠'}], ex: `${F(x / 100)}m × ${F(y / 100)}m ＝ ${F(a)}㎡`});
  }});

// 9 坪
T.push({id: 'm19_ta_tsubo', cat: 'tani', t: '坪と㎡は「1坪＝約3.3㎡」でかけ算・わり算',
  rule: '問題で「1坪＝3.3㎡として」と言われたら、20坪 → 20×3.3＝66㎡。㎡から坪は ÷3.3 → 99㎡ ÷ 3.3 ＝ 30坪。3.3は「3倍と、そのあと1割」で暗算できる。',
  ex: ['20坪 × 3.3 ＝ 66㎡', '99㎡ ÷ 3.3 ＝ 30坪', '15坪 → 45 ＋ 4.5 ＝ 49.5㎡'],
  use: '土地・お店・倉庫の広さが坪で書いてあって、㎡でイメージしたい時。',
  gen(d) {
    if (d === 3) { const t = R(5, 60), m = r2(t * 3.3); return fin({q: `${F(m)}㎡は何坪？(1坪＝3.3㎡として)`, a: t, u: '坪', tol: 0, bad: [{v: r2(m * 3.3), why: '㎡から坪は ÷3.3'}], ex: `${F(m)} ÷ 3.3 ＝ ${t}坪`}); }
    const t = d === 1 ? R(1, 9) * 10 : R(5, 60) + P([0, 0.5]), a = r2(t * 3.3);
    return fin({q: `${F(t)}坪は何㎡？(1坪＝3.3㎡として)`, a, u: '㎡', tol: d === 1 ? 0 : 0.1, bad: [{v: r2(t / 3.3), why: '坪から㎡は ×3.3'}], ex: `${F(t)} × 3 ＝ ${F(t * 3)}\n${F(t)} × 0.3 ＝ ${F(r2(t * 0.3))}\n足して ${F(a)}㎡`});
  }});

// 10 燃費を出す
T.push({id: 'm19_ta_nenpi', cat: 'tani', t: '燃費は「走ったきょり ÷ 使ったL」',
  rule: '満タンにして420km走ったら30L入った → 420÷30＝1Lで14km(14km/L)。数字が大きいほど燃費がいい。「L÷km」で逆に割ると小さい数になって変。',
  ex: ['420km ÷ 30L ＝ 14km/L', '360km ÷ 24L ＝ 15km/L', '250km ÷ 20L ＝ 12.5km/L'],
  use: '車やバイクの燃費を自分で記録する時、カタログの数字とくらべる時。',
  gen(d) {
    return retry(() => {
      const L = d === 1 ? R(2, 6) * 5 : R(15, 45), k = d === 3 ? R(80, 250) / 10 : R(8, 25), km = r1(L * k);
      return fin({q: `${F(km)}km走って、ガソリンを${L}L使った。燃費は1Lで何km？`, a: r1(km / L), u: 'km', tol: d === 3 ? 0.1 : 0, bad: [{v: L / km, why: 'きょり ÷ L の順で割る'}], ex: `${F(km)} ÷ ${L} ＝ ${F(r1(km / L))}km/L`});
    }, p => Math.abs(p.a * 10 - Math.round(p.a * 10)) < 1e-9);
  }});

// 11 走れるきょり
T.push({id: 'm19_ta_nenpi_kyori', cat: 'tani', t: 'あと走れるきょりは「燃費 × 残っているL」',
  rule: '燃費15km/Lで残り8L → 15×8＝120km。タンク40Lの3/4残りなら30L → ×燃費。目的地が100kmなら120kmで足りる、と判断できる。',
  ex: ['15km/L × 8L ＝ 120km', 'タンク40Lの半分 → 20L × 12 ＝ 240km'],
  use: 'ガソリンスタンドまで持つか、遠出の前に入れるべきかを決める時。',
  gen(d) {
    if (d === 1) { const k = R(8, 25), L = R(3, 15), a = k * L; return fin({q: `燃費が1Lで${k}km、ガソリンが残り${L}L。あと何km走れる？`, a, u: 'km', tol: 0, bad: [{v: k + L, why: '足すのではなく、かける'}], ex: `${k} × ${L} ＝ ${a}km`}); }
    if (d === 2) { const k = R(10, 25), tank = P([30, 40, 45, 50, 60]), fr = P([[1, 2], [1, 4], [3, 4], [1, 5]]), L = tank * fr[0] / fr[1], a = k * L; return fin({q: `タンク${tank}Lの車で、ガソリンが${fr[0]}/${fr[1]}残っている。燃費1Lで${k}km。あと何km走れる？`, a, u: 'km', tol: 0, bad: [{v: k * tank, why: '満タンではない。残りは' + F(L) + 'L'}], ex: `${tank} × ${fr[0]}/${fr[1]} ＝ ${F(L)}L\n${F(L)} × ${k} ＝ ${F(a)}km`}); }
    const k = R(10, 22), dist = R(15, 60) * 10, has = R(5, 20), need = dist / k, a = Math.max(0, Math.ceil(need - has));
    if (a === 0) return this.gen(3);
    return fin({q: `燃費1Lで${k}kmの車で${dist}km走りたい。今${has}L入っている。あと最低何L入れる？(整数で)`, a, u: 'L', tol: 0, side: 'up', ex: `いるのは ${dist} ÷ ${k} ${eq(need)} ${F(r2(need))}L\n${F(r2(need))} − ${has} ${eq(need - has)} ${F(r2(need - has))} → 切り上げて ${a}L`});
  }});

// 12 充電時間
T.push({id: 'm19_ta_juuden_jikan', cat: 'tani', t: '充電にかかる時間は「増やしたい％ ÷ 1分で増える％」',
  rule: '今20％で80％にしたい、1分で2％増える → (80−20)÷2＝30分。「80÷2」で今ある分を引き忘れるのは変な型。',
  ex: ['20％→80％、1分2％ → 60÷2 ＝ 30分', '35％→100％、1分1.3％ → 65÷1.3 ＝ 50分'],
  use: '出かけるまでに充電が間に合うか、急速充電器を使うか決める時。',
  gen(d) {
    return retry(() => {
      const now = R(1, 9) * 5, goal = P([80, 90, 100]), sp = d === 1 ? P([1, 2, 5]) : d === 2 ? P([1.5, 2, 2.5, 4]) : P([0.8, 1.2, 1.5, 2.5]);
      const diff = goal - now, a = diff / sp;
      return fin({q: `スマホの電池が今${now}％。1分で${F(sp)}％ずつ増える。${goal}％になるまで何分？`, a: r1(a), u: '分', tol: Number.isInteger(a) ? 0 : 0.5, bad: [{v: goal / sp, why: '今ある' + now + '％の分は充電しなくていい。' + goal + '−' + now + 'で割る'}], ex: `増やす分 ${goal} − ${now} ＝ ${diff}％\n${diff} ÷ ${F(sp)} ${eq(a)} ${F(r1(a))}分`});
    }, p => (d === 3 || Number.isInteger(p.a)) && p.a >= 5 && p.a <= 150);
  }});

// 13 残量で使える時間
T.push({id: 'm19_ta_juuden_zanryo', cat: 'tani', t: '電池があと何時間もつかは「残り％ ÷ 1時間に減る％」',
  rule: '1時間で12％減る、残り54％ → 54÷12＝4.5時間＝4時間30分。「20％を切ったら充電」なら、使えるのは(54−20)÷12。',
  ex: ['54％ ÷ 12％ ＝ 4.5時間', '(80−20) ÷ 15 ＝ 4時間'],
  use: '外出先でモバイルバッテリーがいるか、動画を何時間見られるか考える時。',
  gen(d) {
    return retry(() => {
      const dec = P([5, 8, 10, 12, 15, 20, 25]), rem = R(4, 19) * 5, stop = d === 3 ? P([10, 20]) : 0, h = (rem - stop) / dec;
      if (d === 1 && !Number.isInteger(h)) return null;
      const right = HM(Math.round(h * 60));
      const wrongs = [HM(Math.round(h * 60) + 30), HM(Math.max(10, Math.round(h * 60) - 30)), HM(Math.round(rem / dec * 60)), HM(Math.round(Math.floor(h) * 60 + Math.round((h % 1) * 100)) || 15), HM(Math.round(h * 60) + 60)].filter(w => w !== right);
      const {ch, a} = choices(right, wrongs);
      return {q: `電池が残り${rem}％。1時間で${dec}％減る。${stop ? stop + '％になるまで' : '0％になるまで'}何時間使える？`, ch, a, ex: `(${rem}${stop ? ' − ' + stop : ''}) ÷ ${dec} ${eq(h)} ${F(r2(h))}時間\n→ ${right}${Number.isInteger(h) ? '' : '(0.1時間＝6分)'}`};
    }, p => p && p.ch.length === 4) || {q: '電池が残り60％。1時間で15％減る。0％になるまで何時間使える？', ch: ['4時間', '3時間30分', '4時間30分', '5時間'], a: 0, ex: '60 ÷ 15 ＝ 4時間'};
  }});

// 14 ダウンロード時間
T.push({id: 'm19_ta_download', cat: 'tani', t: 'ダウンロードの秒数は「MB × 8 ÷ Mbps」',
  rule: 'Mbpsは「1秒に何メガビット」。1MB(メガバイト)＝8Mb(メガビット)。800MBを100Mbpsで → 800×8÷100＝64秒。8をかけ忘れると8倍速く見積もってしまう。',
  ex: ['800MB × 8 ÷ 100Mbps ＝ 64秒', '250MB × 8 ÷ 50Mbps ＝ 40秒'],
  use: 'ゲームや動画のダウンロードに何分かかるか、回線の速さをくらべる時。',
  gen(d) {
    return retry(() => {
      const mb = d === 1 ? P([100, 200, 250, 400, 500]) : R(5, 60) * 50, sp = d === 1 ? P([10, 20, 40, 50, 100]) : P([20, 40, 50, 80, 100, 200]);
      const s = mb * 8 / sp;
      return fin({q: `${F(mb)}MBのファイルを${sp}Mbpsでダウンロードすると何秒？(1MB＝8Mb(メガビット)として)`, a: r1(s), u: '秒', tol: Number.isInteger(s) ? 0 : 0.5, bad: [{v: mb / sp, why: 'MB(バイト)とMbps(ビット)はちがう。×8 が必要'}], ex: `${F(mb)} × 8 ＝ ${F(mb * 8)}Mb\n÷ ${sp} ${eq(s)} ${F(r1(s))}秒`});
    }, p => p.a >= 2 && p.a <= 900 && (d !== 1 || Number.isInteger(p.a)));
  }});

// 15 GB のダウンロード
T.push({id: 'm19_ta_download_gb', cat: 'tani', t: 'GBのダウンロードは「GB × 8,000 ÷ Mbps」秒、最後に÷60で分',
  rule: '1GB＝1,000MB、1MB＝8Mb → 1GB＝8,000Mb。30GBのゲームを100Mbpsで → 30×8,000÷100＝2,400秒 ÷60 ＝ 40分。',
  ex: ['30GB × 8,000 ÷ 100 ＝ 2,400秒 ＝ 40分', '6GB × 8,000 ÷ 200 ＝ 240秒 ＝ 4分'],
  use: '大きいゲームやアップデートを、寝る前に始めれば朝までに終わるか考える時。',
  gen(d) {
    return retry(() => {
      const gb = d === 1 ? P([3, 6, 9, 15, 30]) : R(2, 80), sp = d === 1 ? P([100, 200]) : P([40, 50, 80, 100, 200, 400]);
      const min = gb * 8000 / sp / 60;
      return fin({q: `${gb}GBのゲームを${sp}Mbpsでダウンロードすると何分？(1GB＝1,000MB、1MB＝8Mbとして)`, a: r1(min), u: '分', tol: Number.isInteger(min) ? 0 : Math.max(0.5, min * 0.02), bad: [{v: gb * 1000 / sp / 60, why: 'バイトとビットはちがう。×8 を忘れている'}, {v: gb * 8000 / sp, why: 'それは秒。÷60 で分'}], ex: `${gb} × 8,000 ＝ ${F(gb * 8000)}Mb\n÷ ${sp} ＝ ${F(gb * 8000 / sp)}秒\n÷ 60 ${eq(min)} ${F(r1(min))}分`});
    }, p => p.a >= 1 && p.a <= 600 && (d !== 1 || Number.isInteger(p.a)));
  }});

// 16 ポモドーロの回数
T.push({id: 'm19_ta_pomodoro_kai', cat: 'tani', t: 'ポモドーロは「25分＋休み5分＝30分で1回」で数える',
  rule: '25分集中＋5分休み＝30分ひと区切り。2時間なら120÷30＝4回。集中した時間は25×4＝100分(2時間まるごとではない)。',
  ex: ['2時間 → 120÷30 ＝ 4回 → 集中100分', '3時間 → 6回 → 集中150分'],
  use: '勉強や作業の計画を立てる時、「今日は何ポモドーロできるか」を見積もる時。',
  gen(d) {
    if (d === 1) { const h = R(1, 5), a = h * 2; return fin({q: `25分集中＋5分休みをくり返す。${h}時間で何回できる？`, a, u: '回', tol: 0, bad: [{v: Math.floor(h * 60 / 25), why: '休みの5分も入れて30分で1回'}], ex: `${h * 60} ÷ 30 ＝ ${a}回`}); }
    if (d === 2) { const h = R(1, 5), n = h * 2, a = n * 25; return fin({q: `25分集中＋5分休みを${h}時間くり返す。集中している時間は全部で何分？`, a, u: '分', tol: 0, bad: [{v: h * 60, why: '休みの時間は集中していない'}], ex: `${h * 60} ÷ 30 ＝ ${n}回\n25 × ${n} ＝ ${a}分`}); }
    const w = P([25, 30, 45, 50]), r = P([5, 10, 15]), tot = R(2, 6) * 60, n = Math.floor((tot + r) / (w + r)), a = n * w;
    return fin({q: `${w}分集中＋${r}分休みをくり返す(最後の休みはいらない)。${tot / 60}時間の中で、集中できるのは最大何分？`, a, u: '分', tol: 0, bad: [{v: Math.floor(tot / (w + r)) * w, why: '最後の休みはいらないので、もう1回入るか確かめる'}],
      ex: `1区切り ${w + r}分。最後は休みがいらないので (${tot} ＋ ${r}) ÷ ${w + r} → ${n}回\n${w} × ${n} ＝ ${a}分`});
  }});

// 17 ポモドーロの終わる時刻
T.push({id: 'm19_ta_pomodoro_owari', cat: 'tani', t: 'ポモドーロ◯回の長さは「25×回数 ＋ 5×(回数−1)」',
  rule: '4回やると、集中は25×4＝100分、休みはあいだの3回だけで5×3＝15分 → 115分。4回ごとに長い休み(15〜30分)を入れるなら、その分を足す。',
  ex: ['4回 → 100 ＋ 15 ＝ 115分', '6回 → 150 ＋ 25 ＝ 175分', '8回(4回目のあと30分休み) → 200 ＋ 5×6 ＋ 30 ＝ 260分'],
  use: '「◯時までに終わるには何時に始めるか」、1日の作業の終わりを決める時。',
  gen(d) {
    if (d === 3) {
      const n = 8;
      const L = P([15, 20, 30]), aa = 25 * n + 5 * 6 + L;
      return fin({q: `25分集中を${n}回やる。あいだの休みは5分、ただし4回目のあとだけ${L}分休む。全部で何分？`, a: aa, u: '分', tol: 0, bad: [{v: 25 * n + 5 * 7, why: '4回目のあとは5分ではなく長い休み'}, {v: 25 * n + 5 * 8, why: '休みは「あいだ」だけ。最後のあとはいらない'}], ex: `集中 25 × ${n} ＝ 200分\n休み 5分×6回 ＝ 30分 ＋ 長い休み${L}分\n合計 ${aa}分`});
    }
    const n = R(2, d === 1 ? 4 : 7), a = 25 * n + 5 * (n - 1);
    return fin({q: `25分集中を${n}回、あいだに5分ずつ休む(最後の休みはいらない)。全部で何分？`, a, u: '分', tol: 0, bad: [{v: 30 * n, why: '最後の5分休みはいらない'}, {v: 25 * n, why: 'あいだの休みも足す'}], ex: `25 × ${n} ＋ 5 × ${n - 1} ＝ ${25 * n} ＋ ${5 * (n - 1)} ＝ ${a}分`});
  }});

// 18 勉強時間を比で分ける
T.push({id: 'm19_ta_haibun', cat: 'tani', t: '時間を「2:1」で分けるのは「全部 ÷ 比の合計 × 自分の比」',
  rule: '3時間を英語:数学＝2:1 → 180分 ÷ (2+1) ＝ 60分が1つ分 → 英語120分・数学60分。時間のままだと割り切れない時は、先に分にする。',
  ex: ['3時間を2:1 → 1つ分60分 → 120分と60分', '2時間半を3:2 → 150÷5＝30 → 90分と60分'],
  use: '勉強・副業・家事などに、1日の時間をどう配るか決める時。',
  gen(d) {
    return retry(() => {
      const r = d === 1 ? P([[1, 1], [2, 1], [3, 1]]) : d === 2 ? P([[2, 1], [3, 2], [3, 1], [1, 2]]) : P([[3, 2, 1], [2, 2, 1], [4, 3, 1], [1, 2, 3]]);
      const sum = r.reduce((s, x) => s + x, 0), tot = R(2, 12) * 30, one = tot / sum, a = one * r[0];
      const names = ['英語', '数学', '国語'].slice(0, r.length);
      return fin({q: `${HM(tot)}を、${names.join(':')} ＝ ${r.join(':')} に分ける。${names[0]}は何分？`, a, u: '分', tol: 0, bad: [{v: tot / r.length, why: '同じに分けるのではなく比で分ける'}, {v: tot * r[0] / (r[1] || 1), why: '割るのは比の合計(' + sum + ')'}], ex: `${tot}分 ÷ ${sum} ＝ ${F(one)}分(1つ分)\n× ${r[0]} ＝ ${F(a)}分`});
    }, p => Number.isInteger(p.a) && Number.isInteger(p.ex.match(/＝ ([\d.]+)分\(1つ分/) ? +p.ex.match(/＝ ([\d.]+)分\(1つ分/)[1] : 0));
  }});

// 19 目標時間まで何日
T.push({id: 'm19_ta_mokuhyou_jikan', cat: 'tani', t: '目標の時間まで何日かかるかは「残りの時間 ÷ 1日の時間」を切り上げ',
  rule: '資格の勉強を合計100時間、もう28時間やった、1日1時間30分ずつ → 残り72時間 ÷ 1.5 ＝ 48日。わり切れない時は切り上げ(足りない日を残さない)。',
  ex: ['(100−28) ÷ 1.5 ＝ 48日', '残り50時間 ÷ 1日45分(0.75時間) ≒ 66.7 → 67日'],
  use: '資格・語学・ゲームの練習など、「合計◯時間」の目標がいつ終わるかを知りたい時。',
  gen(d) {
    return retry(() => {
      const goal = P([50, 80, 100, 150, 200, 300]), done = R(0, Math.floor(goal / 2 / 5)) * 5, perM = d === 1 ? P([60, 120]) : P([30, 45, 60, 90, 120]);
      const rest = goal - done, need = rest * 60 / perM, a = Math.ceil(need - 1e-9);
      return fin({q: `合計${goal}時間の勉強が目標。もう${done}時間やった。これから毎日${HM(perM)}ずつやると、あと何日？`, a, u: '日', tol: 0, side: 'up',
        bad: [{v: Math.ceil(goal * 60 / perM), why: 'もうやった' + done + '時間は引く'}], ex: `残り ${goal} − ${done} ＝ ${rest}時間 ＝ ${F(rest * 60)}分\n÷ ${perM}分 ${eq(need)} ${F(r1(need))}${Number.isInteger(need) ? '' : ' → 切り上げ'} ${a}日`});
    }, p => p.a >= 5 && (d === 1 ? Number.isInteger(+p.ex.match(/÷ \d+分 . ([\d.,]+)/)[1].replace(/,/g, '')) : true));
  }});

// 20 時計の針の角度
T.push({id: 'm19_ta_hari_kakudo', cat: 'tani', t: '時計の針の角度は「短針は1時間30度・1分0.5度、長針は1分6度」の差',
  rule: '3時20分 → 長針 20×6＝120度、短針 3×30＋20×0.5＝100度 → 差は20度。短針も分につれて少しずつ動くのを忘れると「3時20分は30度」とまちがえる。180度を超えたら360から引いて小さい方。',
  ex: ['3時20分 → 120 − 100 ＝ 20度', '9時00分 → 90度', '2時30分 → 180 − 75 ＝ 105度'],
  use: 'クイズや算数の問題、時計を見て「だいたい何分」を角度で判断する練習に。',
  gen(d) {
    return retry(() => {
      const h = R(1, 12), m = d === 1 ? 0 : d === 2 ? P([0, 30]) : R(1, 11) * 5;
      let diff = Math.abs((h % 12) * 30 + m * 0.5 - m * 6);
      if (diff > 180) diff = 360 - diff;
      return fin({q: `${h}時${String(m).padStart(2, '0')}分。長針と短針の間の小さい方の角度は何度？`, a: diff, u: '度', tol: 0,
        bad: [{v: Math.min(Math.abs((h % 12) * 30 - m * 6), 360 - Math.abs((h % 12) * 30 - m * 6)), why: '短針も1分に0.5度ずつ動いている'}],
        ex: `長針 ${m} × 6 ＝ ${m * 6}度\n短針 ${h % 12} × 30 ＋ ${m} × 0.5 ＝ ${F((h % 12) * 30 + m * 0.5)}度\n差 ${F(diff)}度`});
    }, p => p.a > 0);
  }});

// 21 長針の動き
T.push({id: 'm19_ta_choushin', cat: 'tani', t: '長針は1分で6度、短針は1時間で30度動く',
  rule: '長針は60分で1周＝360度 → 1分6度。短針は12時間で1周 → 1時間30度(1分0.5度)。15分で長針は90度＝直角。',
  ex: ['長針・15分 → 90度', '長針・40分 → 240度', '短針・4時間 → 120度'],
  use: '時計の角度の問題の土台。アナログ時計を見て何分たったかをつかむ時。',
  gen(d) {
    if (d === 1) { const m = R(1, 11) * 5, a = m * 6; return fin({q: `時計の長針は${m}分で何度動く？`, a, u: '度', tol: 0, bad: [{v: m * 30, why: '30度は短針の1時間分。長針は1分6度'}], ex: `${m} × 6 ＝ ${a}度`}); }
    if (d === 2) { const h = R(1, 11), a = h * 30; return fin({q: `時計の短針は${h}時間で何度動く？`, a, u: '度', tol: 0, bad: [{v: h * 6, why: '6度は長針の1分分。短針は1時間30度'}], ex: `${h} × 30 ＝ ${a}度`}); }
    const deg = R(1, 23) * 15, a = deg / 0.5; return fin({q: `時計の短針が${deg}度動いた。何分たった？`, a, u: '分', tol: 0, bad: [{v: deg / 6, why: 'それは長針の場合。短針は1分0.5度'}], ex: `${deg} ÷ 0.5 ＝ ${a}分${a >= 60 ? '(' + HM(a) + ')' : ''}`});
  }});

// 22 縮尺 地図→実際
T.push({id: 'm19_ta_shukushaku', cat: 'tani', t: '縮尺の地図は「地図のcm × 縮尺の数」を、÷100,000でkmにする',
  rule: '2万5千分の1の地図で4cm → 4×25,000＝100,000cm → 1,000m → 1km。cm→mは÷100、m→kmは÷1,000なので、まとめて÷100,000。',
  ex: ['1:25,000で4cm → 1km', '1:50,000で3cm → 150,000cm → 1.5km', '1:10,000で7cm → 700m'],
  use: '紙の地図・案内図・ハザードマップで、実際に何km・何分歩くかを見積もる時。',
  gen(d) {
    const s = d === 1 ? P([10000, 100000]) : P([10000, 20000, 25000, 50000, 200000]), cm = d === 3 ? R(15, 90) / 10 : R(1, 12);
    const a = Math.round(cm * s) / 100000;
    return fin({q: `${F(s)}分の1の地図で${F(cm)}cm。実際は何km？`, a, u: 'km', tol: 0, bad: [{v: cm * s / 1000, why: 'cm→kmは÷100,000(÷1,000だけだとm扱い)'}, {v: cm * s / 100, why: 'それはm。kmにはさらに÷1,000'}], ex: `${F(cm)} × ${F(s)} ＝ ${F(cm * s)}cm\n÷ 100,000 ＝ ${a}km`});
  }});

// 23 縮尺 実際→地図
T.push({id: 'm19_ta_shukushaku_gyaku', cat: 'tani', t: '実際のきょりを地図のcmにするのは「km × 100,000 ÷ 縮尺の数」',
  rule: '2.5kmを2万5千分の1の地図にかく → 2.5km＝250,000cm → ÷25,000 ＝ 10cm。1:25,000なら「1kmが4cm」、1:50,000なら「1kmが2cm」と覚えると速い。',
  ex: ['2.5km・1:25,000 → 10cm', '3km・1:50,000 → 6cm', '800m・1:10,000 → 8cm'],
  use: '地図に目印をかく時、コンパスやものさしで地図上の範囲を決める時。',
  gen(d) {
    return retry(() => {
      const s = P([10000, 20000, 25000, 50000]), km = d === 1 ? R(1, 4) : R(2, 40) / 4;
      const a = r2(km * 100000 / s);
      return fin({q: `実際のきょり${F(km)}kmは、${F(s)}分の1の地図で何cm？`, a, u: 'cm', tol: 0, bad: [{v: km * 1000 / s, why: 'kmはcmに直してから割る(×100,000)'}, {v: km * s, why: '縮尺の数は、かけるのではなく割る'}], ex: `${F(km)}km ＝ ${F(km * 100000)}cm\n÷ ${F(s)} ＝ ${F(a)}cm`});
    }, p => Math.abs(p.a * 100 - Math.round(p.a * 100)) < 1e-6 && p.a >= 0.5 && p.a <= 40);
  }});

// 24 何週間後の日付
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
T.push({id: 'm19_ta_shuugo_hiduke', cat: 'tani', t: '「◯週間後」の日付は「7×週」を足して、月の日数を超えたら引いて次の月へ',
  rule: '5月20日の3週間後 → 20＋21＝41 → 5月は31日まで → 41−31＝10 → 6月10日。曜日は同じまま。30日の月(4・6・9・11月)と31日の月を取りちがえない。',
  ex: ['5月20日＋3週間 → 41−31 → 6月10日(同じ曜日)', '4月25日＋2週間 → 39−30 → 5月9日', '9月3日＋6週間 → 45−30 → 10月15日'],
  use: '「2週間後に届く」「6週間後に返す」などの日付を、カレンダーなしで出す時。',
  gen(d) {
    return retry(() => {
      const mo = R(1, 12), dmax = DAYS[mo - 1], day = R(1, dmax), w = d === 1 ? R(1, 2) : d === 2 ? R(2, 4) : R(4, 8);
      let mm = mo, dd = day + 7 * w;
      while (dd > DAYS[mm - 1]) { dd -= DAYS[mm - 1]; mm = mm % 12 + 1; }
      const fmt = (m, x) => `${m}月${x}日`;
      const right = fmt(mm, dd);
      const alt30 = (() => { let m2 = mo, d2 = day + 7 * w, lim = DAYS[mo - 1] === 31 ? 30 : 31; if (d2 > lim) { d2 -= lim; m2 = mo % 12 + 1; } return fmt(m2, d2); })();
      const wrongs = [alt30, fmt(mm, dd + 1 <= DAYS[mm - 1] ? dd + 1 : dd - 2), fmt(mm, dd > 1 ? dd - 1 : 2), fmt(mm, dd + 7 <= DAYS[mm - 1] ? dd + 7 : dd - 7)].filter(x => x !== right);
      const {ch, a} = choices(right, wrongs);
      return {q: `${fmt(mo, day)}の${w}週間後は？(2月は28日まで)`, ch, a, ex: `${day} ＋ 7×${w} ＝ ${day + 7 * w}\n${mo === mm ? '月の日数を超えないので同じ月' : `${mo}月は${dmax}日まで → 引いて次の月へ`}\n→ ${right}(曜日は同じ)`};
    }, p => p.ch.length === 4);
  }});

// 25 タイムの差
T.push({id: 'm19_ta_time_sa', cat: 'tani', t: '「◯分◯秒」のタイムの差は、全部秒にしてから引く',
  rule: '1分05秒 − 58秒 → 65秒 − 58秒 ＝ 7秒。「1分05秒−58秒」をそのまま「105−58＝47」とするのは変な型(1分は100秒ではない)。小数の秒(1分05秒3)も同じく秒にそろえる。',
  ex: ['1分05秒 − 58秒 → 65 − 58 ＝ 7秒', '4分12秒 − 3分48秒 → 252 − 228 ＝ 24秒', '1分02.4秒 − 59.8秒 ＝ 2.6秒'],
  use: '水泳・マラソン・ゲームのタイムアタックで、前回の自分や他の人とくらべる時。',
  gen(d) {
    return retry(() => {
      const t1 = d === 3 ? R(600, 2999) / 10 : R(70, 599), gap = d === 3 ? R(5, 150) / 10 : R(3, 70), t2 = r1(t1 - gap);
      const fmt = s => { const m = Math.floor(s / 60), ss = r1(s - m * 60); const sx = d === 3 ? ss.toFixed(1).padStart(4, '0') : String(ss).padStart(2, '0'); return m ? `${m}分${sx}秒` : `${sx}秒`; };
      const naive = (Math.floor(t1 / 60) * 100 + (t1 % 60)) - (Math.floor(t2 / 60) * 100 + (t2 % 60));
      return fin({q: `前回のタイム${fmt(t1)}、今回${fmt(t2)}。何秒速くなった？`, a: r1(gap), u: '秒', tol: 0, bad: [{v: r1(naive), why: '1分は100秒ではなく60秒。全部秒にしてから引く'}], ex: `${fmt(t1)} ＝ ${F(t1)}秒、${fmt(t2)} ＝ ${F(t2)}秒\n${F(t1)} − ${F(t2)} ＝ ${F(r1(gap))}秒`});
    }, p => Math.floor(+p.ex.match(/＝ ([\d.,]+)秒、/)[1].replace(/,/g, '') / 60) !== Math.floor((+p.ex.match(/＝ ([\d.,]+)秒\n/)[1].replace(/,/g, '')) / 60) || Math.random() < 0.2);
  }});

// 26 間に合うペース
T.push({id: 'm19_ta_nokori_pace', cat: 'tani', t: '目標に間に合うペースは「(目標の時間 − 今までの時間) ÷ 残りのkm」',
  rule: '10kmを60分で走りたい。6kmで38分かかった → 残り22分で4km → 22÷4＝1kmあたり5.5分(5分30秒)より速く。今までのペースを続けていいかの判断にも使う。',
  ex: ['(60−38) ÷ 4 ＝ 5.5分 → 5分30秒', '(30−14) ÷ 2 ＝ 8分'],
  use: 'マラソンやウォーキングの途中で、目標タイムにまだ間に合うか考える時。',
  gen(d) {
    return retry(() => {
      const tot = P([5, 10, 21]), done = R(1, tot - 1), goal = tot * P([5, 6, 7, 8]), used = R(Math.ceil(done * 4), Math.floor(done * 8)), rest = goal - used, km = tot - done, pace = rest / km;
      const sec = Math.round(pace * 60);
      if (d !== 3 && !Number.isInteger(pace * 2)) return null;
      return fin({q: `${tot}kmを${goal}分でゴールしたい。${done}km地点で${used}分たった。残りは1kmあたり何分で走ればいい？${d === 3 ? '(小数第1位まで)' : ''}`, a: r1(pace), u: '分', tol: d === 3 ? 0.1 : 0,
        bad: [{v: goal / tot, why: 'それは最初からの平均。今までにかかった分を引いて残りで考える'}, {v: rest / done, why: '割るのは「残りのkm」(' + km + 'km)'}],
        ex: `残りの時間 ${goal} − ${used} ＝ ${rest}分\n残りのきょり ${tot} − ${done} ＝ ${km}km\n${rest} ÷ ${km} ${eq(pace)} ${F(r1(pace))}分(${Math.floor(sec / 60)}分${sec % 60 ? sec % 60 + '秒' : ''})`});
    }, p => p && p.a >= 3 && p.a <= 12, 300) || {q: '10kmを60分でゴールしたい。6km地点で38分たった。残りは1kmあたり何分で走ればいい？', a: 5.5, u: '分', tol: 0, ex: '残りの時間 60 − 38 ＝ 22分\n残りのきょり 10 − 6 ＝ 4km\n22 ÷ 4 ＝ 5.5分(5分30秒)'};
  }});

// 27 雷のきょり
T.push({id: 'm19_ta_kaminari', cat: 'tani', t: '雷までのきょりは「光ってから鳴るまでの秒 × 340m」',
  rule: '音は1秒に約340m進む(問題では340mとする)。光ってから5秒で鳴ったら 5×340＝1,700m ≒ 1.7km。ざっくり「3秒で約1km」。',
  ex: ['5秒 → 1,700m', '3秒 → 1,020m(約1km)', '10秒 → 3,400m'],
  use: '雷が近づいているか、そろそろ屋内に入るべきかを判断する時。',
  gen(d) {
    const s = d === 1 ? R(1, 10) : R(2, 30), a = d === 3 ? r2(s * 340 / 1000) : s * 340;
    return fin({q: `光ってから${s}秒後にゴロゴロ鳴った。雷までは${d === 3 ? '何km' : '何m'}？(音は1秒に340mとする)`, a, u: d === 3 ? 'km' : 'm', tol: 0, bad: [{v: d === 3 ? s * 0.34 * 10 : s * 34, why: '1秒で340m。けたに注意'}], ex: `${s} × 340 ＝ ${F(s * 340)}m${d === 3 ? `\n÷1,000 ＝ ${F(a)}km` : ''}`});
  }});

// 28 動画のデータ量
T.push({id: 'm19_ta_douga_data', cat: 'tani', t: '動画のデータ量は「1分のMB × 分」、1,000MBで1GB',
  rule: '1分で15MB使う動画を2時間 → 15×120＝1,800MB ＝ 1.8GB。月のギガが7GBなら、あと何時間見られるかも逆算できる(GB×1,000÷1分のMB÷60)。',
  ex: ['15MB × 120分 ＝ 1,800MB ＝ 1.8GB', '7GB ÷ 1分10MB → 700分 → 約11時間40分'],
  use: 'スマホのギガ(通信量)が月末まで持つか、外で動画を見ていいか考える時。',
  gen(d) {
    if (d === 3) {
      const gb = R(2, 20), mb = P([5, 10, 20, 25, 40, 50]), min = gb * 1000 / mb, a = r1(min / 60);
      return fin({q: `残りのギガが${gb}GB。1分で${mb}MB使う動画なら、あと何時間見られる？(1GB＝1,000MBとして、小数第1位まで)`, a, u: '時間', tol: 0.1, bad: [{v: r1(min), why: 'それは分。÷60 で時間'}], ex: `${gb}GB ＝ ${F(gb * 1000)}MB\n÷ ${mb} ＝ ${F(min)}分\n÷ 60 ${eq(min / 60)} ${F(a)}時間`});
    }
    const mb = P([5, 10, 15, 20, 25, 30]), min = d === 1 ? R(1, 6) * 10 : R(2, 8) * 30, tot = mb * min, a = r2(tot / 1000);
    return fin({q: `1分で${mb}MB使う動画を${HM(min)}見ると、何GB？(1GB＝1,000MBとして)`, a, u: 'GB', tol: 0, bad: [{v: tot / 100, why: '1GBは1,000MB'}, {v: r2(mb * (min / 60) / 1000), why: '時間ではなく分でかける'}], ex: `${mb} × ${min}分 ＝ ${F(tot)}MB\n÷ 1,000 ＝ ${F(a)}GB`});
  }});

// 29 紙の厚さ
T.push({id: 'm19_ta_atsusa', cat: 'tani', t: '重ねた厚さは「1枚の厚さ × 枚数」、mmをcmにするのは÷10',
  rule: '1枚0.1mmのコピー用紙500枚 → 0.1×500＝50mm ＝ 5cm。0.08mmなら 0.08×500＝40mm。小数のかけ算は「8×500＝4,000 → 小数点を2つ左」。',
  ex: ['0.1mm × 500枚 ＝ 50mm ＝ 5cm', '0.08mm × 250枚 ＝ 20mm ＝ 2cm', '0.3mm × 40枚 ＝ 12mm'],
  use: 'ファイルや封筒・ポストに入るか、本や紙の束の厚さを見積もる時。',
  gen(d) {
    const t = d === 1 ? P([0.1, 0.2, 0.5]) : P([0.08, 0.09, 0.12, 0.15, 0.25, 0.3]), n = d === 1 ? R(1, 10) * 50 : R(2, 40) * 25;
    const mm = r2(t * n);
    if (d === 3) { const a = r2(mm / 10); return fin({q: `1枚${F(t)}mmの紙を${n}枚重ねると、何cm？`, a, u: 'cm', tol: 0, bad: [{v: mm, why: 'それはmm。÷10 でcm'}, {v: r2(mm / 100), why: '1cmは10mm'}], ex: `${F(t)} × ${n} ＝ ${F(mm)}mm\n÷10 ＝ ${F(a)}cm`}); }
    return fin({q: `1枚${F(t)}mmの紙を${n}枚重ねると、何mm？`, a: mm, u: 'mm', tol: 0, bad: [{v: r2(mm * 10), why: '小数点の位置に注意'}], ex: `${F(t)} × ${n} ＝ ${F(mm)}mm`});
  }});

// 30 水がたまる時間
T.push({id: 'm19_ta_mizu_tamaru', cat: 'tani', t: '水がたまる時間は「入れたい量(L) ÷ 1分に出る量(L)」',
  rule: '200Lのお風呂に、1分で12L出る蛇口 → 200÷12≒16.7分 → 約17分。すでに入っている分や、半分だけためる時はその分を引いてから割る。',
  ex: ['200L ÷ 12L ＝ 約17分', '180Lの8割 → 144L ÷ 12 ＝ 12分', '10Lのバケツ ÷ 1分8L ＝ 1分15秒'],
  use: 'お風呂をいつ止めに行くか、プールや水そうに水を入れる時間を見積もる時。',
  gen(d) {
    return retry(() => {
      const cap = P([150, 160, 180, 200, 240]), fl = P([8, 10, 12, 15, 20]);
      if (d === 1) { const a = cap / fl; return {q: `${cap}Lのお風呂に、1分で${fl}L出るお湯をためる。何分でいっぱい？`, a, u: '分', tol: 0, ex: `${cap} ÷ ${fl} ＝ ${F(a)}分`}; }
      const pc = d === 2 ? P([50, 60, 70, 80, 90]) : P([60, 70, 80, 90]), has = d === 3 ? R(1, 4) * 10 : 0, need = cap * pc / 100 - has, a = need / fl;
      return fin({q: `${cap}Lのお風呂の${pc}％までお湯をためたい。${has ? `もう${has}L入っている。` : ''}1分で${fl}L出る。何分かかる？${d === 3 ? '(小数第1位まで)' : ''}`, a: r1(a), u: '分', tol: d === 3 ? 0.1 : 0,
        bad: [{v: cap / fl, why: 'いっぱいではなく' + pc + '％まで'}].concat(has ? [{v: cap * pc / 100 / fl, why: 'もう入っている' + has + 'Lを引く'}] : []),
        ex: `ためる量 ${cap} × ${pc}％ ＝ ${F(cap * pc / 100)}L${has ? ` − ${has} ＝ ${F(need)}L` : ''}\n${F(need)} ÷ ${fl} ${eq(a)} ${F(r1(a))}分`});
    }, p => d === 3 || Number.isInteger(p.a));
  }});
})();
