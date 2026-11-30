/* miron1126 TechVerse — мир 2 «Устройства»: база телефонов с 1876 по 2026 год.
 * Формат: Название|год|редкость|форма|бренд. Формы: wall (настенный), candle (подсвечник), rotary (дисковый),
 * push (кнопочный стационарный), cordless (радиотелефон), pay (таксофон), video (видеотелефон), car (автомобильный),
 * brick (ранний мобильный), bar (моноблок), flip (раскладушка), slider, swivel (поворотный), qwerty, pda (со стилусом),
 * pager (пейджер), sat (спутниковый), touch (сенсорный), fold (складной книжкой), clam (складной раскладушкой).
 * Изображения устройств, эмблемы брендов и звуки нарисованы и синтезированы заново — это не логотипы и не записи. */
'use strict';
(function (SG) {
const W2 = SG.W2 = SG.W2 || {};
W2.RAR = {
  c: { n: 'Обычный', col: '#9aa4b2', base: 240, lvl: 0 },
  u: { n: 'Необычный', col: '#3ecf6e', base: 480, lvl: 1 },
  r: { n: 'Редкий', col: '#3b8cff', base: 950, lvl: 2 },
  e: { n: 'Эпический', col: '#b45cff', base: 2600, lvl: 3 },
  l: { n: 'Легендарный', col: '#ffb020', base: 9500, lvl: 4 },
  s: { n: 'Секретный', col: '#ff2d6f', base: 44000, lvl: 5 }
};
W2.ORDER = ['c', 'u', 'r', 'e', 'l', 's'];
W2.ED = {
  used: { n: 'Б/у', m: .7, w: 30 }, std: { n: 'Обычный', m: 1, w: 56 }, box: { n: 'В коробке', m: 1.8, w: 10 },
  sealed: { n: 'Запечатанный', m: 3, w: 3.4 }, proto: { n: 'Прототип', m: 5, w: .6 }
};
W2.FORM = {
  wall: 'Настенный', candle: 'Настольный «подсвечник»', rotary: 'Дисковый', push: 'Кнопочный стационарный', cordless: 'Радиотелефон', pay: 'Таксофон', video: 'Видеотелефон', car: 'Автомобильный',
  brick: 'Ранний мобильный', bar: 'Кнопочный моноблок', flip: 'Раскладушка', slider: 'Слайдер', swivel: 'Поворотный', qwerty: 'С клавиатурой QWERTY', pda: 'Со стилусом', pager: 'Пейджер', sat: 'Спутниковый',
  touch: 'Сенсорный', fold: 'Складной (книжка)', clam: 'Складной (раскладушка)'
};
W2.KIND = f => ['wall', 'candle', 'rotary', 'push', 'cordless', 'pay', 'video'].includes(f) ? 'Стационарные' : ['car', 'brick', 'sat', 'pager'].includes(f) ? 'Ранняя мобильная связь' : ['bar', 'flip', 'slider', 'swivel'].includes(f) ? 'Кнопочные' : ['qwerty', 'pda'].includes(f) ? 'Со стилусом и QWERTY' : ['fold', 'clam'].includes(f) ? 'Складные' : 'Сенсорные';
// бренды: цвета корпуса, акцент, буква для собственной эмблемы, звуковой характер
W2.BRAND = {
  bell: { n: 'Bell / Western Electric', c: ['#2a2018', '#c8a050'], m: 'B', s: 'bell' }, ericsson: { n: 'Ericsson', c: ['#1a1a1a', '#3a6ad0'], m: 'E', s: 'chime' },
  siemens: { n: 'Siemens', c: ['#2a3a40', '#00a0a0'], m: 'S', s: 'chime' }, gpo: { n: 'GPO', c: ['#1a1a1a', '#c02020'], m: 'G', s: 'bell' }, ussr: { n: 'Связь СССР', c: ['#3a2a20', '#d04030'], m: 'С', s: 'bell' },
  motorola: { n: 'Motorola', c: ['#2a2a30', '#2a8ad0'], m: 'M', s: 'hello' }, nokia: { n: 'Nokia', c: ['#1a2a4a', '#3a7ad0'], m: 'N', s: 'tune' }, samsung: { n: 'Samsung', c: ['#1a1a2a', '#1a4ad0'], m: 'S', s: 'bright' },
  apple: { n: 'Apple', c: ['#e8e8ec', '#1a1a1a'], m: 'A', s: 'soft' }, sony: { n: 'Sony', c: ['#1a1a1a', '#5a5a6a'], m: 'S', s: 'soft' }, sonyericsson: { n: 'Sony Ericsson', c: ['#2a2a2a', '#7ac040'], m: 'SE', s: 'tune' },
  blackberry: { n: 'BlackBerry', c: ['#101010', '#606060'], m: 'BB', s: 'click' }, palm: { n: 'Palm', c: ['#4a4a5a', '#2a6ad0'], m: 'P', s: 'click' }, htc: { n: 'HTC', c: ['#2a2a2a', '#7ac040'], m: 'H', s: 'bright' },
  lg: { n: 'LG', c: ['#2a1a1a', '#c0105a'], m: 'L', s: 'bright' }, panasonic: { n: 'Panasonic', c: ['#3a3a3a', '#1a5ab0'], m: 'P', s: 'chime' }, philips: { n: 'Philips', c: ['#2a2a3a', '#1a4ad0'], m: 'P', s: 'chime' },
  alcatel: { n: 'Alcatel', c: ['#2a2a3a', '#7a3ad0'], m: 'A', s: 'tune' }, sagem: { n: 'Sagem', c: ['#2a2a2a', '#d06a1a'], m: 'S', s: 'tune' }, sharp: { n: 'Sharp', c: ['#2a2a2a', '#d01a1a'], m: 'S', s: 'bright' },
  nec: { n: 'NEC', c: ['#1a1a3a', '#1a5ad0'], m: 'N', s: 'chime' }, kyocera: { n: 'Kyocera', c: ['#2a2a2a', '#d02a2a'], m: 'K', s: 'chime' }, mitsubishi: { n: 'Mitsubishi', c: ['#2a2a2a', '#d01a1a'], m: 'M', s: 'chime' },
  benq: { n: 'BenQ-Siemens', c: ['#2a2a3a', '#7a2ad0'], m: 'B', s: 'tune' }, qtek: { n: 'Qtek / i-mate', c: ['#3a3a3a', '#2a8ad0'], m: 'Q', s: 'click' }, hp: { n: 'HP / Compaq', c: ['#3a3a4a', '#1a7ad0'], m: 'hp', s: 'click' },
  danger: { n: 'Danger / T-Mobile', c: ['#2a2a2a', '#e01a8a'], m: 'D', s: 'bright' }, vertu: { n: 'Vertu', c: ['#1a1410', '#d8b060'], m: 'V', s: 'luxe' }, iridium: { n: 'Iridium', c: ['#2a2a2a', '#8a8a8a'], m: 'Ir', s: 'click' },
  google: { n: 'Google', c: ['#1a1a1a', '#4285f4'], m: 'G', s: 'soft' }, xiaomi: { n: 'Xiaomi', c: ['#1a1a1a', '#ff6900'], m: 'Mi', s: 'bright' }, huawei: { n: 'Huawei', c: ['#1a1a1a', '#e01a1a'], m: 'H', s: 'bright' },
  honor: { n: 'Honor', c: ['#1a1a2a', '#3a6ad0'], m: 'H', s: 'bright' }, oneplus: { n: 'OnePlus', c: ['#1a1a1a', '#eb0028'], m: '1+', s: 'bright' }, oppo: { n: 'OPPO', c: ['#1a2a1a', '#1a8a5a'], m: 'O', s: 'bright' },
  vivo: { n: 'vivo', c: ['#1a1a2a', '#415fff'], m: 'v', s: 'bright' }, realme: { n: 'realme', c: ['#1a1a1a', '#ffc915'], m: 'r', s: 'bright' }, nothing: { n: 'Nothing', c: ['#f0f0f0', '#d01a1a'], m: '•', s: 'click' },
  asus: { n: 'ASUS', c: ['#1a1a1a', '#d01a1a'], m: 'A', s: 'bright' }, zte: { n: 'ZTE', c: ['#1a1a2a', '#1a7ad0'], m: 'Z', s: 'bright' }, meizu: { n: 'Meizu', c: ['#1a1a1a', '#1aa0e0'], m: 'M', s: 'soft' },
  lenovo: { n: 'Lenovo', c: ['#1a1a1a', '#e01a1a'], m: 'L', s: 'bright' }, microsoft: { n: 'Microsoft', c: ['#1a1a1a', '#00a4ef'], m: 'M', s: 'soft' }, amazon: { n: 'Amazon', c: ['#1a1a1a', '#ff9900'], m: 'a', s: 'soft' },
  fairphone: { n: 'Fairphone', c: ['#1a2a1a', '#3ac06a'], m: 'F', s: 'soft' }, essential: { n: 'Essential', c: ['#1a1a1a', '#c8c8c8'], m: 'E', s: 'soft' }, yota: { n: 'Yota', c: ['#1a1a1a', '#1ab0e0'], m: 'Y', s: 'soft' },
  sendo: { n: 'Sendo', c: ['#2a2a3a', '#3a6ad0'], m: 'S', s: 'tune' }, generic: { n: 'Без бренда', c: ['#2a2a2a', '#8a8a8a'], m: '?', s: 'chime' }
};
W2.DB = `
Телефон Белла (лабораторный)|1876|s|candle|bell
Настенный телефон «Коробка с магнето»|1880|l|wall|bell
Телефон Эрикссона «Скелетный»|1892|l|candle|ericsson
Настенный телефон с ручкой|1895|e|wall|ericsson
Подсвечник Western Electric|1904|e|candle|bell
Подсвечник с номеронабирателем|1919|e|candle|bell
Эрикссон «Кобра» прототип|1940|l|rotary|ericsson
GPO 150 «Подсвечник»|1924|e|candle|gpo
Настенный телефон GPO|1929|r|wall|gpo
Western Electric 102|1927|r|rotary|bell
Western Electric 302|1937|r|rotary|bell
GPO 232|1932|r|rotary|gpo
Ericsson DBH 1001|1931|r|rotary|ericsson
Siemens W28|1928|r|rotary|siemens
Siemens W38|1938|u|rotary|siemens
Western Electric 500|1949|u|rotary|bell
Western Electric 554 (настенный)|1955|u|wall|bell
Ericsson Ericofon «Кобра»|1954|e|rotary|ericsson
GPO 706|1959|u|rotary|gpo
Siemens W48|1948|u|rotary|siemens
ТА-60 «Дисковый»|1960|c|rotary|ussr
ВЭФ ТА-68|1968|c|rotary|ussr
ТАН-70|1970|c|rotary|ussr
Таксофон АТ-56|1956|r|pay|ussr
Таксофон уличный AT&T|1965|r|pay|bell
Таксофон Великобритании K6|1936|e|pay|gpo
Princess (компактный)|1959|u|rotary|bell
Trimline|1965|u|rotary|bell
Western Electric 1500 Touch-Tone|1963|r|push|bell
Western Electric 2500|1968|u|push|bell
Picturephone Mod I|1964|l|video|bell
Picturephone Mod II|1970|l|video|bell
Ericsson Dialog|1962|u|rotary|ericsson
Siemens Fernsprechtischapparat 61|1961|c|rotary|siemens
GPO 746|1967|c|rotary|gpo
Trimphone|1964|u|rotary|gpo
Микки Маус (телефон-игрушка)|1978|r|push|generic
Телефон-гамбургер|1985|r|push|generic
Телефон-банан|1984|u|push|generic
Panasonic KX-T2000|1981|c|push|panasonic
FeTAp 751|1975|u|push|siemens
Электроника ТА-1146|1985|c|push|ussr
Русь-28|1988|c|push|ussr
Siemens Euroset 805|1993|c|push|siemens
Panasonic KX-TS500|1997|c|push|panasonic
Philips TD 9264|1992|c|push|philips
Беспроводной Panasonic KX-T3000|1986|u|cordless|panasonic
Siemens Gigaset 2000|1995|u|cordless|siemens
Philips Kala|1996|c|cordless|philips
Panasonic KX-TG1100|2004|c|cordless|panasonic
Siemens Gigaset A400|2012|c|cordless|siemens
Gigaset CL690|2019|c|cordless|siemens
Автомобильный телефон MTS|1946|l|car|bell
Автомобильный телефон IMTS|1964|e|car|bell
Алтай (автомобильная связь)|1963|e|car|ussr
Motorola 2000 «Автомобильный»|1979|r|car|motorola
Nokia Mobira Talkman|1984|e|car|nokia
Motorola DynaTAC 8000X|1983|l|brick|motorola
Motorola DynaTAC 8000X прототип 1973|1973|s|brick|motorola
Nokia Mobira Senator|1982|l|car|nokia
Nokia Mobira Cityman 900|1987|e|brick|nokia
Motorola DynaTAC 8500XL|1988|e|brick|motorola
Motorola MicroTAC|1989|e|flip|motorola
Motorola MicroTAC Lite|1991|r|flip|motorola
Nokia Cityman 1320|1989|e|brick|nokia
Nokia 101|1992|r|bar|nokia
Nokia 1011|1992|e|bar|nokia
IBM Simon Personal Communicator|1994|l|pda|generic
Motorola International 3200|1992|r|brick|motorola
Motorola StarTAC|1996|e|flip|motorola
Nokia 2110|1994|r|bar|nokia
Nokia 8110 «Банан»|1996|e|slider|nokia
Nokia 9000 Communicator|1996|e|qwerty|nokia
Ericsson GH 337|1995|u|bar|ericsson
Ericsson GH 388|1996|u|bar|ericsson
Ericsson GA 628|1997|u|bar|ericsson
Siemens S4|1995|u|bar|siemens
Siemens S10|1997|r|bar|siemens
Alcatel One Touch Easy|1998|c|bar|alcatel
Philips Genie|1997|c|bar|philips
Philips Savvy|1998|c|bar|philips
Sagem MC 920|1999|c|bar|sagem
Motorola Pager Bravo|1990|u|pager|motorola
Motorola Pager Advisor|1994|u|pager|motorola
Пейджер «Мобил Телеком»|1996|c|pager|generic
Motorola Iridium 9500|1998|e|sat|iridium
Iridium 9505A|2001|r|sat|iridium
Iridium Extreme|2011|r|sat|iridium
Nokia 5110|1998|u|bar|nokia
Nokia 6110|1997|u|bar|nokia
Nokia 3210|1999|u|bar|nokia
Nokia 7110|1999|r|slider|nokia
Nokia 8210|1999|r|bar|nokia
Nokia 3310|2000|c|bar|nokia
Nokia 3330|2001|c|bar|nokia
Nokia 8310|2001|r|bar|nokia
Nokia 6210|2000|u|bar|nokia
Nokia 9210 Communicator|2000|e|qwerty|nokia
Nokia 7650|2002|r|slider|nokia
Nokia 6600|2003|u|bar|nokia
Nokia 3650|2003|u|bar|nokia
Nokia N-Gage|2003|e|bar|nokia
Nokia 1100|2003|c|bar|nokia
Nokia 7610|2004|u|bar|nokia
Nokia 6230i|2005|c|bar|nokia
Nokia 7280 «Помада»|2004|e|bar|nokia
Nokia 7380|2005|e|bar|nokia
Nokia N70|2005|c|bar|nokia
Nokia N90|2005|r|swivel|nokia
Nokia N91|2006|u|slider|nokia
Nokia N73|2006|c|bar|nokia
Nokia N93|2006|r|swivel|nokia
Nokia N95|2007|u|slider|nokia
Nokia 8800 Sirocco|2006|e|slider|nokia
Nokia E61|2006|u|qwerty|nokia
Nokia E71|2008|u|qwerty|nokia
Nokia N97|2009|u|qwerty|nokia
Nokia 5800 XpressMusic|2008|c|touch|nokia
Nokia N900|2009|e|qwerty|nokia
Nokia N8|2010|u|touch|nokia
Nokia E7|2011|r|qwerty|nokia
Nokia N9|2011|r|touch|nokia
Nokia Lumia 800|2011|u|touch|nokia
Nokia Lumia 920|2012|u|touch|nokia
Nokia Lumia 1020|2013|r|touch|nokia
Nokia 808 PureView|2012|e|touch|nokia
Nokia 3310 (2017)|2017|c|bar|nokia
Nokia 8110 4G|2018|c|slider|nokia
Nokia G42|2023|c|touch|nokia
Motorola Timeport L7089|1999|u|flip|motorola
Motorola V3688|1999|u|flip|motorola
Motorola V70|2002|e|swivel|motorola
Motorola Razr V3|2004|u|flip|motorola
Motorola Razr V3i|2005|c|flip|motorola
Motorola Pebl U6|2005|u|flip|motorola
Motorola Rokr E1|2005|u|bar|motorola
Motorola Rokr E8|2008|r|bar|motorola
Motorola Krzr K1|2006|c|flip|motorola
Motorola A1200 Ming|2006|r|flip|motorola
Motorola Droid|2009|u|qwerty|motorola
Motorola Atrix 4G|2011|r|touch|motorola
Moto G (1-е поколение)|2013|c|touch|motorola
Moto X|2013|u|touch|motorola
Motorola Razr (2019)|2019|r|clam|motorola
Motorola Razr 50 Ultra|2024|u|clam|motorola
Ericsson T28|1999|r|flip|ericsson
Ericsson R380|2000|e|flip|ericsson
Ericsson T39|2001|u|flip|ericsson
Sony Ericsson T68i|2002|u|bar|sonyericsson
Sony Ericsson P800|2002|r|pda|sonyericsson
Sony Ericsson K750i|2005|c|bar|sonyericsson
Sony Ericsson W800i|2005|u|bar|sonyericsson
Sony Ericsson W810i|2006|c|bar|sonyericsson
Sony Ericsson K800i|2006|u|bar|sonyericsson
Sony Ericsson P1i|2007|r|pda|sonyericsson
Sony Ericsson W580i|2007|c|slider|sonyericsson
Sony Ericsson W995|2009|u|slider|sonyericsson
Sony Ericsson Xperia X1|2008|r|qwerty|sonyericsson
Sony Ericsson Xperia X10|2010|u|touch|sonyericsson
Sony Ericsson Xperia Play|2011|r|slider|sonyericsson
Sony Xperia Z|2013|u|touch|sony
Sony Xperia Z5 Premium|2015|r|touch|sony
Sony Xperia 1 VI|2024|u|touch|sony
Siemens C35|2000|c|bar|siemens
Siemens ME45|2001|u|bar|siemens
Siemens SL45|2001|r|slider|siemens
Siemens S55|2002|u|bar|siemens
Siemens SX1|2003|e|bar|siemens
Siemens C65|2004|c|bar|siemens
Siemens SK65|2005|r|qwerty|siemens
BenQ-Siemens EF81|2006|u|flip|benq
Samsung SH-100|1988|e|brick|samsung
Samsung SGH-600|1997|r|bar|samsung
Samsung SGH-A800|2001|u|flip|samsung
Samsung SGH-T100|2002|u|flip|samsung
Samsung SGH-E700|2003|c|flip|samsung
Samsung SGH-D500|2004|c|slider|samsung
Samsung SGH-D900|2006|c|slider|samsung
Samsung SGH-E250|2006|c|slider|samsung
Samsung SGH-U600|2007|u|slider|samsung
Samsung Serene|2005|e|flip|samsung
Samsung SGH-i900 Omnia|2008|u|touch|samsung
Samsung Galaxy (i7500)|2009|r|touch|samsung
Samsung Galaxy S|2010|u|touch|samsung
Samsung Galaxy S II|2011|c|touch|samsung
Samsung Galaxy Note|2011|u|touch|samsung
Samsung Galaxy S III|2012|c|touch|samsung
Samsung Galaxy S4|2013|c|touch|samsung
Samsung Galaxy Note 4|2014|c|touch|samsung
Samsung Galaxy S6 Edge|2015|u|touch|samsung
Samsung Galaxy Note 7|2016|e|touch|samsung
Samsung Galaxy S8|2017|c|touch|samsung
Samsung Galaxy S10|2019|c|touch|samsung
Samsung Galaxy Fold|2019|e|fold|samsung
Samsung Galaxy Z Flip|2020|r|clam|samsung
Samsung Galaxy S20 Ultra|2020|u|touch|samsung
Samsung Galaxy S23 Ultra|2023|u|touch|samsung
Samsung Galaxy Z Fold6|2024|r|fold|samsung
Samsung Galaxy S25 Ultra|2025|u|touch|samsung
Samsung Galaxy Z Fold7|2025|r|fold|samsung
Samsung Galaxy S26 Ultra|2026|r|touch|samsung
Samsung Galaxy A15|2023|c|touch|samsung
Apple iPhone прототип «Purple»|2006|s|touch|apple
Apple iPhone (2G)|2007|e|touch|apple
Apple iPhone 3G|2008|r|touch|apple
Apple iPhone 3GS|2009|u|touch|apple
Apple iPhone 4|2010|r|touch|apple
Apple iPhone 4S|2011|u|touch|apple
Apple iPhone 5|2012|u|touch|apple
Apple iPhone 5c|2013|c|touch|apple
Apple iPhone 6|2014|c|touch|apple
Apple iPhone 6 Plus|2014|c|touch|apple
Apple iPhone SE (2016)|2016|u|touch|apple
Apple iPhone 7|2016|c|touch|apple
Apple iPhone X|2017|r|touch|apple
Apple iPhone XR|2018|c|touch|apple
Apple iPhone 11 Pro|2019|u|touch|apple
Apple iPhone 12 mini|2020|u|touch|apple
Apple iPhone 13|2021|c|touch|apple
Apple iPhone 14 Pro|2022|u|touch|apple
Apple iPhone 15 Pro Max|2023|u|touch|apple
Apple iPhone 16 Pro|2024|u|touch|apple
Apple iPhone 17 Pro|2025|r|touch|apple
Apple iPhone Air|2025|r|touch|apple
Apple iPhone 18 Fold (слухи)|2026|s|fold|apple
Apple Newton MessagePad|1993|l|pda|apple
Palm Pilot 1000|1996|e|pda|palm
Palm III|1998|r|pda|palm
Palm V|1999|r|pda|palm
Handspring Treo 180|2002|r|qwerty|palm
Palm Treo 650|2004|u|qwerty|palm
Palm Pre|2009|r|slider|palm
Compaq iPAQ H3600|2000|r|pda|hp
HP iPAQ hw6515|2005|u|pda|hp
Qtek 9100|2005|u|slider|qtek
i-mate JasJar|2005|r|qwerty|qtek
HTC Tytn II|2007|u|slider|htc
HTC Touch|2007|u|touch|htc
HTC Touch Diamond|2008|u|touch|htc
HTC Dream (G1)|2008|e|slider|htc
HTC Hero|2009|u|touch|htc
HTC HD2|2009|r|touch|htc
HTC Desire|2010|u|touch|htc
HTC Evo 4G|2010|u|touch|htc
HTC One M7|2013|u|touch|htc
HTC One M8|2014|c|touch|htc
BlackBerry 850|1999|e|qwerty|blackberry
BlackBerry 5810|2002|r|qwerty|blackberry
BlackBerry 7230|2003|u|qwerty|blackberry
BlackBerry Pearl 8100|2006|u|bar|blackberry
BlackBerry Curve 8300|2007|c|qwerty|blackberry
BlackBerry Bold 9000|2008|u|qwerty|blackberry
BlackBerry Storm|2008|r|touch|blackberry
BlackBerry Bold 9900|2011|u|qwerty|blackberry
BlackBerry Passport|2014|r|qwerty|blackberry
BlackBerry KEYone|2017|u|qwerty|blackberry
Danger Hiptop / T-Mobile Sidekick|2002|e|swivel|danger
T-Mobile Sidekick 3|2006|r|swivel|danger
LG Chocolate KG800|2005|u|slider|lg
LG Prada KE850|2007|r|touch|lg
LG Shine KE970|2007|u|slider|lg
LG Optimus 2X|2011|u|touch|lg
LG G3|2014|c|touch|lg
LG G5 (модульный)|2016|r|touch|lg
LG Wing|2020|e|swivel|lg
Sharp J-SH04 (первый с камерой)|2000|l|flip|sharp
Sharp Aquos 933SH|2008|r|swivel|sharp
NEC N900i|2004|u|flip|nec
Panasonic GD55|2002|e|bar|panasonic
Panasonic G70|2001|u|bar|panasonic
Kyocera VP-210 (видеотелефон)|1999|l|bar|kyocera
Mitsubishi Trium Eclipse|2000|u|flip|mitsubishi
Alcatel One Touch 735|2003|u|bar|alcatel
Sagem myX-5|2003|c|bar|sagem
Sendo X|2004|r|bar|sendo
Vertu Signature|2002|l|bar|vertu
Vertu Ascent|2004|e|bar|vertu
Vertu Aster P|2017|e|touch|vertu
Google Nexus One|2010|r|touch|google
Google Nexus 5|2013|u|touch|google
Google Pixel|2016|u|touch|google
Google Pixel 3|2018|c|touch|google
Google Pixel 6 Pro|2021|u|touch|google
Google Pixel Fold|2023|r|fold|google
Google Pixel 9 Pro|2024|u|touch|google
Google Pixel 10 Pro Fold|2025|r|fold|google
Xiaomi Mi 1|2011|r|touch|xiaomi
Xiaomi Mi 3|2013|u|touch|xiaomi
Xiaomi Mi Mix|2016|e|touch|xiaomi
Redmi Note 4|2017|c|touch|xiaomi
Xiaomi Mi 9|2019|c|touch|xiaomi
Xiaomi Mix Fold|2021|r|fold|xiaomi
Xiaomi 14 Ultra|2024|u|touch|xiaomi
Xiaomi 15 Ultra|2025|u|touch|xiaomi
Redmi Note 13|2024|c|touch|xiaomi
Huawei Ascend P6|2013|u|touch|huawei
Huawei P20 Pro|2018|u|touch|huawei
Huawei Mate 20 Pro|2018|u|touch|huawei
Huawei Mate X|2019|e|fold|huawei
Huawei Mate XT (тройной)|2024|l|fold|huawei
Huawei Pura 70 Ultra|2024|r|touch|huawei
Honor Magic V3|2024|r|fold|honor
Honor 90|2023|c|touch|honor
OnePlus One|2014|r|touch|oneplus
OnePlus 7 Pro|2019|u|touch|oneplus
OnePlus 12|2024|c|touch|oneplus
OnePlus Open|2023|r|fold|oneplus
OPPO N1|2013|r|swivel|oppo
OPPO Find X|2018|e|touch|oppo
OPPO Find N3|2023|r|fold|oppo
vivo NEX|2018|r|touch|vivo
vivo X100 Pro|2023|u|touch|vivo
realme GT|2021|c|touch|realme
Nothing Phone (1)|2022|u|touch|nothing
Nothing Phone (3)|2025|u|touch|nothing
ASUS ROG Phone|2018|r|touch|asus
ASUS Zenfone 10|2023|u|touch|asus
ZTE Nubia Z50|2023|c|touch|zte
Meizu M8|2009|r|touch|meizu
Meizu 16th|2018|u|touch|meizu
Lenovo Moto Z|2016|u|touch|lenovo
Microsoft Lumia 950 XL|2015|r|touch|microsoft
Microsoft Surface Duo|2020|e|fold|microsoft
Amazon Fire Phone|2014|e|touch|amazon
Fairphone 5|2023|u|touch|fairphone
Essential Phone PH-1|2017|r|touch|essential
YotaPhone 2|2014|e|touch|yota
Nokia Morph (концепт)|2008|s|touch|nokia
Видеотелефон Picturephone прототип|1956|s|video|bell
Перстень-телефон (концепт)|2026|s|clam|generic
Золотой Vertu с бриллиантами|2006|s|bar|vertu
`;
// сборка
const slug = s => s.toLowerCase().replace(/[^a-z0-9а-яё]+/gi, '-').replace(/^-|-$/g, '');
W2.ITEMS = []; W2.BYID = {};
W2.DB.trim().split('\n').forEach(l => {
  const [name, year, r, form, brand] = l.split('|').map(x => x.trim()); if (!W2.BRAND[brand]) throw new Error('Нет бренда ' + brand);
  let id = 'd-' + slug(name); while (W2.BYID[id]) id += '-x';
  const it = { id, name, year: +year, r, form, brand, idx: W2.ITEMS.length, kind: W2.KIND(form), concept: /концепт|прототип|слухи/i.test(name) };
  W2.ITEMS.push(it); W2.BYID[id] = it;
});
W2.POOL = {}; W2.ORDER.forEach(r => W2.POOL[r] = W2.ITEMS.filter(i => i.r === r));
// кейсы — по эпохам, открываются с уровнем мира устройств
W2.CASES = [
  { id: 'wire', n: 'Эпоха проводов', d: '1876–1959: подсвечники, магнето, первые дисковые', price: 1900, lvl: 1, col: ['#8a6a3a', '#2a1a0a'], g: 'phone', pool: i => i.year < 1960, odds: { c: 0, u: 58, r: 30, e: 9.5, l: 2.2, s: .3 } },
  { id: 'desk', n: 'Дом и офис', d: 'Стационарные, радиотелефоны и таксофоны', price: 600, lvl: 1, col: ['#3a5a7a', '#0a1a2a'], g: 'home', pool: i => ['rotary', 'push', 'cordless', 'pay', 'wall'].includes(i.form) && i.year >= 1950, odds: { c: 60, u: 27, r: 10, e: 2.6, l: .4 } },
  { id: 'first', n: 'Первые мобильные', d: '1973–1999: «кирпичи», автомобильные, пейджеры', price: 1000, lvl: 3, col: ['#5a5a5a', '#1a1a1a'], g: 'signal', pool: i => i.year >= 1946 && i.year <= 1999 && ['car', 'brick', 'pager', 'sat', 'bar', 'flip', 'slider', 'qwerty', 'pda'].includes(i.form), odds: { c: 50, u: 30, r: 14, e: 5, l: .9, s: .1 } },
  { id: 'keys', n: 'Кнопочные хиты', d: '2000–2009: моноблоки, раскладушки, слайдеры', price: 750, lvl: 5, col: ['#1a4a8a', '#0a1a3a'], g: 'keyboard', pool: i => i.year >= 2000 && i.year <= 2010 && ['bar', 'flip', 'slider', 'swivel'].includes(i.form), odds: { c: 58, u: 28, r: 10.5, e: 3, l: .45, s: .05 } },
  { id: 'stylus', n: 'Стилус и QWERTY', d: 'КПК, коммуникаторы, BlackBerry', price: 1900, lvl: 8, col: ['#2a2a3a', '#4a4a7a'], g: 'pin', pool: i => ['pda', 'qwerty', 'swivel'].includes(i.form), odds: { c: 0, u: 52, r: 33, e: 12, l: 2.7, s: .3 } },
  { id: 'smart', n: 'Смартфоны', d: '2007–2015: первые сенсорные', price: 720, lvl: 10, col: ['#2a6ad0', '#0a1a4a'], g: 'phone', pool: i => i.year >= 2007 && i.year <= 2015 && i.form === 'touch', odds: { c: 55, u: 29, r: 12, e: 3.4, l: .55, s: .05 } },
  { id: 'flag', n: 'Флагманы', d: '2016–2026: безрамочные, камеры, ИИ', price: 880, lvl: 14, col: ['#7a3ad0', '#1a0a3a'], g: 'star', pool: i => i.year >= 2016 && ['touch', 'clam', 'fold', 'swivel'].includes(i.form), odds: { c: 54, u: 29, r: 12.5, e: 3.8, l: .6, s: .1 } },
  { id: 'fold', n: 'Складные', d: 'Книжки и раскладушки с гибким экраном', price: 3600, lvl: 20, col: ['#d03a8a', '#3a0a2a'], g: 'layers', pool: i => ['fold', 'clam'].includes(i.form) && i.year >= 2019, odds: { u: 20, r: 50, e: 24, l: 5, s: 1 } },
  { id: 'museum', n: 'Музейный кейс', d: 'Только эпические и выше', price: 6800, lvl: 28, col: ['#d8b060', '#3a2a0a'], g: 'crown', pool: () => true, odds: { e: 86, l: 13.2, s: .8 } }
];
W2.CASES.forEach(c => { SG.boostOdds(c.odds); SG.fairPrice(c, W2.RAR, 1.08 * 1.99, 1.45); });
W2.CASE = {}; W2.CASES.forEach(c => W2.CASE[c.id] = c);
W2.UPG = [
  { id: 'shop', n: 'Мастерская', d: '+5% к цене продажи устройств за уровень', max: 5, cost: [3000, 9000, 26000, 70000, 180000], g: 'gear' },
  { id: 'ant', n: 'Мощная антенна', d: 'Игры оценки проще на 10% за уровень', max: 5, cost: [2500, 8000, 22000, 60000, 150000], g: 'signal' },
  { id: 'cat', n: 'Каталог коллекционера', d: 'Выше шанс редких устройств', max: 5, cost: [5000, 15000, 45000, 120000, 300000], g: 'clover' },
  { id: 'rest', n: 'Реставратор', d: 'Чаще выпадают устройства «в коробке» и «запечатанные»', max: 3, cost: [8000, 30000, 90000], g: 'sparkle' },
  { id: 'dock', n: 'Док-станция', d: 'Хранилище приносит доход: 0,5% стоимости оценённых устройств в час за уровень', max: 3, cost: [20000, 70000, 200000], g: 'bolt' }
];
W2.UPGM = {}; W2.UPG.forEach(u => W2.UPGM[u.id] = u);
})(window.SG);
