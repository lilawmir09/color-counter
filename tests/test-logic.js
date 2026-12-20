// Logic tests for Color counter. Run: node tests/test-logic.js
// Extracts the inline app script from index.html and exercises it with
// stubbed localStorage/document. No network, no Electron needed.
const fs = require('fs');
const path = require('path');

let store = {};
global.localStorage = {
  getItem: k => (k in store ? store[k] : null),
  setItem: (k, v) => { store[k] = String(v); },
  removeItem: k => { delete store[k]; }
};
global.window = {};
const elStub = () => ({
  classList: { toggle() {}, add() {}, remove() {} },
  style: {}, dataset: {}, textContent: '', innerHTML: '', value: '',
  setAttribute() {}, appendChild() {}
});
global.document = {
  documentElement: { classList: { toggle() {} } },
  getElementById: () => elStub(),
  querySelectorAll: () => [],
  querySelector: () => null
};

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const src = scripts[scripts.length - 1];
eval(src + '\n;globalThis.__api={getState:()=>state,setState:v=>{state=v},getCache:()=>foodImgCache,BASE_FOODS,translateTextToEn,translateUnitLabel,I18N_EN,FOOD_EN_MAP}');
const BASE_FOODS = __api.BASE_FOODS;
const S = () => __api.getState();

let pass = 0, fail = 0;
function eq(name, got, want) {
  const g = JSON.stringify(got), w = JSON.stringify(want);
  if (g === w) { pass++; } else { fail++; console.log('FAIL', name, 'got', g, 'want', w); }
}
function ok(name, cond, extra = '') {
  if (cond) { pass++; } else { fail++; console.log('FAIL', name, extra); }
}
const parse = t => parsePersianFoodText(t);
const names = t => parse(t).map(x => x.name);
const grams = t => parse(t).map(x => x.grams);

// ---------- Persian food parser: quantities and units ----------
let r = parse('ناهار ۲۰۰ گرم جوجه‌کباب و ۱۵۰ گرم برنج خوردم');
ok('sample1 count', r.length === 2);
ok('sample1 joojeh 200g', r[0].grams === 200 && r[0].name.includes('جوجه'));
ok('sample1 rice 150g', r[1].grams === 150);
eq('calorie math 185x2', parse('۲۰۰ گرم جوجه‌کباب زعفرانی')[0].cal, 370);
r = parse('عصرونه یک عدد سیب و ۳۰ گرم بادام');
ok('word number apple', r.length === 2 && r[0].name.includes('سیب') && r[0].grams === 180);
ok('almond 30g', r[1].grams === 30);
r = parse('صبحانه ۲ عدد تخم مرغ و ۱ کف دست سنگک');
ok('egg count', r.length === 2 && r[0].name.includes('تخم') && r[0].grams === 100);
ok('sangak palm', r[1].name.includes('سنگک') && r[1].grams === 30);
r = parse('دو عدد تخم‌مرغ، نصف پرس قورمه‌سبزی و یک قاشق روغن زیتون');
eq('do/nصف/قاشق grams', r.map(x => x.grams), [100, 125, 15]);
r = parse('۲ عدد تخم مرغ، ۵۰ گرم پنیر فتا، یک قاشق کره');
ok('builder omelette sample', r.length === 3 && r[2].name.includes('کره') && r[2].grams === 15);
r = parse('۱۵۰ گرم سینه مرغ، ۱۰۰ گرم برنج سفید، یک قاشق روغن زیتون');
ok('builder diet sample', r.length === 3 && r[0].name.includes('سینه مرغ'));
r = parse('شام ۲ اسلایس پیتزا پپرونی خوردم');
ok('pizza slices', r.length === 1 && r[0].name.includes('پپرونی') && r[0].grams === 240);
eq('no food no result', parse('سلام چطوری'), []);
ok('arabic digits', parse('١٠٠ گرم برنج')[0].grams === 100);
ok('yek o nim livan', parse('یک و نیم لیوان شیر')[0].grams === 360);
ok('fraction 1/2', parse('۱/۲ پرس قورمه سبزی')[0].grams === 125);
ok('persian decimal', parse('۱٫۵ لیوان شیر')[0].grams === 360);
ok('english decimal', parse('1.5 لیوان شیر')[0].grams === 360);
ok('thousands separator fa', parse('۱٬۰۰۰ گرم برنج')[0].grams === 1000);
ok('thousands separator en', parse('1,000 گرم برنج')[0].grams === 1000);
ok('half kilo', parse('نیم کیلو مرغ')[0].grams === 500);
ok('one kilo', parse('یک کیلو برنج')[0].grams === 1000);
ok('word hundred', parse('صد گرم برنج')[0].grams === 100);
ok('word fifty', parse('پنجاه گرم پنیر')[0].grams === 50);
ok('word twenty', parse('بیست گرم بادام')[0].grams === 20);
ok('word thirty', parse('سی گرم بادام')[0].grams === 30);
ok('compound 25', parse('بیست و پنج گرم بادام')[0].grams === 25);
ok('compound 150', parse('صد و پنجاه گرم برنج')[0].grams === 150);
ok('word thousand', parse('هزار گرم برنج')[0].grams === 1000);
ok('attached unit', parse('۲۰۰گرم برنج')[0].grams === 200);
ok('qty after food', parse('برنج ۲۰۰ گرم')[0].grams === 200);
ok('teaspoon honey not tea', parse('دو قاشق چای خوری عسل')[0].name.includes('عسل')
  && parse('دو قاشق چای خوری عسل')[0].grams === 10);
ok('tablespoon oil', parse('یک قاشق غذاخوری روغن زیتون')[0].grams === 15);
ok('quarter serving rice', parse('ربع پرس برنج')[0].grams === 63);
ok('one serving rice', parse('یک پرس برنج')[0].grams === 250);
ok('plain rice is a serving', parse('برنج خوردم')[0].grams === 250);
ok('handful almond', parse('یک مشت بادام')[0].grams === 28);
ok('bowl ash', parse('یک کاسه آش رشته')[0].grams === 300);
eq('zero quantity rejected', parse('۰ گرم برنج'), []);
eq('negative quantity rejected', parse('-۱۰۰ گرم برنج'), []);
ok('huge quantity clamped', parse('۱۰۰۰۰ گرم برنج')[0].grams === 5000);
eq('bare number rejected', parse('۲۰۰'), []);
eq('bare unit rejected', parse('گرم'), []);

// ---------- Parser: several foods in one sentence ----------
eq('apple and banana no qty', names('سیب و موز خوردم').length, 2);
r = parse('۲۰۰ گرم برنج و جوجه کباب');
ok('rice qty not stolen by joojeh', r.length === 2 && r[0].name.includes('برنج') && r[0].grams === 200
  && r[1].name.includes('جوجه'));
eq('rice and chicken separate', names('برنج و مرغ').length, 2);
ok('coffee with milk both', names('قهوه با شیر').length === 2);
r = parse('چای با دو حبه قند');
ok('tea with sugar cubes', r.length === 2 && r[1].name.includes('شکر') && r[1].grams === 8);
ok('dish name with va kept whole', names('بوریتو مرغ و برنج').length === 1);
ok('dish name with ba kept whole', names('زرشک پلو با مرغ').length === 1);
ok('three foods', names('یک موز و ۲۰۰ گرم ماست و سه عدد خرما').length === 3);

// ---------- Parser: matching quality ----------
ok('plain egg is boiled', parse('۲ عدد تخم مرغ')[0].name === 'تخم‌مرغ آب‌پز');
ok('boiled egg spelled joined', parse('تخم مرغ آبپز')[0].name === 'تخم‌مرغ آب‌پز');
ok('fried egg stays fried', parse('یک عدد تخم مرغ نیمرو')[0].name.includes('نیمرو'));
ok('apple juice not apple', parse('آب سیب')[0].name === 'آب سیب طبیعی');
eq('plain water no calories', parse('یک لیوان آب'), []);
ok('coffee without sugar is coffee', parse('قهوه بدون شکر')[0].name.includes('قهوه'));
ok('potato not apple', parse('یک عدد سیب زمینی')[0].name.includes('سیب‌زمینی'));
ok('arabic keyboard normalized', normalizePersian('  سيب‌زميني  ') === 'سیب زمینی');

// ---------- Food bank data integrity ----------
ok('food bank size', BASE_FOODS.length >= 290, String(BASE_FOODS.length));
eq('no duplicate food names', BASE_FOODS.map(f => f.name).filter((n, i, a) => a.indexOf(n) !== i), []);
ok('all foods sane', BASE_FOODS.every(f => f.cal >= 0 && f.p >= 0 && f.c >= 0 && f.f >= 0
  && f.units.length && f.units[0].g > 0 && safeId(f.id) === f.id));

// ---------- Profile / calorie targets ----------
S().profile = { gender: 'male', age: 28, height: 175, weight: 75, activity: 1.55, goal: 'maintain', customCal: 2000, pctP: 25, pctC: 45, pctF: 30 };
let t = recalculateProfileTargets(false);
eq('BMR male', t.bmr, 1709);
eq('TDEE male', t.tdee, 2649);
S().profile.gender = 'female';
t = recalculateProfileTargets(false);
eq('BMR female', t.bmr, 1543);
S().profile = { gender: 'male', age: 28, height: 175, weight: 75, activity: 1.2, goal: 'lose_fast', customCal: 2000, pctP: 25, pctC: 45, pctF: 30 };
ok('lose_fast floor 1200', recalculateProfileTargets(false).targetCal >= 1200);
S().profile.goal = 'custom'; S().profile.customCal = 2000;
S().profile.pctP = 50; S().profile.pctC = 50; S().profile.pctF = 50;
recalculateProfileTargets(false);
eq('custom pct normalized', S().profile.pctP + S().profile.pctC + S().profile.pctF, 100);
ok('macro calories near target',
  Math.abs(S().profile.targetP * 4 + S().profile.targetC * 4 + S().profile.targetF * 9 - 2000) < 30);
S().profile.pctP = 0; S().profile.pctC = 0; S().profile.pctF = 0;
recalculateProfileTargets(false);
eq('all-zero pct falls back', S().profile.pctP + S().profile.pctC + S().profile.pctF, 100);
S().profile.age = NaN; S().profile.weight = 'abc'; S().profile.activity = 99;
t = recalculateProfileTargets(false);
ok('NaN profile recovered', Number.isFinite(t.bmr) && Number.isFinite(t.targetCal));

// ---------- XSS / escaping ----------
eq('escapeHTML', escapeHTML('<img src=x onerror="a">\''),
  '&lt;img src=x onerror=&quot;a&quot;&gt;&#39;');
eq('safeGrad evil', safeGrad('x" onclick="evil'), 'from-blue-500 to-indigo-600');
eq('safeGrad class injection', safeGrad('hidden'), 'from-blue-500 to-indigo-600');
eq('safeGrad valid kept', safeGrad('from-emerald-600 to-teal-800'), 'from-emerald-600 to-teal-800');
eq('safeId evil', safeId("food_1'\"><script>"), '');
const thumb = renderThumbHTML({ id: "food_1'\"><script>alert(1)</script>", name: '<b>x</b>', emoji: '🍎', grad: 'hidden' }, 'w-12 h-12');
ok('thumb has no script injection', !thumb.includes('<script>alert') && !thumb.includes('data-food-img="food_1\''));
ok('thumb does not inject name', !thumb.includes('<b>x</b>'));

// ---------- Dates ----------
ok('valid date', isValidDateKey('2026-12-19'));
ok('leap day valid', isValidDateKey('2024-02-29'));
ok('leap day invalid year', !isValidDateKey('2026-02-29'));
ok('feb 30 invalid', !isValidDateKey('2026-02-30'));
ok('month 13 invalid', !isValidDateKey('2026-13-01'));
ok('junk date invalid', !isValidDateKey('hello'));
ok('today key format', /^\d{4}-\d{2}-\d{2}$/.test(getTodayKey()));
ok('yesterday differs', getTodayKey(-1) !== getTodayKey(0));
S().currentDate = '2026-12-31'; changeDate(1);
eq('changeDate year rollover', S().currentDate, '2027-01-01');
changeDate(-1.9);
eq('changeDate truncates delta', S().currentDate, '2026-12-31');
S().currentDate = 'junk'; changeDate(1);
ok('changeDate recovers from junk', isValidDateKey(S().currentDate));

// ---------- Meal inference ----------
eq('infer breakfast', inferMealByText('صبحانه سیب'), 'breakfast');
eq('infer lunch', inferMealByText('ناهار برنج'), 'lunch');
eq('infer dinner', inferMealByText('شام پیتزا'), 'dinner');
eq('infer snack spaced', inferMealByText('میان وعده یک سیب'), 'snack');
eq('infer snack arabic keyboard', inferMealByText('عصرونه سيب'), 'snack');

// ---------- Storage corruption ----------
store = {};
store['caloriyar_pro_v4'] = JSON.stringify({
  currentDate: '2020-01-01',
  logs: {
    '2020-01-01': [{ uid: 'x"><script>', foodId: 'food_"><script>alert(1)</script>', name: '<b>evil</b>', meal: 'hack', cal: 'NaN', p: 1, c: 2, f: 3, grams: 100, qty: 1, unitLabel: 'گرم', grad: 'hidden' }],
    'bad-date': [{ name: 'x' }]
  },
  water: { '2020-01-01': '7', '2020-01-02': 999 },
  customFoods: [{ name: '<script>alert(1)</script>', cal: 100, p: 1, c: 2, f: 3, units: 'junk' }, 'junk', null],
  profile: { gender: 'alien', age: 'NaN', height: 9999, weight: -5, activity: 99, goal: 'hack' },
  telegram: { token: 123, chat: 'junk', lastUpdateId: -4, ownerChatId: 'evil', pairCode: 'abc' },
  theme: 'neon', selectedCategory: 'hack', activeTab: 'hack'
});
loadState();
eq('load resets to today', S().currentDate, getTodayKey());
const evil = S().logs['2020-01-01'][0];
ok('corrupt log sanitized', evil.meal === 'snack' && evil.cal === 0 && /^[A-Za-z0-9_-]+$/.test(evil.uid));
eq('corrupt log foodId sanitized', evil.foodId, 'tg_auto');
eq('corrupt log grad sanitized', evil.grad, 'from-blue-500 to-indigo-600');
ok('bad date log dropped', !S().logs['bad-date']);
eq('water coerced', S().water['2020-01-01'], 7);
eq('water clamped', S().water['2020-01-02'], 20);
ok('custom food sanitized', S().customFoods.length === 1 && S().customFoods[0].units[0].g === 1);
ok('profile sanitized', S().profile.gender === 'male' && S().profile.height === 240
  && S().profile.weight === 30 && Number.isFinite(S().profile.targetCal));
ok('telegram sanitized', S().telegram.token === '' && Array.isArray(S().telegram.chat)
  && S().telegram.lastUpdateId === 0 && S().telegram.ownerChatId === null
  && /^\d{6}$/.test(S().telegram.pairCode));
eq('theme sanitized', S().theme, 'light');
eq('category sanitized', S().selectedCategory, 'all');
eq('tab sanitized', S().activeTab, 'today');

// broken JSON and wrong shapes must not crash
store['caloriyar_pro_v4'] = '{not json';
loadState(); ok('broken json survives', isValidDateKey(S().currentDate));
store['caloriyar_pro_v4'] = JSON.stringify([1, 2, 3]);
loadState(); ok('array state survives', isValidDateKey(S().currentDate));
store['caloriyar_pro_v4'] = JSON.stringify({ logs: 'junk', water: [1], profile: 'x', telegram: 5 });
loadState(); ok('junk shapes survive', typeof S().logs === 'object' && Array.isArray(S().telegram.chat));

// photo cache corruption
store['caloriyar_unique_photos_v1'] = JSON.stringify({
  food_1: 'https://example.com/a.jpg',
  'evil"><script>': 'https://example.com/b.jpg',
  food_2: 'javascript:alert(1)',
  food_3: 'https://example.com/a.jpg'
});
loadPhotoCache();
ok('photo cache keeps only safe unique https',
  __api.getCache().food_1 === 'https://example.com/a.jpg'
  && !__api.getCache().food_2 && !__api.getCache().food_3
  && Object.keys(__api.getCache()).length === 1);

// save / load roundtrip
S().logs[getTodayKey()] = [{ uid: 'log_1', foodId: 'food_1', name: 'تست', meal: 'lunch', grams: 100, unitLabel: 'گرم', qty: 100, cal: 155, p: 8.5, c: 9.5, f: 9.5, img: '', emoji: '🍲', grad: 'from-emerald-600 to-teal-800' }];
saveState();
eq('save roundtrip', JSON.parse(store['caloriyar_pro_v4']).logs[getTodayKey()][0].cal, 155);
loadState();
ok('reload preserves today log', S().logs[getTodayKey()].length === 1 && S().logs[getTodayKey()][0].name === 'تست');

// HTML wiring: every referenced id and inline handler exists
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
const refs = [...src.matchAll(/getElementById\('([^']+)'\)/g)].map(m => m[1]);
eq('all referenced ids exist', refs.filter(id => !ids.has(id)), []);
const funcs = new Set([...src.matchAll(/function\s+([A-Za-z_$][\w$]*)/g)].map(m => m[1]));
const handlers = [...html.matchAll(/\son\w+="([A-Za-z_$][\w$]*)\(/g)].map(m => m[1]);
eq('all inline handlers defined', handlers.filter(h => !funcs.has(h)), []);
ok('app title is Color counter', html.includes('<title>Color counter</title>'));

// ---------- Language toggle (FA <-> EN) ----------
const tr = __api.translateTextToEn;
eq('i18n nav dashboard', tr('داشبورد امروز'), "Today's dashboard");
eq('i18n meal lunch', tr('ناهار'), 'Lunch');
eq('i18n category iranian', tr('غذاهای ایرانی'), 'Iranian foods');
eq('i18n goal maintain', tr('حفظ وزن'), 'Maintain weight');
eq('i18n food name from RAW_FOODS en', tr(BASE_FOODS[0].name), BASE_FOODS[0].en);
ok('i18n every base food has english name', BASE_FOODS.every(f => __api.FOOD_EN_MAP[f.name] === f.en && f.en));
eq('i18n unit serving grams', __api.translateUnitLabel('پرس (۲۵۰ گرم)'), 'serving (250 g)');
eq('i18n unit tbsp', __api.translateUnitLabel('قاشق غذاخوری (۱۵ گرم)'), 'tbsp (15 g)');
eq('i18n unit glass', __api.translateUnitLabel('لیوان (۲۴۰ گرم)'), 'glass (240 g)');
eq('i18n dynamic showing', tr('نمایش ۳۲ از ۲۹۰ مورد'), 'Showing 32 of 290 items');
eq('i18n dynamic goal line', tr('هدف: حفظ وزن'), 'Goal: Maintain weight');
eq('i18n dynamic empty meal', tr('هنوز غذایی برای شام ثبت نشده است'), 'Nothing logged for Dinner yet');
eq('i18n dynamic per100', tr('۱۵۵ کالری در هر ۱۰۰ گرم'), '155 cal per 100 g');
eq('i18n placeholder search', tr('جستجو (پیتزا، قورمه‌سبزی، سیب، سالمون...)'), 'Search (pizza, ghormeh sabzi, apple, salmon...)');
ok('i18n no persian left in unit labels', BASE_FOODS.every(f => f.units.every(u => !/[\u0600-\u06FF]/.test(__api.translateUnitLabel(u.label)))));
ok('i18n toggle button wired', html.includes('onclick="toggleLanguage()"') && html.includes('id="langToggleLabel"'));
store['caloriyar_pro_v4'] = JSON.stringify({ lang: 'en' });
loadState(); eq('lang en persists on load', S().lang, 'en');
store['caloriyar_pro_v4'] = JSON.stringify({ lang: 'xx' });
loadState(); eq('lang junk sanitized to fa', S().lang, 'fa');
S().lang = 'fa';

console.log(`\n${pass} pass ${fail} fail`);
process.exit(fail ? 1 : 0);
