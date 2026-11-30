/* miron1126 TechVerse — Перерождение 3: «Мир сборки ПК». База запчастей 1981–2026, платформы, периферия, кейсы.
 * Названия моделей — исторические факты; логотипов и фирменной графики нет, всё нарисовано заново (w3art.js). */
'use strict';
(function (SG) {
const W3 = SG.W3 = {};

W3.RAR = {
  c: { n: 'Обычная', col: '#9aa4b2', base: 90, lvl: 0, w: 55 },
  u: { n: 'Необычная', col: '#3ecf6e', base: 225, lvl: 1, w: 27 },
  r: { n: 'Редкая', col: '#3b8cff', base: 630, lvl: 2, w: 12 },
  e: { n: 'Эпическая', col: '#b45cff', base: 1800, lvl: 3, w: 4.3 },
  l: { n: 'Легендарная', col: '#ffb020', base: 6800, lvl: 4, w: .55 },
  s: { n: 'Секретная', col: '#ff2d6f', base: 30000, lvl: 5, w: .08 }
};
W3.ORDER = ['c', 'u', 'r', 'e', 'l', 's'];
W3.ERA = {
  1: { n: '1981–1999', t: 'Эпоха бежевых корпусов', m: 1, lv: 1 },
  2: { n: '2000–2011', t: 'Эпоха гигагерц', m: 3.5, lv: 16 },
  3: { n: '2011–2026', t: 'Эпоха RGB и ИИ', m: 12, lv: 40 }
};
W3.eraOf = y => y < 2000 ? 1 : y < 2011 ? 2 : 3;
W3.TYPES = {
  case: { n: 'Корпус', nn: 'Корпуса', g: 'monitor' },
  mb: { n: 'Материнская плата', nn: 'Материнские платы', g: 'layers' },
  cpu: { n: 'Процессор', nn: 'Процессоры', g: 'chip' },
  cool: { n: 'Охлаждение', nn: 'Охлаждение', g: 'weather' },
  ram: { n: 'Память', nn: 'Память', g: 'slider' },
  gpu: { n: 'Видеокарта', nn: 'Видеокарты', g: 'photo' },
  sto: { n: 'Накопитель', nn: 'Накопители', g: 'disk' },
  psu: { n: 'Блок питания', nn: 'Блоки питания', g: 'bolt' },
  per: { n: 'Периферия', nn: 'Периферия', g: 'keyboard' },
  media: { n: 'Загрузочный носитель', nn: 'Носители с ОС', g: 'floppy' }
};
W3.SLOTS = ['case', 'mb', 'cpu', 'cool', 'ram', 'gpu', 'sto', 'psu'];

/* ---------- платформы (сокеты) ---------- */
W3.PLAT = {
  xt: { n: 'IBM PC/XT (8088)', y: 1981, bus: ['isa8'], sto: ['mfm'] },
  at: { n: 'PC/AT (80286)', y: 1984, bus: ['isa8', 'isa'], sto: ['mfm', 'ide'] },
  i386: { n: '80386', y: 1986, bus: ['isa8', 'isa'], sto: ['mfm', 'ide'] },
  s3: { n: 'Socket 3 (486)', y: 1990, bus: ['isa', 'vlb', 'pci'], sto: ['ide'] },
  s7: { n: 'Socket 7 / Super 7', y: 1995, bus: ['isa', 'pci', 'agp'], sto: ['ide'] },
  s8: { n: 'Socket 8', y: 1995, bus: ['isa', 'pci'], sto: ['ide'] },
  s1: { n: 'Slot 1 / Socket 370', y: 1997, bus: ['pci', 'agp'], sto: ['ide'] },
  sA: { n: 'Slot A', y: 1999, bus: ['pci', 'agp'], sto: ['ide'] },
  s462: { n: 'Socket A (462)', y: 2000, bus: ['pci', 'agp'], sto: ['ide', 'sata'] },
  s478: { n: 'Socket 478', y: 2000, bus: ['pci', 'agp'], sto: ['ide', 'sata'] },
  s754: { n: 'Socket 754/939', y: 2003, bus: ['pci', 'agp', 'pcie'], sto: ['ide', 'sata'] },
  lga775: { n: 'LGA 775', y: 2004, bus: ['pci', 'pcie'], sto: ['ide', 'sata'] },
  am2: { n: 'AM2/AM2+', y: 2006, bus: ['pci', 'pcie'], sto: ['ide', 'sata'] },
  lga1366: { n: 'LGA 1366', y: 2008, bus: ['pcie'], sto: ['sata'] },
  am3: { n: 'AM3/AM3+', y: 2009, bus: ['pci', 'pcie'], sto: ['sata'] },
  lga1156: { n: 'LGA 1156', y: 2009, bus: ['pci', 'pcie'], sto: ['sata'] },
  lga1155: { n: 'LGA 1155', y: 2011, bus: ['pcie'], sto: ['sata'] },
  lga2011: { n: 'LGA 2011', y: 2011, bus: ['pcie'], sto: ['sata'] },
  fm2: { n: 'FM2/FM2+', y: 2012, bus: ['pcie'], sto: ['sata'] },
  lga1150: { n: 'LGA 1150', y: 2013, bus: ['pcie'], sto: ['sata', 'nvme'] },
  lga1151: { n: 'LGA 1151', y: 2015, bus: ['pcie'], sto: ['sata', 'nvme'] },
  am4: { n: 'AM4', y: 2017, bus: ['pcie'], sto: ['sata', 'nvme'] },
  lga2066: { n: 'LGA 2066', y: 2017, bus: ['pcie'], sto: ['sata', 'nvme'] },
  lga1200: { n: 'LGA 1200', y: 2020, bus: ['pcie'], sto: ['sata', 'nvme'] },
  lga1700: { n: 'LGA 1700', y: 2021, bus: ['pcie'], sto: ['sata', 'nvme'] },
  am5: { n: 'AM5', y: 2022, bus: ['pcie'], sto: ['sata', 'nvme'] },
  str5: { n: 'sTR5', y: 2023, bus: ['pcie'], sto: ['sata', 'nvme'] },
  lga1851: { n: 'LGA 1851', y: 2024, bus: ['pcie'], sto: ['sata', 'nvme'] }
};
W3.BUS = { isa8: 'ISA 8 бит', isa: 'ISA 16 бит', vlb: 'VESA Local Bus', pci: 'PCI', agp: 'AGP', pcie: 'PCI Express' };
W3.RAM = { dip: 'DIP-микросхемы', simm30: 'SIMM 30-pin', simm72: 'SIMM 72-pin', sdram: 'SDRAM DIMM', ddr: 'DDR', ddr2: 'DDR2', ddr3: 'DDR3', ddr4: 'DDR4', ddr5: 'DDR5' };
W3.STO = { mfm: 'MFM', ide: 'IDE (PATA)', sata: 'SATA', nvme: 'M.2 NVMe' };
W3.FORM = { xt: 'XT (десктоп)', at: 'AT / Baby AT', atx: 'ATX' };

/* ---------- запчасти ----------
 * cpu:  название|год|редкость|платформа|производительность|TDP
 * mb:   название|год|редкость|платформа|память|форм-фактор
 * gpu:  название|год|редкость|шина|производительность|TDP|вентиляторы
 * ram:  название|год|редкость|тип|объём, МБ
 * sto:  название|год|редкость|интерфейс|вид|объём, ГБ
 * psu:  название|год|редкость|ватт
 * case: название|год|редкость|форм-фактор|стиль
 * cool: название|год|редкость|TDP|вид */
const DB = {
cpu: `
Intel 8088 4,77 МГц|1981|u|xt|1|0
Intel 8088 из первой партии|1981|l|xt|1.1|0
Intel 8086 8 МГц|1982|r|xt|1.6|0
NEC V20 10 МГц|1984|r|xt|1.9|0
Intel 80286 6 МГц|1984|c|at|3|1
Intel 80286 12 МГц|1986|u|at|5|2
AMD Am286 16 МГц|1988|r|at|6|2
Harris 80C286 25 МГц|1990|e|at|8|2
Intel 80386SX 16 МГц|1988|c|i386|8|2
Intel 80386DX 16 МГц|1986|u|i386|10|3
Intel 80386DX 33 МГц|1988|r|i386|14|3
AMD Am386DX 40 МГц|1991|r|i386|17|3
Cyrix 486DLC 40 МГц|1992|e|i386|19|4
Intel 80486SX 25 МГц|1991|c|s3|20|3
Intel 80486DX 33 МГц|1990|u|s3|27|4
Intel 80486DX2 66 МГц|1992|u|s3|40|6
AMD Am486DX4 100 МГц|1994|r|s3|60|5
Cyrix Cx5x86 120 МГц|1995|r|s3|70|7
AMD Am5x86 133 МГц|1995|e|s3|76|6
Intel Pentium 60 (с FDIV-ошибкой)|1994|l|s7|80|15
Intel Pentium 133 МГц|1995|u|s7|110|11
AMD K5 PR133|1996|c|s7|95|12
Cyrix 6x86MX PR233|1997|c|s7|140|20
IDT WinChip C6 200|1997|r|s7|110|12
Intel Pentium MMX 233 МГц|1997|u|s7|160|17
AMD K6-2 350 МГц|1998|u|s7|190|14
AMD K6-III 450 МГц|1999|r|s7|240|18
Intel Pentium Pro 200 МГц|1995|e|s8|170|35
Intel Pentium II 233 МГц|1997|u|s1|200|35
Intel Celeron 300A|1998|e|s1|300|19
Intel Pentium II 450 МГц|1998|r|s1|330|27
Intel Pentium III 500 МГц|1999|u|s1|400|28
AMD Athlon 600 (Slot A)|1999|r|sA|480|45
Intel Pentium III 1000 МГц|2000|r|s1|650|33
AMD Duron 800 МГц|2000|c|s462|550|35
AMD Athlon 1000 Thunderbird|2000|u|s462|700|54
AMD Athlon XP 1800+|2001|u|s462|900|66
AMD Athlon XP 3200+|2003|r|s462|1300|77
Intel Pentium 4 1,5 ГГц|2000|c|s478|700|58
Intel Pentium 4 3,0 ГГц HT|2003|u|s478|1200|82
Intel Pentium 4 Extreme Edition 3,4|2004|e|s478|1500|103
Intel Pentium 4 4,0 ГГц (отменённый)|2004|s|s478|1700|115
AMD Athlon 64 3200+|2003|u|s754|1350|89
AMD Athlon 64 FX-57|2005|l|s754|1900|104
AMD Athlon 64 X2 4800+|2005|r|s754|2400|110
Intel Celeron D 2,4 ГГц|2004|c|lga775|900|73
Intel Pentium D 940|2006|c|lga775|2000|130
Intel Core 2 Duo E6600|2006|u|lga775|3000|65
Intel Core 2 Quad Q6600|2007|r|lga775|4200|105
Intel Core 2 Extreme QX9650|2007|e|lga775|5600|130
Intel Core 2 Duo E8400|2008|u|lga775|3600|65
Intel Tejas (прототип)|2004|s|lga775|2500|150
AMD Athlon 64 X2 6000+|2007|c|am2|2700|125
AMD Phenom X4 9950|2008|u|am2|3800|140
Intel Core i7-920|2008|r|lga1366|7200|130
Intel Core i7-980X Extreme|2010|l|lga1366|11000|130
AMD Phenom II X4 955|2009|u|am3|5000|125
AMD Phenom II X6 1090T|2010|r|am3|7000|125
Intel Core i3-530|2010|c|lga1156|3800|73
Intel Core i5-750|2009|u|lga1156|5600|95
Intel Core i5-2500K|2011|r|lga1155|9000|95
Intel Core i7-2600K|2011|r|lga1155|10500|95
Intel Core i7-3770K|2012|u|lga1155|11500|77
Intel Core i7-3960X Extreme|2011|e|lga2011|15000|130
AMD FX-8350|2012|u|am3|9500|125
AMD FX-9590|2013|e|am3|11000|220
AMD A10-7850K|2014|c|fm2|7000|95
Intel Core i5-4460|2014|c|lga1150|10000|84
Intel Core i7-4790K|2014|r|lga1150|13500|88
Intel Core i5-6600K|2015|u|lga1151|14000|91
Intel Core i7-7700K|2017|u|lga1151|17000|91
Intel Core i7-8700K|2017|r|lga1151|22000|95
Intel Core i9-9900K|2018|e|lga1151|27000|95
AMD Ryzen 7 1800X|2017|r|am4|21000|95
AMD Ryzen 5 3600|2019|u|am4|24000|65
AMD Ryzen 9 3950X|2019|e|am4|42000|105
AMD Ryzen 5 5600X|2020|u|am4|30000|65
AMD Ryzen 7 5800X3D|2022|e|am4|38000|105
Intel Core i9-7980XE|2017|e|lga2066|40000|165
Intel Core i5-11400F|2021|c|lga1200|26000|65
Intel Core i9-10900K|2020|r|lga1200|33000|125
Intel Core i5-12400F|2022|c|lga1700|32000|65
Intel Core i7-12700K|2021|u|lga1700|45000|125
Intel Core i9-13900K|2022|r|lga1700|60000|125
Intel Core i9-14900KS|2024|e|lga1700|66000|150
AMD Ryzen 5 7600|2023|c|am5|38000|65
AMD Ryzen 7 7800X3D|2023|r|am5|52000|120
AMD Ryzen 9 7950X|2022|e|am5|72000|170
AMD Ryzen 7 9800X3D|2024|l|am5|62000|120
AMD Ryzen 9 9950X3D|2025|l|am5|85000|170
Intel Core Ultra 5 245K|2024|c|lga1851|50000|125
Intel Core Ultra 7 265K|2024|u|lga1851|60000|125
Intel Core Ultra 9 285K|2024|r|lga1851|70000|125
AMD Threadripper 7980X|2023|l|str5|160000|350
Инженерный образец «MIRON-1126»|2026|s|am5|99000|126`,
mb: `
IBM 5150 System Board|1981|r|xt|dip|xt
XT-клон Turbo 10 МГц|1984|c|xt|dip|xt
IBM 5170 AT Board|1984|r|at|simm30|at
Baby AT 286 (Headland)|1987|c|at|simm30|at
AMI Mark II 386|1987|u|i386|simm30|at
Baby AT 386 (OPTi)|1990|c|i386|simm30|at
Baby AT 486 VLB (SiS)|1992|c|s3|simm72|at
ASUS PVI-486SP3|1994|u|s3|simm72|at
Intel Saturn 486 PCI|1994|r|s3|simm72|at
Intel Triton 430FX Baby AT|1995|c|s7|simm72|at
Gigabyte GA-5AX|1998|c|s7|sdram|atx
ASUS P5A Super 7|1998|u|s7|sdram|atx
Intel VS440FX|1996|e|s8|simm72|atx
Intel SE440BX|1998|c|s1|sdram|atx
ASUS P2B|1998|u|s1|sdram|atx
ABIT BH6|1998|r|s1|sdram|atx
ASUS CUSL2|2000|u|s1|sdram|atx
ASUS K7M (Slot A)|1999|r|sA|sdram|atx
ABIT KT7A|2000|u|s462|sdram|atx
EPoX 8RDA+|2002|c|s462|ddr|atx
ASUS A7N8X (nForce2)|2002|r|s462|ddr|atx
Intel D845|2002|c|s478|ddr|atx
ASUS P4P800|2003|u|s478|ddr|atx
ABIT IC7-MAX3|2003|r|s478|ddr|atx
ASUS K8V|2003|u|s754|ddr|atx
MSI K8N Neo|2004|c|s754|ddr|atx
DFI LANParty nF4 SLI-DR|2005|e|s754|ddr|atx
ASUS P5B|2006|u|lga775|ddr2|atx
Gigabyte GA-P35-DS3|2007|c|lga775|ddr2|atx
ASUS P5Q Deluxe|2008|r|lga775|ddr2|atx
ASUS Rampage Extreme (X48)|2008|e|lga775|ddr3|atx
Intel D5400XS «Skulltrail»|2008|s|lga775|ddr2|atx
ASUS M2N-SLI|2006|c|am2|ddr2|atx
Gigabyte GA-MA790X|2008|u|am2|ddr2|atx
ASUS P6T Deluxe|2008|r|lga1366|ddr3|atx
EVGA X58 Classified|2009|e|lga1366|ddr3|atx
MSI 760GM|2010|c|am3|ddr3|atx
ASUS Crosshair IV Formula|2010|r|am3|ddr3|atx
Gigabyte GA-990FXA-UD3|2011|u|am3|ddr3|atx
Gigabyte GA-H55M|2010|c|lga1156|ddr3|atx
ASUS P7P55D|2009|u|lga1156|ddr3|atx
ASRock Z77 Extreme4|2012|c|lga1155|ddr3|atx
ASUS P8Z68-V Pro|2011|u|lga1155|ddr3|atx
ASUS Maximus V Gene|2012|r|lga1155|ddr3|atx
ASUS Rampage IV Extreme|2011|e|lga2011|ddr3|atx
ASUS A88X-PRO|2014|c|fm2|ddr3|atx
ASUS Z97-A|2014|c|lga1150|ddr3|atx
MSI Z87 MPower|2013|u|lga1150|ddr3|atx
ASUS Z170-A|2015|c|lga1151|ddr4|atx
MSI Z270 Gaming M5|2017|u|lga1151|ddr4|atx
Gigabyte Z390 Aorus Master|2018|r|lga1151|ddr4|atx
MSI B450 Tomahawk|2018|c|am4|ddr4|atx
ASRock B550 Steel Legend|2020|c|am4|ddr4|atx
Gigabyte X570 Aorus Master|2019|u|am4|ddr4|atx
ASUS ROG Crosshair VI Hero|2017|r|am4|ddr4|atx
ASUS ROG Rampage VI Extreme|2017|e|lga2066|ddr4|atx
ASUS Prime B560-Plus|2021|c|lga1200|ddr4|atx
MSI Z490 Tomahawk|2020|u|lga1200|ddr4|atx
MSI PRO B660M-A DDR4|2022|c|lga1700|ddr4|atx
Gigabyte Z690 Aorus Elite|2021|u|lga1700|ddr5|atx
ASUS ROG Maximus Z790 Hero|2022|r|lga1700|ddr5|atx
ASUS TUF B650-Plus|2022|c|am5|ddr5|atx
MSI MAG X870 Tomahawk|2024|u|am5|ddr5|atx
ASUS ROG Crosshair X670E Hero|2022|r|am5|ddr5|atx
ASRock X870E Taichi|2024|e|am5|ddr5|atx
ASUS Pro WS TRX50-SAGE|2023|l|str5|ddr5|atx
MSI PRO Z890-P|2024|c|lga1851|ddr5|atx
ASUS ROG Maximus Z890 Hero|2024|r|lga1851|ddr5|atx`,
gpu: `
IBM MDA (монохромный текст)|1981|c|isa8|1|0|0
IBM CGA|1981|u|isa8|2|0|0
Hercules Graphics Card|1982|r|isa8|3|0|0
IBM PGC (профессиональная)|1984|s|isa8|20|10|0
IBM EGA|1984|u|isa8|5|0|0
Paradise VGA|1988|c|isa|7|1|0
Tseng ET3000 SVGA|1987|r|isa|8|1|0
Trident TVGA 8900|1991|c|isa|10|1|0
Cirrus Logic GD5434|1994|c|vlb|22|2|0
Tseng ET4000/W32|1993|r|vlb|20|2|0
S3 Trio64V+|1995|u|pci|30|3|0
Matrox Millennium|1995|r|pci|40|4|0
S3 ViRGE|1996|c|pci|35|4|0
Rendition Vérité V1000|1996|r|pci|60|5|0
3dfx Voodoo Graphics|1996|e|pci|80|6|0
3dfx Voodoo2 12 МБ|1998|e|pci|130|8|0
NVIDIA RIVA TNT|1998|u|agp|120|8|0
ATI Rage 128|1999|u|agp|140|9|0
Matrox G400|1999|r|agp|160|10|0
NVIDIA RIVA TNT2 Ultra|1999|r|agp|170|10|1
3dfx Voodoo3 3000|1999|r|agp|180|15|0
NVIDIA GeForce 256 DDR|1999|l|agp|260|16|1
NVIDIA GeForce2 GTS|2000|u|agp|300|20|1
ATI Radeon DDR|2000|u|agp|310|21|1
3dfx Voodoo5 5500|2000|e|agp|330|30|2
3dfx Voodoo5 6000 (прототип)|2000|s|agp|600|60|4
NVIDIA GeForce3|2001|r|agp|450|30|1
NVIDIA GeForce4 Ti 4200|2002|u|agp|600|33|1
ATI Radeon 9700 Pro|2002|e|agp|900|37|1
ATI Radeon 9600 Pro|2003|c|agp|650|20|1
NVIDIA GeForce FX 5800 Ultra|2003|r|agp|850|74|1
NVIDIA GeForce 6800 GT|2004|r|pcie|1500|67|1
ATI Radeon X800 XT|2004|r|pcie|1600|70|1
NVIDIA GeForce 7800 GTX|2005|e|pcie|2400|80|1
ATI Radeon X1950 XTX|2006|e|pcie|3200|125|1
NVIDIA GeForce 8800 GTX|2006|l|pcie|5000|145|1
NVIDIA GeForce 8600 GT|2007|c|pcie|2000|47|1
NVIDIA GeForce 9800 GT|2008|c|pcie|4000|105|1
ATI Radeon HD 4870|2008|r|pcie|6500|150|1
NVIDIA GeForce GTX 285|2009|u|pcie|7500|183|1
ATI Radeon HD 5870|2009|e|pcie|10000|188|1
NVIDIA GeForce GTX 480|2010|u|pcie|11000|250|1
AMD Radeon HD 6970|2010|u|pcie|11000|250|1
NVIDIA GeForce GTX 580|2010|r|pcie|13000|244|1
NVIDIA GeForce GTX 680|2012|r|pcie|18000|195|1
AMD Radeon HD 7970|2012|r|pcie|18500|250|1
AMD Radeon R9 290X|2013|u|pcie|24000|290|1
NVIDIA GeForce GTX 750 Ti|2014|c|pcie|12000|60|1
NVIDIA GeForce GTX 970|2014|u|pcie|25000|145|2
NVIDIA GeForce GTX 1060 6 ГБ|2016|c|pcie|30000|120|2
AMD Radeon RX 580|2017|c|pcie|29000|185|2
AMD Radeon RX Vega 64|2017|u|pcie|45000|295|1
NVIDIA GeForce GTX 1080 Ti|2017|e|pcie|55000|250|2
NVIDIA GeForce RTX 2080 Ti|2018|e|pcie|70000|260|2
NVIDIA GeForce RTX 3060|2021|c|pcie|50000|170|2
NVIDIA GeForce RTX 3080|2020|r|pcie|90000|320|2
AMD Radeon RX 6800 XT|2020|r|pcie|88000|300|3
NVIDIA GeForce RTX 3090|2020|e|pcie|105000|350|3
Intel Arc A770|2022|u|pcie|70000|225|2
AMD Radeon RX 7900 XTX|2022|e|pcie|140000|355|3
NVIDIA GeForce RTX 4090|2022|l|pcie|190000|450|3
NVIDIA GeForce RTX 4060|2023|c|pcie|62000|115|2
NVIDIA GeForce RTX 4070 Super|2024|u|pcie|100000|220|2
Intel Arc B580|2024|c|pcie|85000|190|2
AMD Radeon RX 9070 XT|2025|r|pcie|150000|304|3
NVIDIA GeForce RTX 5070|2025|u|pcie|125000|250|2
NVIDIA GeForce RTX 5090|2025|l|pcie|260000|575|3
Инженерная видеокарта SG-X «Аврора»|2026|s|pcie|300000|400|3`,
ram: `
DIP-микросхемы 64 КБ|1981|c|dip|0.0625
DIP-микросхемы 256 КБ|1983|u|dip|0.25
DIP 640 КБ (полный набор)|1985|r|dip|0.625
SIMM 30-pin 256 КБ|1986|c|simm30|0.25
SIMM 30-pin 1 МБ|1988|u|simm30|1
SIMM 30-pin 4 МБ|1991|r|simm30|4
SIMM 72-pin 4 МБ FPM|1993|c|simm72|4
SIMM 72-pin 16 МБ EDO|1995|u|simm72|16
SIMM 72-pin 32 МБ EDO|1997|r|simm72|32
SDRAM PC66 32 МБ|1997|c|sdram|32
SDRAM PC100 64 МБ|1998|c|sdram|64
SDRAM PC133 256 МБ|1999|u|sdram|256
DDR-266 256 МБ|2001|c|ddr|256
DDR-400 512 МБ|2003|u|ddr|512
DDR-400 2×512 МБ Dual Channel|2004|r|ddr|1024
DDR2-667 1 ГБ|2005|c|ddr2|1024
DDR2-800 2 ГБ|2007|u|ddr2|2048
DDR2-1066 2×2 ГБ|2008|r|ddr2|4096
DDR3-1333 4 ГБ|2009|c|ddr3|4096
DDR3-1600 8 ГБ|2011|u|ddr3|8192
DDR3-2400 2×8 ГБ|2013|r|ddr3|16384
DDR4-2400 8 ГБ|2015|c|ddr4|8192
DDR4-3200 16 ГБ|2017|u|ddr4|16384
DDR4-3600 2×16 ГБ RGB|2019|r|ddr4|32768
DDR4-4400 2×32 ГБ|2020|e|ddr4|65536
DDR5-4800 16 ГБ|2021|c|ddr5|16384
DDR5-6000 2×16 ГБ RGB|2023|u|ddr5|32768
DDR5-8000 2×24 ГБ|2024|r|ddr5|49152
DDR5-8400 CUDIMM 2×48 ГБ|2025|e|ddr5|98304
Инженерная память «DDR6» (прототип)|2026|s|ddr5|131072`,
sto: `
IBM 10 МБ (для XT)|1983|r|mfm|hdd|0.01
Seagate ST-225 20 МБ|1984|u|mfm|hdd|0.02
Miniscribe 3425 20 МБ|1986|c|mfm|hdd|0.02
Conner CP-3044 40 МБ|1990|c|ide|hdd|0.04
Quantum Fireball 1,2 ГБ|1996|u|ide|hdd|1.2
Western Digital Caviar 2,1 ГБ|1996|c|ide|hdd|2.1
IBM Deskstar 75GXP 30 ГБ|2000|u|ide|hdd|30
Seagate Barracuda 7200.7 80 ГБ|2003|c|ide|hdd|80
Maxtor DiamondMax 9 160 ГБ|2003|u|ide|hdd|160
Western Digital Raptor 36 ГБ|2003|e|sata|hdd|36
Seagate Barracuda 7200.10 320 ГБ|2006|c|sata|hdd|320
Intel X25-M 80 ГБ|2008|e|sata|ssd|80
WD Caviar Black 1 ТБ|2009|u|sata|hdd|1000
OCZ Vertex 2 120 ГБ|2010|r|sata|ssd|120
Samsung 840 EVO 250 ГБ|2013|c|sata|ssd|250
Samsung 950 Pro 512 ГБ|2015|r|nvme|nvme|512
WD Blue 4 ТБ|2016|c|sata|hdd|4000
Crucial MX500 1 ТБ|2018|c|sata|ssd|1000
Samsung 970 EVO Plus 1 ТБ|2019|u|nvme|nvme|1000
WD Black SN850X 2 ТБ|2022|u|nvme|nvme|2000
Samsung 990 Pro 4 ТБ|2023|r|nvme|nvme|4000
Crucial T705 2 ТБ (PCIe 5.0)|2024|e|nvme|nvme|2000
NVMe PCIe 6.0 (инженерный образец)|2026|s|nvme|nvme|8000`,
psu: `
Блок питания XT 63 Вт|1981|c|63
Блок питания AT 150 Вт|1986|c|150
Блок питания AT 200 Вт|1992|c|200
Блок питания ATX 250 Вт|1997|c|250
Блок питания ATX 300 Вт|1999|c|300
Блок питания ATX 350 Вт|2002|c|350
Блок питания ATX 450 Вт 80 Plus|2007|u|450
Seasonic 650 Вт Gold|2012|u|650
Corsair HX1000|2013|r|1000
be quiet! Dark Power 1200 Вт Titanium|2019|e|1200
Блок питания ATX 3.1 1600 Вт Platinum|2024|e|1600`,
case: `
Бежевый десктоп в стиле IBM PC|1981|c|xt|desk
Бежевый AT Desktop|1986|c|at|desk
AT Mini-Tower с кнопкой Turbo|1991|u|at|mini
Бежевый Big Tower|1994|r|at|big
Бежевый ATX Midi-Tower|1998|c|atx|mini
Серебристый ATX с окном|2003|u|atx|silver
Моддинг-корпус с неоновой подсветкой|2004|e|atx|neon
Antec P180|2005|r|atx|black
Lian Li PC-A70 (алюминий)|2006|r|atx|silver
Прозрачный акриловый корпус|2007|e|atx|acrylic
Корпус-холодильник (моддинг)|2008|s|atx|fridge
NZXT H510|2019|u|atx|glass
Lian Li O11 Dynamic|2018|e|atx|rgb
Corsair 5000D Airflow|2021|u|atx|glass
Fractal North (дерево и сетка)|2022|r|atx|wood
Золотой выставочный корпус|2026|s|atx|gold`,
cool: `
Пассивный радиатор|1989|c|8|rad
Радиатор с вентилятором для 486|1993|c|20|fan
Кулер Socket 7|1996|c|25|fan
Кулер для Slot 1|1998|c|45|fan
Thermaltake Volcano|2002|u|90|fan
Zalman CNPS7000 «цветок»|2003|r|110|flower
Фреоновый чиллер (экстрим)|2005|s|600|chill
Боксовый кулер LGA 775|2006|c|95|fan
Cooler Master Hyper 212|2008|u|160|tower
Кастомная водянка с резервуаром|2010|e|400|loop
Corsair H100i (СЖО 240 мм)|2013|r|250|aio
Noctua NH-D15|2014|e|250|tower
Wraith Prism RGB|2019|c|105|rgb
СЖО 360 мм с LCD-экраном|2022|e|350|aio`
};
// периферия: название|год|редкость|слот
const PER = `
Акустический каплер 300 бод|1981|r|modem
Модем 1200 бод (Hayes-совместимый)|1984|c|modem
Модем 2400 бод|1987|c|modem
US Robotics Sportster 14.4|1993|u|modem
ZyXEL U-336E|1995|l|modem
Модем 28.8 Кбит/с|1995|c|modem
ISDN-адаптер|1997|r|modem
56K модем V.90|1998|u|modem
ADSL-модем|2001|u|modem
Кабельный модем DOCSIS|2003|c|modem
Wi-Fi роутер 802.11g|2004|c|modem
Wi-Fi 6 роутер|2020|u|modem
Спутниковый интернет-терминал|2021|e|modem
Mesh-система Wi-Fi 7|2024|r|modem
Мышь Xerox (прототип)|1981|s|mouse
Шариковая мышь, 2 кнопки|1983|c|mouse
Мышь «бочонок» на COM-порту|1985|u|mouse
Трекбол Logitech|1990|r|mouse
Мышь с колёсиком (PS/2)|1996|c|mouse
Razer Boomslang|1999|e|mouse
IntelliMouse Optical|1999|r|mouse
Logitech MX500|2002|u|mouse
Logitech G5|2005|u|mouse
Logitech G Pro X Superlight|2020|r|mouse
Беспроводная мышь 8000 Гц|2024|e|mouse
IBM Model F|1981|e|kb
Электроника МС 7004|1985|r|kb
IBM Model M|1985|l|kb
Microsoft Natural Keyboard|1994|u|kb
Мембранная клавиатура PS/2|1995|c|kb
Logitech G15 с экранчиком|2005|r|kb
Optimus Maximus (OLED-клавиши)|2007|s|kb
Механика на синих свитчах|2010|u|kb
Razer BlackWidow|2014|u|kb
Клавиатура 60% с авторскими колпачками|2020|r|kb
Аналоговая клавиатура на датчиках Холла|2023|e|kb
Монохромный зелёный монитор|1981|c|mon
IBM 5151|1981|r|mon
CGA-монитор|1983|u|mon
EGA-монитор|1985|u|mon
VGA-монитор 14″ ЭЛТ|1990|c|mon
SVGA 17″ ЭЛТ|1996|u|mon
Sony Trinitron 21″|1998|e|mon
Sony GDM-FW900|2000|l|mon
ЖК-монитор 17″ 4:3|2003|c|mon
ЖК-монитор 22″ 16:10|2007|u|mon
27″ 1440p 144 Гц|2016|r|mon
Ультраширокий 49″|2021|r|mon
OLED 4K 240 Гц|2024|e|mon
PC-спикер|1981|c|audio
AdLib|1987|u|audio
Roland MT-32|1987|l|audio
Sound Blaster 2.0|1989|r|audio
Sound Blaster 16|1992|u|audio
Gravis Ultrasound|1992|e|audio
Активные колонки 2.0|1996|c|audio
Sound Blaster Live!|1998|u|audio
Колонки 5.1|2002|u|audio
Sound Blaster X-Fi|2005|r|audio
Наушники с шумоподавлением|2019|u|audio
Студийные мониторы|2015|r|audio
Микрофон-«палочка» на подставке|1993|c|mic
Гарнитура с микрофоном|1999|c|mic
Shure SM7B|2001|e|mic
Конденсаторный USB-микрофон|2009|u|mic
XLR-микрофон с аудиоинтерфейсом|2016|r|mic
Стрим-сет: микрофон на пантографе|2020|e|mic
Epson MX-80|1981|r|print
Матричный принтер|1982|c|print
HP LaserJet|1984|u|print
Перьевой плоттер|1985|e|print
Струйный принтер|1994|c|print
Цветной лазерный принтер|2005|u|print
3D-принтер|2014|r|print
Джойстик для игрового порта|1983|c|pad
Gravis GamePad|1991|u|pad
SideWinder Force Feedback Pro|1997|r|pad
USB-геймпад|2003|c|pad
Геймпад от консоли для ПК|2005|u|pad
Руль с педалями|2006|u|pad
VR-шлем|2016|e|pad
Кокпит авиасимулятора|2022|l|pad
Connectix QuickCam (ч/б)|1994|r|cam
Веб-камера 0,3 Мп|2002|c|cam
Веб-камера 720p|2008|c|cam
Logitech C920|2012|u|cam
4K веб-камера|2020|r|cam`;
W3.PSLOT = { modem: 'Связь', mouse: 'Мышь', kb: 'Клавиатура', mon: 'Монитор', audio: 'Звук', mic: 'Микрофон', print: 'Принтер', pad: 'Игровое', cam: 'Камера' };
W3.PBOOST = { c: .02, u: .04, r: .07, e: .11, l: .18, s: .3 };

/* ---------- сборка базы ---------- */
const slug = s => s.toLowerCase().replace(/[^a-z0-9а-яё]+/gi, '-').replace(/^-|-$/g, '');
W3.ITEMS = []; W3.BYID = {};
const add = it => { let id = it.t + '-' + slug(it.name); while (W3.BYID[id]) id += '-x'; it.id = id; it.era = W3.eraOf(it.year); W3.ITEMS.push(it); W3.BYID[id] = it; return it; };
for (const t in DB) DB[t].trim().split('\n').forEach(line => {
  const f = line.split('|').map(x => x.trim()), it = { t, name: f[0], year: +f[1], r: f[2] };
  if (t === 'cpu') Object.assign(it, { plat: f[3], perf: +f[4], tdp: +f[5] });
  if (t === 'mb') Object.assign(it, { plat: f[3], ram: f[4], form: f[5] });
  if (t === 'gpu') Object.assign(it, { bus: f[3], perf: +f[4], tdp: +f[5], fans: +f[6] });
  if (t === 'ram') Object.assign(it, { ram: f[3], kb: Math.round(+f[4] * 1024) });
  if (t === 'sto') Object.assign(it, { iface: f[3], kind: f[4], gb: +f[5] });
  if (t === 'psu') Object.assign(it, { w: +f[3] });
  if (t === 'case') Object.assign(it, { form: f[3], style: f[4] });
  if (t === 'cool') Object.assign(it, { tdp: +f[3], kind: f[4] });
  add(it);
});
PER.trim().split('\n').forEach(line => { const f = line.split('|').map(x => x.trim()); add({ t: 'per', name: f[0], year: +f[1], r: f[2], slot: f[3] }); });

// загрузочные носители: x86-совместимые системы из Мира систем
const NOT_X86 = /^(cp-m|windows-ce|windows-rt|raspberry|chromeos$|unix-v7|bsd-4-3|solaris-2-6|hp-ux|aix|irix|xerox|atari|amigaos|morphos|risc-os|nextstep|oberon|geos$|mac|apple)/;
W3.mediaKind = y => y < 1988 ? 'fd525' : y < 1996 ? 'fd35' : y < 2006 ? 'cd' : 'usb';
W3.MEDIA = { fd525: 'Дискета 5,25″', fd35: 'Дискета 3,5″', cd: 'Компакт-диск', usb: 'Загрузочная флешка' };
W3.buildMedia = () => {
  if (W3._media) return; W3._media = 1;
  (SG.ITEMS || []).filter(i => i.dev === 'pc' && ['dos', 'win', 'lin', 'unx', 'ret', 'rom'].includes(i.g) && !NOT_X86.test(i.id) && i.year <= 2026).forEach(os => {
    const k = W3.mediaKind(os.year); add({ t: 'media', name: os.name, year: os.year, r: os.r, os: os.id, kind: k });
  });
};

/* ---------- кейсы ---------- */
const parts = ['case', 'mb', 'cpu', 'cool', 'ram', 'gpu', 'sto', 'psu'];
W3.CASES = [
  { id: 'e1parts', era: 1, n: 'Барахолка 80-х и 90-х', d: 'Любые запчасти 1981–1999', price: 450, lvl: 1, types: parts, odds: { c: 56, u: 28, r: 11, e: 4, l: .8, s: .2 }, col: ['#e8dcc0', '#b8a070'], g: 'box' },
  { id: 'e1media', era: 1, n: 'Дискеты и компакт-диски', d: 'Загрузочные носители с системами до 1999 года', price: 380, lvl: 1, types: ['media'], odds: { c: 40, u: 30, r: 18, e: 9, l: 3, s: 0 }, col: ['#3a6ad0', '#1a2a6a'], g: 'floppy' },
  { id: 'e1per', era: 1, n: 'Ретро-периферия', d: 'Модемы, мыши, клавиатуры, мониторы до 1999 года', price: 520, lvl: 2, types: ['per'], odds: { c: 50, u: 28, r: 14, e: 6, l: 1.6, s: .4 }, col: ['#d0a040', '#6a4a10'], g: 'keyboard' },
  { id: 'e1core', era: 1, n: 'Процессор и плата', d: 'Процессоры и материнские платы 1981–1999', price: 650, lvl: 3, types: ['cpu', 'mb'], odds: { c: 46, u: 32, r: 15, e: 5.5, l: 1.2, s: .3 }, col: ['#3ac06a', '#0a4a2a'], g: 'chip' },
  { id: 'e1gfx', era: 1, n: 'Видеокарты 80-х и 90-х', d: 'От MDA и CGA до первых 3D-ускорителей', price: 600, lvl: 5, types: ['gpu'], odds: { c: 44, u: 30, r: 17, e: 7, l: 1.6, s: .4 }, col: ['#d03a3a', '#4a0a0a'], g: 'photo' },
  { id: 'e2parts', era: 2, n: 'Компьютерный рынок нулевых', d: 'Любые запчасти 2000–2011', price: 1500, lvl: 16, types: parts, odds: { c: 56, u: 28, r: 11, e: 4, l: .8, s: .2 }, col: ['#c0c8d0', '#5a6a7a'], g: 'box' },
  { id: 'e2media', era: 2, n: 'CD, DVD и первые флешки', d: 'Системы 2000–2011 годов', price: 1250, lvl: 16, types: ['media'], odds: { c: 40, u: 30, r: 18, e: 9, l: 3, s: 0 }, col: ['#7a8ad0', '#2a2a6a'], g: 'disk' },
  { id: 'e2per', era: 2, n: 'Периферия нулевых', d: 'ADSL, оптические мыши, ЖК-мониторы, 5.1', price: 1700, lvl: 17, types: ['per'], odds: { c: 50, u: 28, r: 14, e: 6, l: 1.6, s: .4 }, col: ['#40a0d0', '#0a3a5a'], g: 'keyboard' },
  { id: 'e2core', era: 2, n: 'Сокеты нулевых', d: 'Процессоры и платы 2000–2011', price: 2200, lvl: 18, types: ['cpu', 'mb'], odds: { c: 46, u: 32, r: 15, e: 5.5, l: 1.2, s: .3 }, col: ['#5ad08a', '#0a3a2a'], g: 'chip' },
  { id: 'e2gfx', era: 2, n: 'Видеокарты нулевых', d: 'GeForce, Radeon и последние 3dfx', price: 2000, lvl: 20, types: ['gpu'], odds: { c: 44, u: 30, r: 17, e: 7, l: 1.6, s: .4 }, col: ['#3ad06a', '#0a3a1a'], g: 'photo' },
  { id: 'secret', era: 0, n: 'Закрытый склад', d: 'Только эпические и выше — из любых эпох', price: 16000, lvl: 30, types: parts.concat(['per']), odds: { e: 86, l: 12.5, s: 1.5 }, col: ['#2a2a2a', '#d8b060'], g: 'lock' },
  { id: 'e3parts', era: 3, n: 'Магазин комплектующих', d: 'Любые запчасти 2011–2026', price: 5200, lvl: 40, types: parts, odds: { c: 56, u: 28, r: 11, e: 4, l: .8, s: .2 }, col: ['#7a3ad0', '#1a0a3a'], g: 'box' },
  { id: 'e3media', era: 3, n: 'Флешки с системами', d: 'Windows 8–11, свежие Linux и BSD', price: 4300, lvl: 40, types: ['media'], odds: { c: 40, u: 30, r: 18, e: 9, l: 3, s: 0 }, col: ['#3ad0d0', '#0a3a4a'], g: 'download' },
  { id: 'e3per', era: 3, n: 'Геймерская периферия', d: 'Wi-Fi 7, OLED, мыши на 8000 Гц', price: 5800, lvl: 41, types: ['per'], odds: { c: 50, u: 28, r: 14, e: 6, l: 1.6, s: .4 }, col: ['#ff3a8a', '#3a0a2a'], g: 'keyboard' },
  { id: 'e3core', era: 3, n: 'Платформы 2010-х и 2020-х', d: 'Ryzen, Core, Threadripper и платы к ним', price: 7600, lvl: 42, types: ['cpu', 'mb'], odds: { c: 46, u: 32, r: 15, e: 5.5, l: 1.2, s: .3 }, col: ['#ff8a3a', '#4a1a0a'], g: 'chip' },
  { id: 'e3gfx', era: 3, n: 'RTX и Radeon', d: 'Видеокарты с трассировкой лучей', price: 7000, lvl: 45, types: ['gpu'], odds: { c: 44, u: 30, r: 17, e: 7, l: 1.6, s: .4 }, col: ['#3aff8a', '#0a3a1a'], g: 'photo' }
];
W3.CASES.forEach(c => { SG.boostOdds(c.odds); const e = c.era ? W3.ERA[c.era].m : 3; if (!c.era) { c.price = 34000; return; } SG.fairPrice(c, W3.RAR, e * (c.types.length === 1 && (c.types[0] === 'gpu') ? 1.25 : c.types[0] === 'media' ? .5 : 1) * .75, .62); });
W3.CASE = {}; W3.CASES.forEach(c => W3.CASE[c.id] = c);
W3.pool = c => { W3.buildMedia(); return c._pool || (c._pool = W3.ITEMS.filter(i => c.types.includes(i.t) && (c.era === 0 || (i.t === 'per' ? W3.eraOf(i.year) === c.era : i.era === c.era)))); };

/* ---------- улучшения ---------- */
W3.UPG = [
  { id: 'slots', n: 'Офис побольше', d: '+1 место для ПК в офисе (пассивный доход)', g: 'home', max: 6, cost: [4000, 15000, 50000, 150000, 400000, 1000000] },
  { id: 'luck', n: 'Связи на радиорынке', d: 'Редкие запчасти выпадают чаще', g: 'clover', max: 5, cost: [3000, 12000, 40000, 120000, 360000] },
  { id: 'shop', n: 'Скидки поставщика', d: '−6% в магазине и +4% к продаже ПК', g: 'tag', max: 5, cost: [2500, 10000, 35000, 100000, 300000] },
  { id: 'oc', n: 'Стенд для разгона', d: 'Тесты ПК проходить легче', g: 'bolt', max: 5, cost: [2000, 8000, 30000, 90000, 260000] },
  { id: 'ups', n: 'Источник бесперебойного питания', d: 'Офис копит доход дольше (+4 часа)', g: 'battery', max: 4, cost: [5000, 25000, 90000, 300000] }
];
W3.UPGM = {}; W3.UPG.forEach(u => W3.UPGM[u.id] = u);
W3.buildMedia();
})(window.SG);
