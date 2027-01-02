/* ===== ALL SETTINGS + VALIDATION RULES LIVE HERE — edit freely ===== */
const IP = ["IP20","IP21","IP23","IP30","IP31","IP40","IP41","IP42","IP43","IP44","IP45","IP52","IP53","IP54","IP55","IP56","IP57","IP65","IP66","IP67","IP68"];
const CONFIG = {
  firebase: {
    apiKey:"AIzaSyALx9PQ6eBVcBgBjc_fKhbnq91BV5WiGi8",
    authDomain:"noor-88d88.firebaseapp.com",
    projectId:"noor-88d88",
    storageBucket:"noor-88d88.firebasestorage.app",
    messagingSenderId:"1090985815108",
    appId:"1:1090985815108:web:16a770d9236a26aa652011"
  },
  adminUids: ["HMSqWwbh6YMoKU6REIyWz6rqO532"],// Firebase Auth UID(s) of admins
  // Telegram alert to the admin when a new company registers. Leave both empty to turn it off.
  // 1) In Telegram open @BotFather -> /newbot -> copy the token.  2) Send any message to your new bot.
  // 3) Open https://api.telegram.org/bot<TOKEN>/getUpdates and copy "chat":{"id":NUMBER}.
  // Note: this file is public, so anyone could use the token to message YOU. If that happens, revoke it in @BotFather.
  telegram: { token: "9213157732:AAEzgjDhgBaHaOU-E029fC1DOY7tBnwxkks", chatId: "129051601" },
  cities: [["Baghdad","بغداد"],["Basra","البصرة"],["Mosul","الموصل"],["Erbil","أربيل"],["Sulaymaniyah","السليمانية"],["Duhok","دهوك"],["Kirkuk","كركوك"],["Najaf","النجف"],["Karbala","كربلاء"],["Nasiriyah","الناصرية"],["Amarah","العمارة"],["Diwaniyah","الديوانية"],["Hillah","الحلة"],["Kut","الكوت"],["Ramadi","الرمادي"],["Fallujah","الفلوجة"],["Tikrit","تكريت"],["Baqubah","بعقوبة"],["Samawah","السماوة"]],
  brands: ["Pylontech","Huawei","Sungrow","Growatt","Deye","Felicity","Dyness","BYD","Victron","Voltronic","Must","SRNE","Jinko","Longi","Trina","Canadian Solar","JA Solar","Philadelphia Solar","Solis","Solax","GoodWe","Solplanet","Chisage","iTel","Horizon","LVTOPSUN","Hithium","EVE","BasenGreen","Sako","AlpSolarr","Sofar","Better Energy","AIKO","Livoltek"],
  limits: {
    cyclesMax: { LFP:15000, NMC:6000, LEAD:3000 },
    kwhTol: 0.05,                   // kWh vs V x Ah / 1000
    maxC: 2.05,                     // max current x V must not exceed this C-rate of capacity (many LFP packs allow 1.2–2C; peak current goes in peakA)
    lowV: [44,58], smallV: [[11,15],[22,30]], highV: [100,800], leadV: [2,6,12,24,48],
    kgPerKwh: { LFP:[5,12], NMC:[4,10], LEAD:[20,45] },
    ip: IP, warrantyMax: 15,
    peerFactor: 2                   // soft warning if value is >2x or <1/2 of catalog median
  },
  head: [
    { k:"brand", type:"txt", req:1, ar:"الماركة", en:"Brand" },
    { k:"model", type:"txt", req:1, ar:"الموديل / الاسم", en:"Model / name" }
  ],
  tail: [
    { k:"price", type:"num", req:1, ar:"السعر", en:"Price", unit:"IQD", better:"lo" },
    { k:"stock", type:"sel", req:1, ar:"المخزون", en:"Stock", opts:[["in","متوفر","In stock"],["order","حسب الطلب","On order"],["soon","قريباً","Coming soon"],["out","نافد","Out of stock"]] },
    { k:"warranty", type:"num", ar:"الضمان", en:"Warranty", unit:"yr", better:"hi", max:15 }
  ],
  /* Spec fields per "set". set = battery | inverter | ctrl | panel | mount | acc | kit (see setOf) */
  fields: {
    battery: [
      { k:"chem", type:"sel", ar:"الكيمياء", en:"Chemistry", opts:[["LFP","LFP"],["NMC","NMC"],["LEAD","رصاص حمضي","Lead-acid"]] },
      { k:"cellMaker", type:"multi", ar:"صانع الخلايا (حسب إعلان الشركة)", en:"Cell maker (as announced by the company)", hint:["يمكن اختيار أكثر من صانع إذا كانت الشركة تجمّع من عدة مصانع. اختر الصانع فقط إذا كان مذكوراً في ورقة البيانات أو موقع الشركة الرسمي. «Grade A فقط» يعني أن الشركة لم تذكر الصانع.","You can pick more than one maker if the company assembles from several factories. Only if the datasheet or the company's official site names it. 'Grade A only' means the company does not name the maker."],
        opts:[["CATL"],["EVE"],["BYD"],["REPT"],["CALB"],["Hithium"],["Gotion"],["Trina"],["Lishen"],["Ganfeng"],["SVOLT"],["AESC"],["Great Power"],["Pylontech"],["gradeA","Grade A فقط (الصانع غير مذكور)","Grade A only (maker not named)"],["other","صانع آخر","Other maker"]] },
      { k:"cellModel", type:"txt", ar:"موديل الخلية", en:"Cell model", hint:["مثال: MB31 314Ah أو LF280K","Example: MB31 314Ah or LF280K"] },
      { k:"volt", type:"num", req:1, hint:["حقل إلزامي (required): الجهد والسعة يحدّدان طاقة البطارية ولا يمكن نشر المنتج بدونهما. مثال: 51.2","Required: voltage and capacity define the battery energy, so the product cannot be listed without them. Example: 51.2"], ar:"الجهد الاسمي", en:"Nominal voltage", unit:"V", max:1000 },
      { k:"ah", type:"num", req:1, hint:["حقل إلزامي: اكتب السعة بالأمبير-ساعة كما في ورقة البيانات. مثال: 100 أو 200 أو 314","Required: capacity in amp-hours from the datasheet. Example: 100, 200 or 314"], ar:"السعة", en:"Capacity", unit:"Ah", better:"hi", max:2000 },
      { k:"kwh", type:"num", req:1, hint:["حقل إلزامي: تُستخدم لمقارنة البطاريات بعدالة. إن تركتها فارغة أو لم تطابق الجهد × السعة فسيُحسب الرقم تلقائياً لك","Required: used for a fair comparison. If left empty or not matching voltage × capacity, it is filled in automatically"], ar:"الطاقة", en:"Energy", unit:"kWh", better:"hi", max:500 },
      { k:"usable", type:"num", ar:"الطاقة المفيدة", en:"Usable energy", unit:"kWh", better:"hi", max:500 },
      { k:"dod", type:"num", ar:"عمق التفريغ", en:"Depth of discharge", unit:"%", max:100, better:"hi" },
      { k:"contChg", type:"num", ar:"تيار الشحن المستمر", en:"Continuous charge current", unit:"A", better:"hi", max:2000 },
      { k:"contDis", type:"num", ar:"تيار التفريغ المستمر", en:"Continuous discharge current", unit:"A", better:"hi", max:2000 },
      { k:"maxA", type:"num", ar:"التيار الأقصى", en:"Max current", unit:"A", better:"hi", max:2000 },
      { k:"peakA", type:"num", ar:"تيار الذروة", en:"Peak current", unit:"A", better:"hi", max:3000 },
      { k:"peakSec", type:"num", ar:"مدة تيار الذروة", en:"Peak duration", unit:"s", better:"hi", max:600 },
      { k:"cycles", type:"num", ar:"عدد الدورات", en:"Cycle life", better:"hi", max:20000 },
      { k:"testDoD", type:"num", ar:"ظرف الاختبار: DoD", en:"Cycle test DoD", unit:"%", max:100 },
      { k:"testC", type:"num", ar:"ظرف الاختبار: C-rate", en:"Cycle test C-rate", unit:"C", max:3 },
      { k:"testEOL", type:"num", ar:"ظرف الاختبار: نهاية العمر (SOH)", en:"Cycle test end of life (SOH)", unit:"%", max:100, hint:["السعة المتبقية عند انتهاء عدد الدورات، مثلاً 70%. رقم أقل = اختبار أسهل","Capacity left when the cycle count ends, e.g. 70%. A lower number = an easier test"] },
      { k:"ip", type:"sel", ar:"درجة IP", en:"IP rating", opts: IP.map(x=>[x]) },
      { k:"kg", type:"num", ar:"الوزن", en:"Weight", unit:"kg", better:"lo", max:3000 },
      { k:"tmin", type:"num", neg:1, ar:"أدنى حرارة تشغيل", en:"Min operating temp", unit:"°C" },
      { k:"tmax", type:"num", neg:1, ar:"أعلى حرارة تشغيل", en:"Max operating temp", unit:"°C" },
      { k:"comm", type:"multi", ar:"الاتصال", en:"Communication", opts:[["CAN"],["RS485"],["RS232"],["Bluetooth"],["WiFi"]] },
      { k:"cooling", type:"sel", ar:"التبريد", en:"Cooling", opts:[["natural","تبريد طبيعي (حمل حراري)","Natural convection"],["air","هوائي","Air"],["liquid","سائل","Liquid"]] },
      { k:"fire", type:"sel", ar:"إطفاء الحريق", en:"Fire suppression", opts:[["none","بدون","None"],["aerosol","إيروسول مدمج","Built-in aerosol"],["optional","اختياري","Optional"]] },
      { k:"certs", type:"certs", ar:"الشهادات", en:"Certifications" },
      { k:"parallel", type:"num", ar:"أقصى عدد على التوازي", en:"Max units in parallel", better:"hi", max:100 },
      { k:"inverters", type:"txt", ar:"عاكسات يدّعي التاجر توافقها (مفصولة بفاصلة)", en:"Inverters the dealer claims it works with (comma-separated)" }
    ],
    inverter: [
      { k:"itype", type:"sel", ar:"النوع", en:"Type", opts:[["hybrid","هجين","Hybrid"],["ongrid","ربط شبكة","On-grid"],["offgrid","منفصل","Off-grid"],["pump","غطاسات","Pumping"]] },
      { k:"kw", type:"num", ar:"القدرة", en:"Rated power", unit:"kW", better:"hi", max:150 },
      { k:"peakKva", type:"num", ar:"قدرة الذروة", en:"Peak power", unit:"kVA", better:"hi", max:450 },
      { k:"phase", type:"sel", ar:"الأطوار", en:"Phases", opts:[["1"],["3"]] },
      { k:"mppt", type:"num", ar:"عدد MPPT", en:"MPPT trackers", better:"hi", max:12 },
      { k:"pvVmax", type:"num", ar:"أقصى جهد ألواح", en:"Max PV voltage", unit:"V", max:1500 },
      { k:"pvKw", type:"num", ar:"أقصى قدرة ألواح", en:"Max PV input", unit:"kW", better:"hi", max:300 },
      { k:"battV", type:"num", ar:"جهد البطارية (إن وُجد)", en:"Battery voltage (if any)", unit:"V", max:800 },
      { k:"batA", type:"num", ar:"أقصى تيار شحن البطارية", en:"Max battery charge current", unit:"A", better:"hi", max:1000 },
      { k:"eff", type:"num", ar:"الكفاءة", en:"Efficiency", unit:"%", max:99.5, better:"hi" },
      { k:"xfer", type:"num", ar:"زمن التحويل", en:"Transfer time", unit:"ms", better:"lo", max:100 },
      { k:"parallel", type:"num", ar:"أجهزة على التوازي", en:"Units in parallel", better:"hi", max:40 },
      { k:"comm", type:"multi", ar:"الاتصال", en:"Communication", opts:[["CAN"],["RS485"],["RS232"],["Bluetooth"],["WiFi"]] },
      { k:"ip", type:"sel", ar:"درجة IP", en:"IP rating", opts: IP.map(x=>[x]) },
      { k:"kg", type:"num", ar:"الوزن", en:"Weight", unit:"kg", better:"lo", max:300 }
    ],
    ctrl: [
      { k:"ctype", type:"sel", ar:"النوع", en:"Type", opts:[["mppt","MPPT"],["pwm","PWM"]] },
      { k:"amps", type:"num", ar:"أقصى تيار شحن", en:"Max charge current", unit:"A", better:"hi", max:200 },
      { k:"pvVmax", type:"num", ar:"أقصى جهد ألواح", en:"Max PV voltage", unit:"V", max:600 },
      { k:"battV", type:"num", ar:"جهد البطارية", en:"Battery voltage", unit:"V", max:120 },
      { k:"eff", type:"num", ar:"الكفاءة", en:"Efficiency", unit:"%", max:99.5, better:"hi" },
      { k:"ip", type:"sel", ar:"درجة IP", en:"IP rating", opts: IP.map(x=>[x]) },
      { k:"kg", type:"num", ar:"الوزن", en:"Weight", unit:"kg", better:"lo", max:30 }
    ],
    panel: [
      { k:"watt", type:"num", ar:"القدرة", en:"Power", unit:"W", better:"hi", max:800 },
      { k:"cell", type:"sel", ar:"نوع الخلية", en:"Cell type", opts:[["topcon","TOPCon"],["perc","PERC"],["hjt","HJT"],["bc","BC (Back Contact)"],["poly","Poly"]] },
      { k:"voc", type:"num", ar:"Voc", en:"Voc", unit:"V", max:60 },
      { k:"isc", type:"num", ar:"Isc", en:"Isc", unit:"A", max:25 },
      { k:"eff", type:"num", ar:"الكفاءة", en:"Efficiency", unit:"%", max:25, better:"hi" },
      { k:"ip", type:"sel", ar:"درجة IP", en:"IP rating", opts: IP.map(x=>[x]) },
      { k:"kg", type:"num", ar:"الوزن", en:"Weight", unit:"kg", better:"lo", max:50 }
    ],
    mount: [
      { k:"material", type:"sel", ar:"الخامة", en:"Material", opts:[["alu","ألمنيوم","Aluminum"],["steel","حديد مجلفن","Galvanized steel"],["inox","ستانلس","Stainless"],["copper","نحاس","Copper"],["plastic","بلاستيك","Plastic"]] },
      { k:"specs", type:"txt", ar:"المواصفات الرئيسية (القياس، الكمية، التحمّل...)", en:"Main specs (size, quantity, rating...)" },
      { k:"mm2", type:"num", ar:"مقطع الكيبل (اختياري)", en:"Cable cross-section (optional)", unit:"mm²", max:300 },
      { k:"ratedV", type:"num", ar:"الجهد المقنّن (اختياري)", en:"Rated voltage (optional)", unit:"V", max:1500 },
      { k:"ratedA", type:"num", ar:"التيار المقنّن (اختياري)", en:"Rated current (optional)", unit:"A", max:2000 }
    ],
    kit: [
      { k:"kitKw", type:"num", ar:"حجم المنظومة", en:"Package size", unit:"kW", better:"hi", max:100 },
      { k:"kitA", type:"num", ar:"الأمبير المدعوم", en:"Supported load", unit:"A", better:"hi", max:500 },
      { k:"invKw", type:"num", ar:"قدرة الانفرتر", en:"Inverter size", unit:"kW", better:"hi", max:150 },
      { k:"panelsN", type:"num", zero:1, ar:"عدد الألواح", en:"Number of panels", better:"hi", max:500 },
      { k:"panelW", type:"num", zero:1, ar:"قدرة اللوح", en:"Panel power", unit:"W", max:800 },
      { k:"batKwh", type:"num", zero:1, ar:"سعة البطاريات", en:"Battery capacity", unit:"kWh", better:"hi", max:500 },
      { k:"includes", type:"txt", ar:"محتويات الباقة", en:"What is included" }
    ],
    ev: [
      { k:"evType", type:"sel", ar:"النوع", en:"Type", opts:[["ac","شاحن AC (منزلي وتجاري)","AC charger (home & business)"],["dc","شاحن DC سريع","DC fast charger"]] },
      { k:"evKw", type:"num", ar:"قدرة الشحن", en:"Charging power", unit:"kW", better:"hi", max:600 },
      { k:"phase", type:"sel", ar:"الأطوار", en:"Phases", opts:[["1"],["3"]] },
      { k:"guns", type:"num", ar:"عدد المخارج (المسدسات)", en:"Number of outputs", better:"hi", max:4 },
      { k:"plug", type:"multi", ar:"نوع المقبس", en:"Connector", opts:[["Type2","Type 2"],["Type2S","مقبس Type 2 بدون كيبل","Type 2 socket (no cable)"],["CCS2","CCS2"],["CCS1","CCS1"],["GBT","GB/T"],["CHAdeMO","CHAdeMO"]] },
      { k:"cableM", type:"num", ar:"طول الكيبل", en:"Cable length", unit:"m", max:15 },
      { k:"eff", type:"num", ar:"الكفاءة", en:"Efficiency", unit:"%", max:99.5, better:"hi" },
      { k:"net", type:"multi", ar:"الاتصال", en:"Connectivity", opts:[["WiFi"],["Bluetooth"],["Ethernet"],["4G"],["OCPP"]] },
      { k:"auth", type:"multi", ar:"طريقة التشغيل", en:"User authorization", opts:[["plug","توصيل وشحن مباشرة","Plug and charge"],["app","تطبيق","App"],["rfid","بطاقة RFID","RFID card"],["card","بطاقة مصرفية","Bank card"]] },
      { k:"solar", type:"sel", ar:"الشحن من الطاقة الشمسية", en:"Solar charging", opts:[["yes","يدعم الشحن من فائض الألواح","Charges from surplus solar"],["no","لا","No"]] },
      { k:"ip", type:"sel", ar:"درجة IP", en:"IP rating", opts: IP.map(x=>[x]) },
      { k:"kg", type:"num", ar:"الوزن", en:"Weight", unit:"kg", better:"lo", max:1000 },
      { k:"tmin", type:"num", neg:1, ar:"أدنى حرارة تشغيل", en:"Min operating temp", unit:"°C" },
      { k:"tmax", type:"num", neg:1, ar:"أعلى حرارة تشغيل", en:"Max operating temp", unit:"°C" },
      { k:"certs", type:"certs", ar:"الشهادات", en:"Certifications" }
    ]
  },
  /* Categories menu. item = [key, ar, en, optional set override]. A product has one main category + any number of item keys (tags). */
  taxonomy: [
    { k:"panel", icon:"☀️", ar:"الألواح الشمسية", en:"Solar Panels", groups:[
      { ar:"حسب التقنية", en:"By Technology", items:[["topcon","ألواح TOPCon نوع N (كفاءة عالية بالأجواء الحارة)","N-Type TOPCon Panels (high efficiency in hot climates)"],["perc","PERC أحادية البلورة","PERC Monocrystalline"],["bifacial","ثنائية الوجه (امتصاص من الجهتين)","Bifacial Panels (double-sided)"],["flex","ألواح مرنة ومحمولة","Flexible & Portable Panels"]] },
      { ar:"حسب القدرة", en:"By Capacity Range", items:[["cap-res","سكني: 400 – 580 واط","Residential: 400–580W"],["cap-com","تجاري وزراعي: 600 – 750 واط+","Commercial & Agricultural: 600–750W+"]] },
      { ar:"حسب الاستخدام", en:"By Application", items:[["app-roof","أسطح سكنية","Rooftop Residential"],["app-agri","مضخات زراعية","Agricultural Pumping Systems"],["app-ci","تجاري وصناعي (C&I)","Commercial & Industrial (C&I)"]] }
    ]},
    { k:"inverter", icon:"🔌", ar:"العواكس والمنظمات", en:"Inverters & Control Systems", groups:[
      { ar:"أنواع العواكس", en:"Inverter Types", items:[["hybrid","هجين (شمس + شبكة + مولدة)","Hybrid (Solar + Grid + Generator)"],["offgrid","عواكس منفصلة عن الشبكة","Off-Grid Inverters"],["ongrid","ربط مع الشبكة","On-Grid / Tie Inverters"],["pumpinv","عواكس الغطاسات","Solar Water Pumping Inverters"]] },
      { ar:"حسب الطور والقدرة", en:"By Phase & Capacity", items:[["ph1","طور واحد: 3 / 5 / 8 / 10 كيلوواط","Single-Phase: 3 / 5 / 8 / 10 kW"],["ph3","ثلاثة أطوار: 10 – 100 كيلوواط+","Three-Phase: 10–100 kW+"]] },
      { ar:"منظمات الشحن", en:"Charge Controllers", items:[["mppt","منظمات MPPT","MPPT Controllers","ctrl"],["pwm","منظمات PWM","PWM Controllers","ctrl"]] }
    ]},
    { k:"battery", icon:"🔋", ar:"البطاريات وأنظمة التخزين", en:"Batteries & Energy Storage", groups:[
      { ar:"تقنية البطارية", en:"Battery Technologies", items:[["lifepo4","ليثيوم LiFePO4 (جداري وراك)","LiFePO4 Wall-Mounted & Rack Modules"],["gel","بطاريات جل أنبوبية","Tubular Gel Batteries"],["agm","AGM / رصاص حمضي عميقة الدورة","AGM / Deep Cycle Lead-Acid"]] },
      { ar:"جهد المنظومة", en:"System Voltage", items:[["v12-24","12 / 24 فولت (منظومات صغيرة)","12V / 24V (small setups)"],["v48","48 فولت (تخزين سكني قياسي)","48V (standard residential)"],["vhv","منظومات جهد عالٍ HV (تجاري)","High Voltage (HV) systems (commercial)"]] },
      { ar:"الملحقات", en:"Accessories", items:[["bms","أنظمة إدارة البطارية BMS","Battery Management Systems (BMS)","acc"],["cabinet","خزائن وراكات البطاريات","Battery Cabinets & Racks","acc"],["bcable","أطقم كوابل البطاريات الثقيلة","Heavy-Duty Battery Cable Kits","acc"]] }
    ]},
    { k:"mount", icon:"🛠️", ar:"الهياكل والتأسيسات الكهربائية", en:"Mounting & Cable Hardware", groups:[
      { ar:"الهياكل", en:"Mounting Structures", items:[["flat-alu","شاسيهات ألمنيوم للأسطح المستوية","Flat Roof Aluminum Racks"],["ground-galv","هياكل أرضية (حديد مجلفن)","Ground Mount Systems (galvanized steel)"],["tile-metal","ملحقات تثبيت أسطح القرميد والصفائح","Tile / Metal Sheet Roof Mounting Hardware"],["tilt","هياكل بزاوية ميل قابلة للتعديل","Adjustable Tilt Racks"]] },
      { ar:"الكوابل والوصلات", en:"Cables & Connectors", items:[["dc-cable","كوابل DC شمسية (4 / 6 / 10 ملم² - مقاومة UV)","Solar DC Cables (4 / 6 / 10 mm², UV resistant)"],["mc4","وصلات MC4 ووصلات التفريع","MC4 Connectors & Branch Connectors"],["batt-cable","كوابل ربط البطاريات","Battery Interconnect Cables"]] },
      { ar:"لوحات الحماية والتوزيع", en:"Protection & Distribution", items:[["isolator","مفاتيح عزل DC وقواطع (MCB / MCCB)","DC Isolation Switches & Circuit Breakers (MCB / MCCB)"],["spd","حماية من الصواعق DC (SPD)","DC Surge Protection Devices (SPD)"],["combiner","صناديق التجميع AC/DC","AC/DC Combiner Boxes"],["ats","مفاتيح تحويل أوتوماتيكية ATS (مولدة / شمس / شبكة)","ATS / Automatic Transfer Switches (Generator / Solar / Grid)"]] }
    ]},
    { k:"kit", icon:"📦", ar:"منظومات شمسية متكاملة", en:"Ready Solar Kits", groups:[
      { ar:"باقات سكنية متكاملة", en:"Residential Complete Packages", items:[["kit3","باقة 3 كيلوواط / 15 أمبير أساسية (إنارة، تلفاز، ثلاجة، مراوح)","3kW / 15A Basic (lighting, TV, fridge, fans)"],["kit5","باقة 5 كيلوواط / 25 أمبير قياسية (أجهزة ثقيلة + سبلت)","5kW / 25A Standard (heavy appliances + split AC)"],["kit10","باقة 10 كيلوواط / 50 أمبير مميزة (عدة سبلتات)","10kW / 50A Premium (multi-split AC)"]] },
      { ar:"منظومات تجارية وزراعية", en:"Commercial & Agricultural Kits", items:[["kit-pump","منظومات سحب المياه للزراعة","Solar Pumping Kits for Farms"],["kit-ws","منظومات الورش والمحلات التجارية","Commercial Workshop & Store Power Kits"]] },
      { ar:"محمولة وطوارئ", en:"Portable & Emergency Solar", items:[["kit-station","مولدات شمسية محمولة (Power Stations)","Portable Power Stations"],["kit-camp","أطقم التخييم والرحلات","Camping & Outdoor Kits"]] }
    ]},
    { k:"ev", icon:"🚗", ar:"شواحن السيارات الكهربائية", en:"EV Chargers", groups:[
      { ar:"حسب النوع", en:"By Type", items:[["ev-home","شواحن منزلية AC (7 – 22 كيلوواط)","Home AC chargers (7–22 kW)"],["ev-biz","شواحن تجارية AC بمخرجين","Business AC chargers (dual outlet)"],["ev-dc","شواحن DC سريعة (15 – 240 كيلوواط)","DC fast chargers (15–240 kW)"]] },
      { ar:"مع الطاقة الشمسية", en:"With Solar", items:[["ev-solar","شحن السيارة من فائض الألواح الشمسية","Charge your car from surplus solar"]] }
    ]}
  ]
};
CONFIG.fields.acc = CONFIG.fields.mount;
/* ===== Inverter Awards 2026: 8 kW single-phase 48 V class. Every value is copied from the official datasheet in CONFIG.library.
   null = not stated in the datasheet (scores 0 for that point). The ranking is computed from these rows. ===== */
CONFIG.invAwards = {
  year: 2026,
  // heat: "full" = datasheet states full power above 45 °C; "45" = derating above 45 °C; null = no derating stated
  rows: [
   { brand:"Sungrow", model:"MG8RL", tmax:60, heat:"full", ovl:[2,10], eff:97.6, sw:4, bat:190, ip:"IP65", war:5, par:8, src:{ ar:"الضمان 5 سنوات (10 سنوات مع بطارية سنغرو) وحتى 8 أجهزة على التوازي من الموزّع الرسمي (غير مذكورة في ورقة البيانات)", en:"5-year warranty (10 years with a Sungrow battery) and up to 8 in parallel from the official distributor (not in the datasheet)" }, certs:"IEC 62109-1/-2, IEC 62116, IEC 61727" },
   { brand:"Horizon", model:"HZ8000-ES-C10", alias:"GoodWe GW8000-ES-C10", tmax:60, heat:"45", ovl:[2,10], eff:97.6, sw:4, bat:160, ip:"IP66", war:5, par:6, certs:"CE, EMC, LVD, IEC 62109, IEC 61727, IEC 62116", src:{ ar:"الضمان 5 سنوات (10 مع بطارية هورايزون) والشهادات من الشركة، وتخفيض القدرة فوق 45°م من ملخص بحث (غير مذكورة في ورقة البيانات)", en:"5-year warranty (10 with a Horizon battery) and certificates from the company; derating above 45 °C from a search summary (not in the datasheet)" } },
   { brand:"Solax", model:"X1-Lite-8K-LV", tmax:60, heat:"45", ovl:[2,10], eff:97.6, sw:6, bat:190, ip:"IP65", war:5, par:3, src:{ ar:"الضمان 5 سنوات (10 مع بطارية سولاكس) من الشركة (غير مذكور في ورقة البيانات)", en:"5-year warranty (10 with a Solax battery) from the company (not in the datasheet)" }, certs:"IEC 62109-1/-2, IEC 62116, IEC 61727" },
   { brand:"Deye", model:"SUN-8K-SG05LP1-EU", tmax:60, heat:"45", ovl:[2,10], eff:97.6, sw:4, src:{ ar:"زمن التحويل 4 ملي ثانية من موقع Deye الرسمي (غير مذكور في ورقة البيانات)", en:"4 ms switch-over from Deye's official website (not in the datasheet)" }, bat:190, ip:"IP65", war:5, par:16, certs:"IEC 62109-1/-2, IEC 61727, IEC 62116" },
   { brand:"Solis", model:"S6-EH1P8K-L-PLUS", tmax:60, heat:"45", ovl:[2,10], eff:96.2, sw:4, bat:190, ip:"IP66", war:10, par:6, src:{ ar:"الضمان 10 سنوات وحتى 6 أجهزة على التوازي من الموزّع الرسمي لـ Solis، وتخفيض القدرة فوق 45°م من ملخص بحث (غير مذكورة في ورقة البيانات)", en:"10-year warranty and up to 6 in parallel from the official Solis distributor; derating above 45 °C from a search summary (not in the datasheet)" }, certs:"IEC 62109-1/-2, IEC 62116, IEC 61727" },
   { brand:"Chisage", model:"Jup-8G1-LE", tmax:60, heat:"45", ovl:[2,10], eff:97.9, sw:5, bat:190, ip:"IP65", war:5, par:20, src:{ ar:"زمن التحويل 5 ملي ثانية والضمان 5 سنوات (10 مع بطارية تشيساج) من الشركة (غير مذكورة في ورقة البيانات)", en:"5 ms switch-over and 5-year warranty (10 with a Chisage battery) from the company (not in the datasheet)" }, certs:"IEC 62109-1/-2" },
   { brand:"Growatt", model:"SPM 8000TL-HU", tmax:60, heat:"45", ovl:[1.5,5], eff:97.5, sw:10, bat:165, ip:"IP65", war:10, par:6, certs:"CE, G99" },
   { brand:"Livoltek", model:"HP1-8KS2M", tmax:60, heat:"45", ovl:[2,10], eff:97.6, sw:10, bat:190, ip:"IP66", war:5, par:null, src:{ ar:"ورقة بيانات Livoltek الرسمية (الإصدار 202608V1). الضمان 5 سنوات استبدال أكّدته الشركة لنا مباشرة (ديسمبر 2026)، وعدد الأجهزة على التوازي غير مذكور في الورقة", en:"Official Livoltek datasheet (edition 202608V1). 5-year replacement warranty confirmed to us directly by the company (December 2026); number of units in parallel is not stated in the sheet" }, certs:"EN 62109-1/-2, IEC 61727, IEC 62116, EN 50549-1/-10, IEC 61683, IEC 63027" },
   { brand:"iTel", model:"IPV-8K48U", tmax:55, heat:"45", ovl:[2,5], eff:93, sw:10, bat:160, ip:"IP54", war:3, par:9, certs:"IEC 62109-1/-2, IEC 61683" },
   { brand:"SRNE", model:"ASF4880S180-H", tmax:55, heat:"45", ovl:[2,10], eff:92, sw:10, bat:180, ip:"IP20", war:2, par:6, src:{ ar:"ضعف القدرة لمدة 10 ثوانٍ (و20 ثانية عند 110–125% و300 ثانية عند 102–110%) وحتى 6 أجهزة على التوازي من الشركة", en:"2× power for 10 s (20 s at 110–125%, 300 s at 102–110%) and up to 6 in parallel from the company" }, certs:"IEC 62109-1/-2, UL 1741", offgrid:true },
   { brand:"Felicity", model:"IVGM8KLP1G1", tmax:60, heat:"45", ovl:null, eff:97.6, sw:10, bat:190, ip:"IP65", war:10, par:6, src:{ ar:"زمن التحويل أقل من 10 ملي ثانية من دليل المستخدم الرسمي، وقدرة التحمّل الزائد (الذروة) غير مذكورة في ورقة البيانات ولا الدليل", en:"<10 ms switch-over from the official user manual; overload (peak) rating not stated in the datasheet or manual" }, certs:"IEC 62109-1/-2, IEC 62040-1, VDE-AR-N 4105, G99, NRS 097-2-1, CEI 0-21" },
   { brand:"Felicity", model:"IVEM8048-II", tmax:50, heat:null, ovl:null, eff:94.5, sw:10, bat:150, ip:null, war:null, par:6, src:{ ar:"الكفاءة 94.5% وزمن التحويل 10 ملي ثانية من موقع الشركة؛ التحمّل الزائد ودرجة الحماية IP والضمان غير مذكورة في ورقة البيانات", en:"94.5% efficiency and 10 ms transfer from the company website; overload, IP rating and warranty not stated in the datasheet" }, certs:"CE-EMC, IEC 62109-1/-2", offgrid:true }
  ],
  articles: {
   "Sungrow MG8RL": "اخترنا سنغرو MG8RL في المركز الأول لأنه **الوحيد** في هذه الفئة الذي تذكر ورقة بياناته الرسمية صراحةً أنه يعطي **القدرة الكاملة 100% حتى في حرارة أعلى من 45°م**، بينما تخفّض بقية الانفرترات قدرتها أو لا تذكر ذلك، وهذا أهم شيء في صيف العراق. كما يتحمّل **ضعف قدرته لمدة 10 ثوانٍ** لتشغيل المكيفات والماطورات، وينتقل إلى البطارية خلال **4 ملي ثانية أو أقل**، ويشحن بتيار **190 أمبير** مع 3 مداخل MPPT، ويعمل حتى **8 أجهزة على التوازي**، مع **ضمان 5 سنوات يصبح 10 سنوات مع بطارية سنغرو** (حسب الموزّع الرسمي). وتأتي من شركة مصنّفة ضمن الأولى عالمياً في تصنيف وود ماكنزي.",
   "Deye SUN-8K-SG05LP1-EU": "جاء داي SUN-8K-SG05LP1 ثانياً وهو الأكثر انتشاراً في العراق، فقطع غياره وفنيوه متوفرون في كل مكان تقريباً. يتحمّل **ضعف قدرته لمدة 10 ثوانٍ**، ويشحن بتيار **190 أمبير**، بكفاءة **97.6%**، وينتقل إلى البطارية خلال **4 ملي ثانية** (حسب موقع داي الرسمي)، ويعمل حتى **16 جهازاً على التوازي** وهو الأفضل للتوسيع، مع **ضمان 5 سنوات** (10 اختيارياً) وشهادات IEC 62109 وIEC 61727 وIEC 62116. الفرق الوحيد عن الأول: يخفّض قدرته فوق 45°م.",
   "Chisage Jup-8G1-LE": "جاء تشيساج Jup-8G1-LE ثالثاً بفضل **أعلى كفاءة في المجموعة 97.9%**، و**ضعف القدرة لمدة 10 ثوانٍ** لتشغيل المكيفات والماطورات، وشحن البطارية بتيار **190 أمبير**، وإمكانية تشغيل حتى **20 جهازاً على التوازي** وهو الأعلى بين كل الانفرترات، مع انتقال إلى البطارية خلال **5 ملي ثانية** و**ضمان 5 سنوات يصبح 10 سنوات مع بطارية تشيساج** (حسب الشركة)، وحماية IP65 وشهادة IEC 62109. ما ينقصه: يخفّض قدرته فوق 45°م.",
   "Solis S6-EH1P8K-L-PLUS": "جاء سولس S6-EH1P8K-L-PLUS ثالثاً بفضل **أطول ضمان 10 سنوات** و**حماية IP66** من الغبار والماء، وانتقال للبطارية خلال **أقل من 4 ملي ثانية**، و**ضعف القدرة لمدة 10 ثوانٍ**، وشحن بتيار **190 أمبير**، مع تشغيل حتى **6 أجهزة على التوازي** (الضمان والتوازي حسب الموزّع الرسمي). وسولس من أكبر 5 شركات انفرترات في العالم. ما ينقصه: كفاءته 96.2% أقل قليلاً من المنافسين، والورقة لا تذكر هل يخفّض قدرته فوق 45°م.",
   "Horizon HZ8000-ES-C10": "هورايزون HZ8000 يتميز بحماية IP66، وانتقال للبطارية أقل من 4 ملي ثانية، وضعف القدرة لمدة 10 ثوانٍ، وكفاءة 97.6%، وحتى 6 أجهزة على التوازي. وهو نفس جهاز غودوي GW8000. ما ينقصه: تيار البطارية 160 أمبير، والورقة لا تذكر الضمان ولا سلوكه فوق 45°م.",
   "Solax X1-Lite-8K-LV": "سولاكس X1-Lite-8K-LV متوازن: ضعف القدرة لمدة 10 ثوانٍ، شحن 190 أمبير، كفاءة 97.6%، وانتقال أقل من 6 ملي ثانية. ما ينقصه: 3 أجهزة فقط على التوازي، ولا يذكر الضمان."
  }
};

CONFIG.fieldsAll = set => [...CONFIG.head, ...CONFIG.fields[set], ...CONFIG.tail];

/* ===== Datasheet library ("memory"): known models with their official datasheet link and key specs.
   When a company types one of these models in the add-product form, the site offers to fill the specs and the link.
   Add new entries as datasheets arrive. Only put numbers copied from the official datasheet. ===== */
/* Seasonal theme: Christmas & New Year. Shows automatically between from and to (MM-DD); set on:false to turn it off */
CONFIG.season = { xmas: { on: false, from: "12-01", to: "01-06" } };
CONFIG.chisageCat = "https://chisagess.com/wp-content/uploads/2025/04/CHISAGE-ESS-Product-Catalogue-Global-V2.5.3.6_compressed.pdf";
CONFIG.library = [
  // Chisage Merc-20/25/29.9/30/35/40/50/60G1-HE: three-phase high-voltage hybrid (datasheet from systemenergy.ro)
  ...[[20,2],[25,2],[29.9,3],[30,3],[35,4],[40,4],[50,5],[60,5]].map(([kw,mppt]) => ({
    cat:"inverter", brand:"Chisage", model:`Merc-${kw}G1-HE`, ds:"https://share.google/GvEUV3vmCrGTwGMuh",
    note:{ ar:"هجين ثلاثي الطور عالي الجهد · بطارية 160–800 فولت · 1.5 ضعف القدرة لمدة 10 ثوانٍ · −45…60°م ويخفّض القدرة فوق 45°م · IEC 62109-1/-2", en:"Three-phase HV hybrid · battery 160–800 V · 1.5× rated power for 10 s · −45…60 °C, derating above 45 °C · IEC 62109-1/-2" },
    specs:{ itype:"hybrid", phase:"3", kw, mppt, pvVmax:1000, eff:97.6, comm:["CAN","RS485"], ip:"IP65", kg:85 } })),
  // Chisage Jup-3/5/6/8/10 G1-LE and G2-LE: single-phase 48 V hybrid (official chisagess.com datasheet V2.5)
  ...[[3,70],[5,120],[6,140],[8,190],[10,210]].flatMap(([kw,a]) => ["G1","G2"].map(g => ({
    cat:"inverter", brand:"Chisage", model:`Jup-${kw}${g}-LE`, ds:"https://chisagess.com/wp-content/uploads/2025/11/%E3%80%90Data-Sheet%E3%80%91Jup-Series-V2.5.9.11-1.pdf",
    note:{ ar:`هجين أحادي الطور 48 فولت · شحن/تفريغ ${a} أمبير · ضعف القدرة لمدة 10 ثوانٍ · −45…60°م ويخفّض القدرة فوق 45°م · حتى 20 جهاز على التوازي · IEC 62109`, en:`Single-phase 48 V hybrid · ${a} A charge/discharge · 2× rated power for 10 s · −45…60 °C, derating above 45 °C · up to 20 in parallel · IEC 62109` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt:2, pvVmax:500, battV:48, eff:97.9, comm:["CAN","RS485"], ip:"IP65", kg:34 } }))),
  // Chisage Eris-5/6/6.6G1-LE and Ven-3…6.6 G1/G2-LE: single-phase 48 V hybrids sold in Iraq as "Eris" and "Venus" (official chisagess.com datasheets, 2026)
  ...[[5,110,8000],[6,135,9600],[6.6,150,10560]].map(([kw,a,pv]) => ({
    cat:"inverter", brand:"Chisage", model:`Eris-${kw}G1-LE`, ds:"https://chisagess.com/wp-content/uploads/2026/11/%E3%80%90DATASHEET%E3%80%91Eris-5-6-6.6G1-LE.pdf",
    note:{ ar:`هجين أحادي الطور (Eris) لبطاريات 48 فولت (40–60) · شحن/تفريغ ${a} أمبير · ألواح حتى ${pv} واط و500 فولت · ضعف القدرة لمدة 10 ثوانٍ · انتقال 5 ملي ثانية · مدخل مولّد مستقل · −40…60°م ويخفّض القدرة فوق 45°م · حتى 20 على التوازي (بدون شبكة) · IP65 · IEC 62109-1/-2`,
           en:`Single-phase hybrid (Eris) for 48 V batteries (40–60 V) · ${a} A charge/discharge · up to ${pv} W PV, 500 V · 2× rated power for 10 s · 5 ms switch-over · separate generator input · −40…60 °C, derating above 45 °C · up to 20 in parallel (off-grid) · IP65 · IEC 62109-1/-2` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt:2, pvVmax:500, battV:48, eff:97.6, comm:["CAN","RS485","WiFi"], ip:"IP65", kg:19 } })),
  ...[[3,60,4500,22],[3.6,75,5400,22],[4,85,6000,22],[5,110,7500,23],[6,135,9000,23],[6.6,150,9900,23]].flatMap(([kw,a,pv,kg]) => ["G1","G2"].map(g => ({
    cat:"inverter", brand:"Chisage", model:`Ven-${kw}${g}-LE`, alias:`Venus ${kw}`, ds:"https://chisagess.com/wp-content/uploads/2026/11/%E3%80%90DATASHEET%E3%80%91Ven-3-6.6G1G2-LE.pdf",
    note:{ ar:`هجين أحادي الطور (Venus) لبطاريات 48 فولت (40–60) · شحن/تفريغ ${a} أمبير · ألواح حتى ${pv} واط و500 فولت · ضعف القدرة لمدة 10 ثوانٍ · مدخل مولّد مستقل · −45…60°م ويخفّض القدرة فوق 45°م · حتى 20 على التوازي (بدون شبكة) · IP65 · IEC 62109-1/-2`,
           en:`Single-phase hybrid (Venus) for 48 V batteries (40–60 V) · ${a} A charge/discharge · up to ${pv} W PV, 500 V · 2× rated power for 10 s · separate generator input · −45…60 °C, derating above 45 °C · up to 20 in parallel (off-grid) · IP65 · IEC 62109-1/-2` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt:2, pvVmax:500, battV:48, eff:97.6, comm:["CAN","RS485"], ip:"IP65", kg:g=="G1"?kg:kg+1.5 } }))),
  // Chisage catalogue (Global V2.5.3.6, official chisagess.com): Mars three-phase 48 V hybrids, Ven-2.5G1-LE and the off-grid CE series.
  // Micro-inverters, grid-tie (on-grid) inverters and batteries in the catalogue are left out on purpose (not imported to Iraq).
  ...[[5,120,7500,38],[6,130,9000,40],[8,200,12000,42],[10,220,15000,44],[12,250,18000,44],[14,280,20000,45]].flatMap(([kw,a,pv,kg]) => ["G1","G2"].map(g => ({
    cat:"inverter", brand:"Chisage", model:`Mars-${kw}${g}-LE`, ds:CONFIG.chisageCat,
    note:{ ar:`هجين ثلاثي الطور لبطاريات 48 فولت (40–60) · شحن/تفريغ ${a} أمبير · ألواح حتى ${pv} واط و800 فولت · ${kw<12?"ضعف القدرة":"18 كيلوواط"} لمدة 10 ثوانٍ · حمل غير متوازن 100% وحتى 5 كيلوواط لكل طور · شاشة لمس 7 إنش · مدخل مولّد مستقل · −45…60°م ويخفّض القدرة فوق 45°م · حتى 20 على التوازي (بدون شبكة) · IP65 · IEC 62109-1/-2`,
           en:`Three-phase hybrid for 48 V batteries (40–60 V) · ${a} A charge/discharge · up to ${pv} W PV, 800 V · ${kw<12?"2× rated power":"18 kW"} for 10 s · 100% unbalanced output, up to 5 kW per phase · 7-inch touchscreen · separate generator input · −45…60 °C, derating above 45 °C · up to 20 in parallel (off-grid) · IP65 · IEC 62109-1/-2` },
    specs:{ itype:"hybrid", phase:"3", kw, mppt:2, pvVmax:800, battV:48, eff:97.9, comm:["CAN","RS485"], ip:"IP65", kg } }))),
  { cat:"inverter", brand:"Chisage", model:"Ven-2.5G1-LE", alias:"Venus 2.5", ds:CONFIG.chisageCat,
    note:{ ar:"هجين أحادي الطور (Venus) لبطاريات 48 فولت (40–60) · شحن/تفريغ 60 أمبير · ألواح حتى 500 فولت · ضعف القدرة لمدة 10 ثوانٍ · مدخل مولّد مستقل · −45…60°م ويخفّض القدرة فوق 45°م · حتى 20 على التوازي (بدون شبكة) · IP65 · IEC 62109-1/-2",
           en:"Single-phase hybrid (Venus) for 48 V batteries (40–60 V) · 60 A charge/discharge · PV up to 500 V · 2× rated power for 10 s · separate generator input · −45…60 °C, derating above 45 °C · up to 20 in parallel (off-grid) · IP65 · IEC 62109-1/-2" },
    specs:{ itype:"hybrid", phase:"1", kw:2.5, mppt:2, pvVmax:500, battV:48, comm:["CAN","RS485"], ip:"IP65" } },
  ...[["CE2430-EU-80-H",3.3,24,1,4000,80,"6",6.8,"",""],
      ["CE4830-EU-60-H",3,48,1,4400,60,"6",10.9,"",""],
      ["CE4850-EU-80-H",5,48,1,5200,80,"10",10.9,"",""],
      ["CEP4850-EU-80-H",5,48,1,5500,80,"",10.5," · حتى 6 أجهزة على التوازي"," · up to 6 in parallel"],
      ["CE4880-EU-180-H",8,48,2,11000,180,"16",27,"",""],
      ["CE48100-EU-200-H",10,48,2,11000,200,"20",27,"",""]].map(([m,kw,bv,mppt,pv,a,peak,kg,par,parEn]) => ({
    cat:"inverter", brand:"Chisage", model:m, ds:CONFIG.chisageCat,
    note:{ ar:`انفرتر أوف كريد (بدون شبكة) موجة جيبية نقية لبطاريات ${bv} فولت (ليثيوم أو رصاص) · ${kw} كيلوواط${peak?` وذروة ${peak} kVA`:""} · شاحن شمسي MPPT حتى ${pv} واط و500 فولت · شحن حتى ${a} أمبير · زمن التحويل 10 ملي ثانية · تبريد بمراوح · −${m.startsWith("CE2430")?10:15}…55°م${par} · IEC 62109`,
           en:`Off-grid pure sine wave inverter for ${bv} V batteries (lithium or lead-acid) · ${kw} kW${peak?`, ${peak} kVA peak`:""} · MPPT solar charger up to ${pv} W, 500 V · up to ${a} A charging · 10 ms transfer time · fan cooled · −${m.startsWith("CE2430")?10:15}…55 °C${parEn} · IEC 62109` },
    specs:{ itype:"offgrid", phase:"1", kw, mppt, pvVmax:500, battV:bv, comm:["RS485"], kg } })),
  // iTel IPV-8K48U / IPV-12K48U: single-phase 48 V hybrid, IP54 (official itel-life.com datasheet)
  ...[[8,"IPV-8K48U",93,20,"160/180"],[12,"IPV-12K48U",95,28.5,"210/250"]].map(([kw,m,eff,kg,a]) => ({
    cat:"inverter", brand:"iTel", model:m, ds:"https://www.itel-life.com/fileadmin/assets/img/ESS/User_Manual/IP54_IPV-8K48U_IPV-12K48U_Datasheet.pdf",
    note:{ ar:`هجين 48 فولت · شحن/تفريغ ${a} أمبير · 150% لمدة 10 ثوانٍ و200% لمدة 5 ثوانٍ · تحويل 10 ملي ثانية · −10…55°م ويخفّض القدرة فوق 45°م · IP54 · IEC 62109`, en:`48 V hybrid · ${a} A charge/discharge · 150% for 10 s, 200% for 5 s · 10 ms switch-over · −10…55 °C, derating above 45 °C · IP54 · IEC 62109` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt:2, pvVmax:500, battV:48, eff, comm:["CAN","RS485","RS232","WiFi"], ip:"IP54", kg } })),
  // Solis S6-EH1P(3-8)K-L-PLUS: single-phase 48 V hybrid (official datasheet)
  ...[["3",70,23],["3.6",80,23],["5",112,23],["6",135,23.5],["8",190,23.5]].map(([kw,a,kg]) => ({
    cat:"inverter", brand:"Solis", model:`S6-EH1P${kw}K-L-PLUS`, ds:"https://liriksolar.com/image/uploads/Solis%20S6-EH1P5K-l-PLUS%20Datasheet.pdf",
    note:{ ar:`هجين أحادي الطور 48 فولت · شحن/تفريغ ${a} أمبير · ضعف القدرة لمدة 10 ثوانٍ · تحويل أقل من 4 ملي ثانية · −40…60°م · IP66 · IEC 62109`, en:`Single-phase 48 V hybrid · ${a} A charge/discharge · 2× rated power for 10 s · < 4 ms switch-over · −40…60 °C · IP66 · IEC 62109` },
    specs:{ itype:"hybrid", phase:"1", kw:+kw, mppt:2, pvVmax:500, battV:48, eff:96.2, comm:["CAN","RS485"], ip:"IP66", kg } })),
  // Horizon ESS ES Uniq HZxxxx-ES-C10: single-phase 48 V hybrid (official horizon-ess.com datasheet)
  ...[["HZ3000-ES-C10",3,70,1,14.5],["HZ3600-ES-C10",3.6,90,2,15.5],["HZ5000-ES-C10",5,120,2,15.5],["HZ6000-ES-C10",6,140,2,15.5],["HZ8000-ES-C10",8,160,2,27],["HZ10K-ES-C10",10,200,2,29],["HZ12K-ES-C10",12,240,2,29]].map(([m,kw,a,mppt,kg]) => ({
    cat:"inverter", brand:"Horizon", model:m, ds:"https://server.horizon-ess.com/uploads/1770642650037_56mocrgp.pdf",
    note:{ ar:`هجين أحادي الطور 48 فولت · شحن/تفريغ ${a} أمبير · ضعف القدرة لمدة 10 ثوانٍ · تحويل أقل من 4 ملي ثانية · −35…60°م · IP66 · حتى 6 أجهزة على التوازي`, en:`Single-phase 48 V hybrid · ${a} A charge/discharge · 2× rated power for 10 s · < 4 ms switch-over · −35…60 °C · IP66 · up to 6 in parallel` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt, pvVmax:600, battV:48, eff:97.6, comm:["CAN","RS485","WiFi","Bluetooth"], ip:"IP66", kg } })),
  // GoodWe ES Uniq GWxxxx-ES-C10: single-phase 48 V hybrid (official goodwe.com datasheet; same table as Horizon ES Uniq)
  ...[["GW3000-ES-C10",3,70,1,14.5],["GW3600-ES-C10",3.6,90,2,15.5],["GW5000-ES-C10",5,120,2,15.5],["GW6000-ES-C10",6,140,2,15.5],["GW8000-ES-C10",8,160,2,27],["GW10K-ES-C10",10,200,2,29],["GW12K-ES-C10",12,240,2,29]].map(([m,kw,a,mppt,kg]) => ({
    cat:"inverter", brand:"GoodWe", model:m, ds:"https://en.goodwe.com/Ftp/EN/Downloads/Datasheet/GW_ES-Uniq_Datasheet-EN.pdf",
    note:{ ar:`هجين أحادي الطور 48 فولت · شحن/تفريغ ${a} أمبير · ضعف القدرة لمدة 10 ثوانٍ · تحويل أقل من 4 ملي ثانية · −35…60°م · IP66 · يدعم التوازي في وضع الشبكة المنفصلة`, en:`Single-phase 48 V hybrid · ${a} A charge/discharge · 2× rated power for 10 s · < 4 ms switch-over · −35…60 °C · IP66 · supports off-grid parallel` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt, pvVmax:600, battV:48, batA:a, eff:97.6, comm:["CAN","RS485","WiFi","Bluetooth"], ip:"IP66", kg } })),
  // GoodWe ES G2 GWxxxx-ES-20: single-phase 48 V hybrid 3–6 kW (official goodwe.com datasheet V2.1, 20260430). 230 V models only.
  ...[["GW3000-ES-20",3,60,1,19.6,"6000"],["GW3600-ES-20",3.6,75,2,20.8,"7360"],["GW5000-ES-20",5,120,2,21.5,"10000"],["GW6000-ES-20",6,120,2,21.5,"10000"]].map(([m,kw,a,mppt,kg,pk]) => ({
    cat:"inverter", brand:"GoodWe", model:m, ds:"https://en.goodwe.com/Ftp/EN/Downloads/Datasheet/GW_ES%20G2_Datasheet-EN.pdf",
    note:{ ar:`هجين أحادي الطور 48 فولت · ليثيوم أو رصاص · شحن/تفريغ ${a} أمبير · ذروة ${pk} فولت أمبير لمدة 10 ثوانٍ بدون شبكة · تحويل أقل من 10 ملي ثانية · قدرة كاملة عند 40°م · −25…60°م · تبريد طبيعي بدون مراوح · IP65 · يدعم التوازي`, en:`Single-phase 48 V hybrid · lithium or lead-acid · ${a} A charge/discharge · ${pk} VA peak for 10 s off-grid · < 10 ms switch-over · full power at 40 °C · −25…60 °C · fanless natural cooling · IP65 · supports parallel` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt, pvVmax:600, battV:48, batA:a, eff:97.6, comm:["CAN","RS485","WiFi"], ip:"IP65", kg } })),
  // GoodWe ET LV GWxxK-ET-L-G10: three-phase 48 V hybrid 5–20 kW (official goodwe.com datasheet V2.1, 20261103). 400/380 V models only.
  ...[["GW5K-ET-L-G10",5,125,2,42.2,""],["GW6K-ET-L-G10",6,135,2,42.2,""],["GW8K-ET-L-G10",8,175,2,42.2,""],["GW10K-ET-L-G10",10,220,3,45.3,""],["GW12K-ET-L-G10",12,250,3,45.3,""],["GW15K-ET-L-G10",15,330,4,49.7,"165+165"],["GW20K-ET-L-G10",20,416,4,51.2,"208+208"]].map(([m,kw,a,mppt,kg,two]) => ({
    cat:"inverter", brand:"GoodWe", model:m, ds:"https://en.goodwe.com/Ftp/EN/Downloads/Datasheet/GW_ET-LV_Datasheet-EN.pdf",
    note:{ ar:`هجين ثلاثي الطور 48 فولت · ليثيوم LFP أو رصاص · شحن/تفريغ ${two?`${a} أمبير (مدخلا بطارية ${two})`:`${a} أمبير`} · ضعف القدرة لمدة 10 ثوانٍ · تحويل أقل من 4 ملي ثانية · ألواح حتى 1000 فولت و200% من القدرة · حمل غير متوازن حتى 150% · شحن البطارية من المولدة · −35…60°م · IP66 ومقاومة تآكل C4`, en:`Three-phase 48 V hybrid · LFP or lead-acid · ${two?`${a} A charge/discharge (two battery inputs ${two})`:`${a} A charge/discharge`} · 2× rated power for 10 s · < 4 ms switch-over · PV up to 1000 V and 200% oversizing · unbalanced output up to 150% · generator charging · −35…60 °C · IP66, C4 anti-corrosion` },
    specs:{ itype:"hybrid", phase:"3", kw, mppt, pvVmax:1000, battV:48, batA:a, eff:kw==15?97.9:97.8, comm:["CAN","RS485","WiFi","Bluetooth"], ip:"IP66", kg } })),
  // Sungrow MG5/6/8/10RL: single-phase 48 V hybrid (official Sungrow datasheet V3, SEA/MEA)
  ...[["MG5RL",5,120,2,18],["MG6RL",6,135,2,18],["MG8RL",8,190,3,26],["MG10RL",10,220,3,26]].map(([m,kw,a,mppt,kg]) => ({
    cat:"inverter", brand:"Sungrow", model:m, ds:"https://ghaddar.com/wp-content/uploads/2026/10/DS_20250721_MG5RL_MG6RL_MG8RL_MG10RL_Datasheet_V3_ENSEAMEA1.pdf",
    note:{ ar:`هجين أحادي الطور 48 فولت · شحن/تفريغ ${a} أمبير · ضعف القدرة لمدة 10 ثوانٍ · تحويل 4 ملي ثانية أو أقل · −25…60°م وقدرة كاملة فوق 45°م · IP65 · IEC 62109`, en:`Single-phase 48 V hybrid · ${a} A charge/discharge · 2× rated power for 10 s · ≤ 4 ms switch-over · −25…60 °C, full power above 45 °C · IP65 · IEC 62109` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt, pvVmax:500, battV:48, eff:97.6, comm:["CAN","RS485"], ip:"IP65", kg } })),
  // Deye SUN-5/6/7.6/8K-SG01LP1: single-phase 48 V hybrid (official deyeinverter.com datasheet)
  ...[["SUN-5K-SG01LP1",5,120],["SUN-6K-SG01LP1",6,135],["SUN-7.6K-SG01LP1",7.6,190],["SUN-8K-SG01LP1",8,190]].map(([m,kw,a]) => ({
    cat:"inverter", brand:"Deye", model:m, ds:"https://www.deyeinverter.com/deyeinverter/2023/06/27/datasheet_sun-(5-8k)k-sg01lp1-useu_230626_en.pdf",
    note:{ ar:`هجين 48 فولت · شحن/تفريغ ${a} أمبير · ضعف القدرة لمدة 10 ثوانٍ · −40…60°م ويخفّض القدرة فوق 45°م · حتى 16 جهاز على التوازي · IP65 · IEC 62109 وUL 1741 · ضمان 5 سنوات`, en:`48 V hybrid · ${a} A charge/discharge · 2× rated power for 10 s · −40…60 °C, derating above 45 °C · up to 16 in parallel · IP65 · IEC 62109, UL 1741 · 5-year warranty` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt:2, pvVmax:500, battV:48, eff:97.6, comm:["CAN","RS485"], ip:"IP65", kg:32 } })),
  // Must PV3900 8/10/12 kW: low-frequency off-grid 48 V (official mustsolar.com product page)
  ...[["PV3900-8048",8,100,"24 kVA"],["PV3900-10048",10,200,"30 kVA"],["PV3900-12048",12,200,"36 kVA"]].map(([m,kw,a,sg]) => ({
    cat:"inverter", brand:"Must", model:m, ds:"https://www.mustsolar.com/product/pv3900-series-8-12kw/",
    note:{ ar:`منفصل (أوف قريد) تردد منخفض 48 فولت · شاحن شمسي ${a} أمبير · ذروة ${sg} لتشغيل المحركات · تحويل 10 ملي ثانية · كفاءة الانفرتر أكثر من 88% · 0…50°م · حتى 3 أجهزة على التوازي`, en:`Off-grid low-frequency 48 V · ${a} A solar charger · ${sg} surge for motor starts · 10 ms transfer · inverter efficiency >88% · 0…50 °C · up to 3 in parallel` },
    specs:{ itype:"offgrid", phase:"1", kw, mppt:1, pvVmax:250, battV:48, eff:88 } })),
  // Growatt SPH 4000-10000TL3 BH: three-phase hybrid for high-voltage batteries 100-550 V (Growatt datasheet)
  ...[[4,97.6],[5,97.8],[6,98],[7,98.2],[8,98.2],[10,98.2]].map(([kw,eff]) => ({
    cat:"inverter", brand:"Growatt", model:`SPH ${kw*1000}TL3 BH`, ds:"https://growatt.tech/wp-content/uploads/2023/02/Growatt-sph-8000TL3-BH-8000W-inverter-datasheet-tr.pdf",
    note:{ ar:"هجين ثلاثي الطور لبطاريات عالية الجهد (100–550 فولت) وليس 48 فولت · تيار البطارية 25 أمبير · تحويل أقل من 0.5 ثانية · −25…60°م · تبريد طبيعي · IP65", en:"Three-phase hybrid for high-voltage batteries (100–550 V), not 48 V · 25 A battery current · < 0.5 s switch-over · −25…60 °C · natural cooling · IP65" },
    specs:{ itype:"hybrid", phase:"3", kw, mppt:2, pvVmax:1000, eff, comm:["CAN","RS485","RS232"], ip:"IP65", kg:28 } })),
  // SRNE ASF4880S180-H / ASF48100S200-H: single-phase off-grid 48 V (official SRNE datasheet V1.0)
  ...[["ASF4880S180-H",8,180,"5HP"],["ASF48100S200-H",10,200,"6HP"]].map(([m,kw,a,hp]) => ({
    cat:"inverter", brand:"SRNE", model:m, ds:"https://www.srnesolar.com/userfiles/files/2024/09/11/SRNE_ASF%20series_48V_8~10kW_EU_Solar%20storage%20inverter_Datasheet_V1.0.pdf",
    note:{ ar:`منفصل (أوف قريد) 48 فولت · شحن ${a} أمبير · ضعف القدرة (يشغّل محرك ${hp}) · تحويل 10 ملي ثانية · كفاءة 92% · −10…55°م ويخفّض فوق 45°م · IP20 للداخل فقط · ضمان سنتين`, en:`Off-grid 48 V · ${a} A charging · 2× power (runs a ${hp} motor) · 10 ms switch · 92% efficiency · −10…55 °C, derating above 45 °C · IP20 indoor only · 2-year warranty` },
    specs:{ itype:"offgrid", phase:"1", kw, mppt:2, pvVmax:500, battV:48, eff:92, comm:["CAN","RS485"], ip:"IP20", kg:27 } })),
  // SRNE ASP4880S180-H / ASP48100S200-H (EU datasheet V1.1) and ASP48120S200-Pro (EU datasheet V00): single-phase 230 V off-grid 48 V.
  // The US ASP 4–6.5 kW models (120/240 V split-phase, grid input 65–140 V) are left out: they do not fit Iraq's 230 V grid.
  ...[["ASP4880S180-H",8,180,100,"5HP",5500,"https://www.srnesolar.com/userfiles/files/2024/09/11/SRNE_ASP%20series_48V_8~10kW_EU_Solar%20storage%20inverter_datasheet_V1.1.pdf"],
      ["ASP48100S200-H",10,200,120,"6HP",5500,"https://www.srnesolar.com/userfiles/files/2024/09/11/SRNE_ASP%20series_48V_8~10kW_EU_Solar%20storage%20inverter_datasheet_V1.1.pdf"],
      ["ASP48120S200-Pro",12,200,150,"6HP",6600,"https://www.srnesolar.com/userfiles/files/2026/01/04/SRNE_ASP48120S200-Pro_EU_Single-Phase_Off-grid_Solar%20Storage%20Inverter_Datasheet_V00.pdf"]].map(([m,kw,a,g,hp,pv,ds]) => ({
    cat:"inverter", brand:"SRNE", model:m, ds,
    note:{ ar:`منفصل (أوف قريد) 230 فولت أحادي الطور لبطاريات 48 فولت (40–60) · شحن حتى ${a} أمبير (${g} من الشبكة/المولّدة) · ألواح ${pv}+${pv} واط على مدخلين MPPT حتى 500 فولت · ضعف القدرة (يشغّل محرك ${hp}) · تحويل 10 ملي ثانية${m.endsWith("-H")?" · يعمل بدون بطارية":""} · كفاءة 92% · −10…55°م ويخفّض فوق 45°م · حتى 6 على التوازي · IP20 للداخل فقط · ضمان سنتين · IEC 62109-1/-2`,
           en:`Off-grid 230 V single-phase for 48 V batteries (40–60 V) · up to ${a} A charging (${g} A from grid/generator) · PV ${pv}+${pv} W on 2 MPPT inputs, up to 500 V · 2× power (runs a ${hp} motor) · 10 ms switch${m.endsWith("-H")?" · works without a battery":""} · 92% efficiency · −10…55 °C, derating above 45 °C · up to 6 in parallel · IP20 indoor only · 2-year warranty · IEC 62109-1/-2` },
    specs:{ itype:"offgrid", phase:"1", kw, mppt:2, pvVmax:500, battV:48, eff:92, comm:["CAN","RS485"], ip:"IP20", kg:27 } })),
  // SRNE HYP4860S100-H 6.2 kW off-grid with parallel (EU datasheet V1.2) and HESP 4–6 kW 230 V hybrid, IP65 (EU datasheet 1.5)
  { cat:"inverter", brand:"SRNE", model:"HYP4860S100-H", ds:"https://www.srnesolar.com/userfiles/files/2025/01/02/SRNE_HYP%20series_6kW_48V_EU_parallel%20connection_Solar%20Storage%20Inverter_datasheet_V1.2.pdf",
    note:{ ar:"منفصل (أوف قريد) 6.2 كيلوواط 230 فولت أحادي الطور لبطاريات 48 فولت (40–60) · شحن حتى 100 أمبير (80 من الشبكة/المولّدة) · ألواح 4500+4500 واط على مدخلين MPPT حتى 550 فولت · ضعف القدرة 12.4 كيلوفولت أمبير (يشغّل محرك 5HP) · تحويل 10 ملي ثانية · كفاءة 92% · −10…55°م · حتى 6 على التوازي · واي فاي مدمج · IP20 للداخل فقط · 13 كغم · ضمان سنتين · EN 62109-1/-2",
           en:"Off-grid 6.2 kW, 230 V single-phase, for 48 V batteries (40–60 V) · up to 100 A charging (80 A from grid/generator) · PV 4500+4500 W on 2 MPPT inputs, up to 550 V · 2× surge 12.4 kVA (runs a 5 HP motor) · 10 ms switch · 92% efficiency · −10…55 °C · up to 6 in parallel · built-in Wi-Fi · IP20 indoor only · 13 kg · 2-year warranty · EN 62109-1/-2" },
    specs:{ itype:"offgrid", phase:"1", kw:6.2, mppt:2, pvVmax:550, battV:48, eff:92, comm:["CAN","RS485","WiFi"], ip:"IP20", kg:13 } },
  ...[["HESP4840S100-H",4,"3000+3000","3HP"],["HESP4846S100-H",4.6,"3500+3500","4HP"],["HESP4850S100-H",5.5,"4000+4000","4HP"],["HESP4855S100-H",5.5,"4000+4000","4HP"],["HESP4860S100-H",6,"4500+4500","4HP"]].map(([m,kw,pv,hp]) => ({
    cat:"inverter", brand:"SRNE", model:m, ds:"https://www.srnesolar.com/userfiles/files/2023/09/19/SRNE_HESP%20series_EU_48V_4%EF%BD%9E6kW_230V_Solar%20Storage%20Inverter_datasheet_1.5.pdf",
    note:{ ar:`هجين ${kw} كيلوواط 230 فولت أحادي الطور لبطاريات 48 فولت (40–60) · شحن شمسي 100 أمبير ومن الشبكة/المولّدة 60 أمبير · ألواح ${pv} واط على مدخلين MPPT حتى 500 فولت · ضعف القدرة (يشغّل محرك ${hp}) · تحويل 10 ملي ثانية · −25…60°م · حتى 6 على التوازي · IP65 يصلح للتركيب الخارجي · 20 كغم · ضمان 5 سنوات · IEC 62109-1/-2`,
           en:`Hybrid ${kw} kW, 230 V single-phase, for 48 V batteries (40–60 V) · 100 A solar charging, 60 A from grid/generator · PV ${pv} W on 2 MPPT inputs, up to 500 V · 2× surge (runs a ${hp} motor) · 10 ms switch · −25…60 °C · up to 6 in parallel · IP65, outdoor-rated · 20 kg · 5-year warranty · IEC 62109-1/-2` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt:2, pvVmax:500, battV:48, comm:["CAN","RS485"], ip:"IP65", kg:20 } })),
  // SRNE AEP4860S135-H: 6 kW single-phase 230 V off-grid, IP65 (official SRNE datasheet V00, Nov 2025)
  { cat:"inverter", brand:"SRNE", model:"AEP4860S135-H", ds:"https://www.srnesolar.com/userfiles/files/2025/11/06/SRNE_AEP4860S135-H_Single-Phase_Off-grid_Solar%20Storage%20Inverter_Datasheet_V00%5B20251103%5D.pdf",
    note:{ ar:"منفصل (أوف قريد) 6 كيلوواط 230 فولت أحادي الطور لبطاريات 48 فولت (40–60) · شحن وتفريغ حتى 135 أمبير (من الألواح أو الشبكة/المولّدة) · ألواح 6000+6000 واط على مدخلين MPPT حتى 500 فولت ويبدأ من 60 فولت · ضعف القدرة لمدة 10 ثوانٍ · تحويل 10 ملي ثانية · كفاءة 97.5% · −40…60°م ويخفّض فوق 45°م · حتى 6 على التوازي · IP65 يصلح للتركيب الخارجي · 17.5 كغم · ضمان 5 سنوات · IEC 62109-1/-2",
           en:"Off-grid 6 kW, 230 V single-phase, for 48 V batteries (40–60 V) · up to 135 A charge/discharge (from PV or grid/generator) · PV 6000+6000 W on 2 MPPT inputs, up to 500 V, starts at 60 V · 2× rated power for 10 s · 10 ms switch · 97.5% efficiency · −40…60 °C, derating above 45 °C · up to 6 in parallel · IP65, outdoor-rated · 17.5 kg · 5-year warranty · IEC 62109-1/-2" },
    specs:{ itype:"offgrid", phase:"1", kw:6, mppt:2, pvVmax:500, battV:48, eff:97.5, comm:["CAN","RS485"], ip:"IP65", kg:17.5 } },
  // Solax X1-Lite-LV 8/10/12 kW: single-phase 48 V hybrid (official solaxpower.com datasheet V1.5)
  ...[[8,190,2],[10,220,2],[12,250,3]].map(([kw,a,mppt]) => ({
    cat:"inverter", brand:"Solax", model:`X1-Lite-${kw}K-LV`, ds:"https://www.solaxpower.com/uploads/file/solax-x1-lite-lv-datasheet-en.pdf",
    note:{ ar:`هجين أحادي الطور 48 فولت · شحن/تفريغ ${a} أمبير · ضعف القدرة لمدة 10 ثوانٍ · تحويل أقل من 6 ملي ثانية · −25…60°م ويخفّض فوق 45°م · IP65 · IEC 62109`, en:`Single-phase 48 V hybrid · ${a} A charge/discharge · 2× rated power for 10 s · < 6 ms switch-over · −25…60 °C, derating above 45 °C · IP65 · IEC 62109` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt, pvVmax:600, battV:48, eff:97.6, comm:["CAN","RS485"], ip:"IP65", kg:38.5 } })),
  // Growatt SPM 8000/10000TL-HU: single-phase 48 V hybrid (Growatt datasheet via pretapower.com)
  ...[["SPM 8000TL-HU",8,165],["SPM 10000TL-HU",10,200]].map(([m,kw,a]) => ({
    cat:"inverter", brand:"Growatt", model:m, ds:"https://www.pretapower.com/wp-content/uploads/2025/09/Datasheet-of-SPM-8000-10000TL-HU-Growatt-Hybrid-Solar-Inverter.pdf",
    note:{ ar:`هجين أحادي الطور 48 فولت · شحن/تفريغ ${a} أمبير · 150% لمدة 5 ثوانٍ · تحويل أقل من 10 ملي ثانية · −25…60°م ويخفّض فوق 45°م · حتى 6 أجهزة على التوازي · IP65 · ضمان 10 سنوات`, en:`Single-phase 48 V hybrid · ${a} A charge/discharge · 150% for 5 s · < 10 ms switch-over · −25…60 °C, derating above 45 °C · up to 6 in parallel · IP65 · 10-year warranty` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt:3, pvVmax:600, battV:48, eff:97.5, comm:["CAN","RS485","WiFi"], ip:"IP65", kg:48.84 } })),
  // Growatt SPF 6000 ES Plus: single-phase 48 V off-grid (official Growatt datasheet, au.growatt.com)
  { cat:"inverter", brand:"Growatt", model:"SPF 6000 ES Plus", ds:"https://au.growatt.com/upload/file/SPF_6000_ES_Plus.pdf",
    note:{ ar:"منفصل عن الشبكة (off-grid) أحادي الطور 48 فولت · ليثيوم أو رصاص · قدرة لحظية 12000 فولت أمبير · ألواح حتى 8000 واط (MPPT 120–450 فولت) · شحن شمسي 100 أمبير وشحن من الكهرباء 80 أمبير · تحويل 10 ملي ثانية (20 كحد أقصى) · حتى 6 أجهزة على التوازي · فلتر غبار · 0…55°م · IP20", en:"Single-phase 48 V off-grid · lithium or lead-acid · 12000 VA surge · up to 8000 W of PV (MPPT 120–450 V) · 100 A solar and 80 A AC charging · 10 ms switch-over (20 ms max) · up to 6 in parallel · dust filter · 0…55 °C · IP20" },
    specs:{ itype:"offgrid", phase:"1", kw:6, mppt:2, pvVmax:500, battV:48, batA:100, eff:93, ip:"IP20", kg:13.5 } },
  // Livoltek HP1 S2: single-phase 48 V hybrid 1.5–6 kW (official Livoltek datasheet, edition 202608V1). 230 V models only.
  ...[["HP1-1K5S2",1.5,63,1],["HP1-3KS2",3,125,2],["HP1-3K6S2",3.68,125,2],["HP1-5KS2",5,125,2],["HP1-5KS2C",5,125,2],["HP1-6KS2",6,125,2]].map(([m,kw,a,mppt]) => ({
    cat:"inverter", brand:"Livoltek", model:m, ds:"https://info-support.livoltek.com/2-Product-Material/1-Product%20Datasheet/1-Inverter%20+%20BESS/DS_HP1-1.5-6KS2,%201.5K_3KL2.pdf",
    note:{ ar:`هجين أحادي الطور لبطاريات ليثيوم 48 فولت (40–60 فولت) · شحن/تفريغ ${a} أمبير · ضعف القدرة لمدة 10 ثوانٍ · تحويل أقل من 10 ملي ثانية · دخل مولدة · ألواح حتى 200% من القدرة · حتى 6 أجهزة على التوازي · شاشة لمس ملوّنة · −25…60°م (تخفيض فوق 45°م) · تبريد طبيعي · IP66`, en:`Single-phase hybrid for 48 V lithium batteries (40–60 V) · ${a} A charge/discharge · 2× rated power for 10 s · <10 ms switch-over · generator input · up to 200% PV oversizing · up to 6 in parallel · colour touch screen · −25…60 °C (derating above 45 °C) · natural cooling · IP66` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt, pvVmax:500, battV:48, batA:a, eff:97.6, comm:["CAN","RS485"], ip:"IP66", kg:15 } })),
  // Livoltek HP1 7.5–12 kW S2/S2M: single-phase 48 V hybrid (official Livoltek datasheet, edition 202608V1). 230 V models only.
  ...[["HP1-7K5S2M",7.5,190,2],["HP1-8KS2M",8,190,2],["HP1-10KS2",10,220,3],["HP1-12KS2",12,250,3]].map(([m,kw,a,mppt]) => ({
    cat:"inverter", brand:"Livoltek", model:m, ds:"https://info-support.livoltek.com/2-Product-Material/1-Product%20Datasheet/1-Inverter%20+%20BESS/DS_HP1-7.5-12KS2,5KL2.pdf",
    note:{ ar:`هجين أحادي الطور لبطاريات ليثيوم 48 فولت (40–60 فولت) · شحن/تفريغ ${a} أمبير · ضعف القدرة لمدة 10 ثوانٍ · تحويل أقل من 10 ملي ثانية · دخل مولدة · ألواح حتى 200% من القدرة وتيار 32 أمبير لكل MPPT (ألواح 182 و210) · −25…60°م (تخفيض فوق 45°م) · تبريد بمروحة · IP66`, en:`Single-phase hybrid for 48 V lithium batteries (40–60 V) · ${a} A charge/discharge · 2× rated power for 10 s · <10 ms switch-over · generator input · up to 200% PV oversizing, 32 A per MPPT (182/210 modules) · −25…60 °C (derating above 45 °C) · fan cooled · IP66` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt, pvVmax:500, battV:48, batA:a, eff:97.6, comm:["CAN","RS485"], ip:"IP66", kg:34 } })),
  // Livoltek GF1 S3: single-phase 48 V off-grid 3.5–6.2 kW (official Livoltek datasheet, edition 202610V2). 230 V models only.
  ...[["GF1-3K5S3",3.5,75,5250],["GF1-4K5S3",4.5,85,6750],["GF1-6K2S3",6.2,120,9300]].map(([m,kw,a,pv]) => ({
    cat:"inverter", brand:"Livoltek", model:m, ds:"https://info-support.livoltek.com/2-Product-Material/1-Product%20Datasheet/1-Inverter%20+%20BESS/DS_GF1-3.5-6.2KS3,%201.5-3KL3.pdf",
    note:{ ar:`منفصل عن الشبكة (off-grid) أحادي الطور 48 فولت · ليثيوم أو رصاص · شحن/تفريغ ${a} أمبير · ألواح حتى ${pv} واط (MPPT 60–450 فولت) · 1.5 ضعف القدرة لمدة 5 ثوانٍ · تحويل 10 ملي ثانية (20 كحد أقصى) · يعمل بدون بطارية · حتى 6 أجهزة على التوازي (يمكن ثلاثي الطور) · فلتر غبار قابل للفك · مخرجان للأحمال · −15…50°م · IP20`, en:`Single-phase 48 V off-grid · lithium or lead-acid · ${a} A charge/discharge · up to ${pv} W of PV (MPPT 60–450 V) · 1.5× rated power for 5 s · 10 ms switch-over (20 ms max) · works without a battery · up to 6 in parallel (three-phase possible) · removable dust filter · dual load outputs · −15…50 °C · IP20` },
    specs:{ itype:"offgrid", phase:"1", kw, mppt:1, pvVmax:500, battV:48, batA:a, eff:93, ip:"IP20", kg:10.5 } }))
];
CONFIG.itemOf = k => { for (const c of CONFIG.taxonomy) for (const g of c.groups) for (const i of g.items) if (i[0] === k) return i; return null; };
CONFIG.setOf = (cat, tags) => { const s = new Set((tags || []).map(k => (CONFIG.itemOf(k) || [])[3] || cat)); return (!s.size || s.has(cat)) ? cat : [...s][0]; };


/* ===== Certifications: tags, statuses, examples, guide article ===== */
CONFIG.certStatus = [["certified","حاصلة على شهادة","Certified"],["claimed","مُدّعاة","Claimed"],["design","التصميم متوافق فقط","Design-compliant only"]];
/* tier: main | basic.  ar/en = short meaning shown in the tooltip.  src: article = from the guide article, added = short note added by us */
CONFIG.certTags = [
 { k:"iec62619", label:"IEC 62619", tier:"main", src:"article", ar:"امتحان السلامة الأساسي لبطاريات الليثيوم الثابتة (stationary lithium batteries): قصر دائرة (short circuit) وشحن زائد (overcharge) وحرارة عالية، ويراقبون هل تنفجر أو تشتعل.", en:"The core safety exam for stationary lithium batteries: short circuit, overcharge and high heat, checking whether it explodes or catches fire." },
 { k:"iec63056", label:"IEC 63056", tier:"main", src:"article", ar:"امتحان مفصّل لبطاريات تخزين الطاقة المنزلية (home energy storage)، أي التي تُركَّب بقرب أهل البيت.", en:"A detailed exam for home energy-storage batteries, the kind installed close to the family." },
 { k:"ul1973", label:"UL 1973", tier:"main", src:"article", ar:"امتحان سلامة أمريكي للبطاريات الثابتة، ويشبه IEC 62619 في الهدف.", en:"An American safety exam for stationary batteries, with the same goal as IEC 62619." },
 { k:"ul9540a", label:"UL 9540A", tier:"main", src:"article", ar:"طريقة اختبار حريق (fire test method): يشعلون خلية (cell) واحدة عمداً ويسجّلون هل ينتقل الحريق إلى بقية الخلايا. نتيجتها بيانات تُستعمل في تقييم السلامة وليست شهادة نجاح مثل الباقي، فاسأل عن التقرير.", en:"A fire test method: one cell is set on fire on purpose and they record whether the fire spreads to the other cells. It produces data used in safety assessment rather than a pass/fail certificate like the others, so ask for the report." },
 { k:"ul9540", label:"UL 9540", tier:"main", src:"added", ar:"معيار أمريكي لسلامة نظام تخزين الطاقة كاملاً وليس الخلية فقط، ويعتمد عادةً على نتائج UL 9540A.", en:"An American safety standard for the complete energy-storage system, not just the cell. It usually relies on UL 9540A results." },
 { k:"vde2510", label:"VDE-AR-E 2510-50", tier:"main", src:"added", ar:"معيار ألماني صارم لسلامة بطاريات التخزين المنزلية الثابتة: يفحص البطارية كاملة (الخلايا ونظام الإدارة BMS والغلاف) ضد الشحن الزائد والقصر والحرارة والحريق.", en:"A strict German safety standard for stationary home storage batteries: it tests the whole battery (cells, BMS and enclosure) against overcharge, short circuit, heat and fire." },
 { k:"un383", label:"UN38.3", tier:"basic", src:"article", ar:"اختبار للنقل (transport test: ارتفاع واهتزاز وصدمات). كل بطارية نظامية تحمله، فوجوده لا يعني أنها ممتازة.", en:"A transport test (altitude, vibration, shocks). Every legitimate battery has it, so having it does not make a battery excellent." },
 { k:"ce", label:"CE", tier:"basic", src:"article", ar:"علامة أوروبية، وغالباً إقرار من الشركة نفسها.", en:"A European mark, often a declaration made by the company itself." },
 { k:"cb", label:"CB", tier:"basic", src:"added", ar:"نظام CB: تقرير اختبار دولي تعترف به دول كثيرة فلا يُعاد الاختبار في كل بلد.", en:"The CB Scheme: an international test report recognised by many countries, so the product is not retested in each one." },
 { k:"iec62477", label:"IEC 62477", tier:"basic", src:"added", ar:"سلامة أجهزة إلكترونيات القدرة مثل العواكس والمحوّلات.", en:"Safety of power-electronics equipment such as inverters and converters." },
 { k:"iec62040", label:"IEC 62040", tier:"basic", src:"added", ar:"معيار أنظمة الطاقة غير المنقطعة (UPS).", en:"The standard for uninterruptible power systems (UPS)." },
 { k:"iec60730", label:"IEC 60730", tier:"basic", src:"added", ar:"معيار أجهزة التحكم الكهربائية الأوتوماتيكية للاستخدام المنزلي (حماية وتحكم).", en:"Standard for automatic electrical controls for household use (protection and control functions)." },
 { k:"emc", label:"EMC", tier:"basic", src:"added", ar:"التوافق الكهرومغناطيسي: الجهاز لا يسبب تشويشاً لغيره ويتحمّل تشويش غيره.", en:"Electromagnetic compatibility: the device does not disturb others and tolerates interference from others." },
 { k:"lvd", label:"LVD", tier:"basic", src:"added", ar:"توجيه الجهد المنخفض الأوروبي: متطلبات السلامة الكهربائية للأجهزة ضمن نطاق جهد معيّن.", en:"The EU Low Voltage Directive: electrical safety requirements for equipment within a certain voltage range." },
 { k:"rohs", label:"RoHS", tier:"basic", src:"article", ar:"يخص المواد الضارة بالبيئة.", en:"Concerns materials that are harmful to the environment." },
 { k:"msds", label:"MSDS", tier:"basic", src:"article", ar:"ورقة معلومات وليست شهادة.", en:"An information sheet, not a certificate." },
 { k:"iec61851", label:"IEC 61851", tier:"main", src:"added", ar:"معيار السلامة الدولي لشواحن السيارات الكهربائية: الحماية من الصعق الكهربائي وتسريب التيار، وطريقة تواصل الشاحن مع السيارة.", en:"The international safety standard for EV chargers: protection against electric shock and leakage current, and how the charger talks to the car." },
 { k:"iec62196", label:"IEC 62196", tier:"basic", src:"added", ar:"معيار المقابس والقوابس الخاصة بشحن السيارات الكهربائية، مثل Type 2 وCCS2.", en:"The standard for EV charging plugs and sockets, such as Type 2 and CCS2." },
 { k:"iso15118", label:"ISO 15118", tier:"basic", src:"added", ar:"لغة التواصل الرقمي بين الشاحن السريع والسيارة، وهي التي تسمح بالشحن بمجرد توصيل الكيبل (Plug & Charge).", en:"The digital language between a fast charger and the car, which makes plug-and-charge possible." },
 { k:"cec", label:"CEC", tier:"basic", src:"added", ar:"اختصار يُستعمل لجهتين مختلفتين: مجلس الطاقة النظيفة الأسترالي (Clean Energy Council) أو لجنة الطاقة في كاليفورنيا (California Energy Commission). كلاهما قائمة موافقة للأداء أو الأهلية وليست اختبار حريق. اسأل التاجر أي واحدة يقصد.", en:"An abbreviation used by two different bodies: the Australian Clean Energy Council or the California Energy Commission. Both are approval/eligibility listings, not a fire test. Ask the dealer which one is meant." }
];
/* Example batteries for the guide table. From manufacturer datasheets: the dealer must verify. cell = cells carry it, pack = the battery pack carries it */
CONFIG.examples = [
 { n:"Hithium HeroEE 16", c:{ ul9540a:"cell", ul1973:"cell", iec62619:"both", un383:"both", ce:"pack", cb:"pack", iec62040:"pack" } },
 { n:"Pylontech Fidus Plus", c:{ iec62619:1, iec63056:1, un383:1, ce:1 } },
 { n:"Sungrow MBL160", c:{ iec62619:1, iec62477:1, ce:1, un383:1, msds:1, rohs:1 } }
];

/* ===== Battery Awards 2026 (16 kWh class) — editable data; ranking is computed from these rows =====
   src codes: "sheet" = official datasheet, "reseller" = a seller's page, "ai" = AI-generated summary, null = not listed.
   Only fields with src "sheet" can win an award. Update a row here and the page re-ranks itself. */
CONFIG.awards = {
  year: 2026, asOf: "2026-12",
  weights: { "IEC 62619":2, "IEC 63056":2, "UL 1973":2, "UL 9540":1, "UL 9540-DC":1 },
  rows: [
   { id:"hithium", cell:{mk:"Hithium",own:1,grade:1}, pw:[200,100], sCell:"sheet", sPow:"sheet", brand:"Hithium", model:"HeroEE 16", ch:[0,40], dis:[-20,40], cyc:11000, dod:100, crate:0.5, eol:70, ip:"IP30",
     certs:["CE","CB","UN38.3","IEC 62619"], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"ورقة بيانات أغسطس 2025. الإصدار الأحدث يذكر شحناً حتى 55°م.", en:"August 2025 datasheet. The newer version lists charging up to 55°C." } },
   { id:"deye", cell:null, pw:[230,230], sCell:"sheet", sPow:"sheet", brand:"Deye", model:"SE-F16-C / SE-F16", ch:[0,55], dis:[-20,55], cyc:6000, cycGt:true, dod:null, crate:null, eol:70, ip:"IP21",
     certs:["UN38.3","MSDS","CE","CB"], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"الموديل المباع في العراق هو SE-F16-C (حسب متجر طاقة الريادة نقلاً عن دليل Deye): IP21 للداخل فقط، والشهادات UN38.3 وMSDS وCE وCB. شهادات UL كانت لطراز SE-F16 Max الأمريكي وليست لهذا الموديل. عمق التفريغ غير مذكور (الطاقة المفيدة ≈14.4 kWh).", en:"The model sold in Iraq is the SE-F16-C (per Riyada Energy, citing Deye's manual): IP21 indoor only, certificates UN38.3, MSDS, CE, CB. The UL certificates belonged to the US SE-F16 Max, not this model. Depth of discharge not stated (usable ≈14.4 kWh)." } },
   { id:"pylontech", cell:{mk:"Pylontech",own:1}, pw:[200,null], sCell:"sheet", sPow:"sheet", brand:"Pylontech", model:"Fidus Plus FB-L-16", ch:[0,55], dis:[-20,60], cyc:8000, dod:90, crate:0.2, eol:null, ip:"IP65",
     certs:["IEC 62619","IEC 63056","UN38.3","EMC/CE"], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"الطراز Pro يشحن من -20 إلى 55°م. الدورات عند شحن 5–95% وتيار 0.2C. تفريغ مستمر 200A وذروة 300A لمدة 15 ثانية. كتيّب Pylontech الرسمي يذكر أن الخلايا من تصميمها وتصنيعها.", en:"The Pro model charges at -20 to 55°C. Cycles tested at 5–95% charge range and 0.2C. 200 A continuous, 300 A peak for 15 s. Pylontech's official brochure says its cells are self-designed and self-made." } },
   { id:"solax", cell:null, pw:[220,155], sCell:"sheet", sPow:"sheet", brand:"Solax", model:"TB-LD160", ch:[0,55], dis:[-20,55], cyc:8000, cycGt:true, dod:95, crate:0.5, eol:70, ip:"IP40",
     certs:["IEC 62619","CE-LVD","CE-EMC","UN38.3"], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"ورقة بيانات Solax TB-LD160 الرسمية، وهو الموديل المباع في العراق. السعة 16 kWh والمفيدة 15.2 kWh. اختبار الدورات: عمق تفريغ 95% وتيار 0.5C عند 25°م حتى 70% من السعة. IP40 للتركيب الداخلي على الأرض فقط.", en:"Official Solax TB-LD160 datasheet, the model sold in Iraq. 16 kWh nominal, 15.2 kWh usable. Cycle test: 95% depth of discharge, 0.5C at 25°C, to 70% capacity. IP40, indoor floor-mounted only." } },
   { id:"dyness-plus", cell:null, pw:[200,140], sCell:"sheet", sPow:"sheet", brand:"Dyness", model:"PowerBrick Plus", ch:[0,55], dis:[-20,55], cyc:8000, cycGt:true, dod:95, crate:0.2, eol:70, ip:"IP65",
     certs:["IEC 62619","UN38.3"], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"ورقة 20251210. اختبار الدورات بتيار 0.2C وهو أخفّ من 0.5C.", en:"Sheet 20251210. Cycle test at 0.2C, gentler than 0.5C." } },
   { id:"dyness-sc", cell:null, pw:[200,140], sCell:"sheet", sPow:"sheet", brand:"Dyness", model:"PowerBrick SC", ch:[0,55], dis:[-20,55], cyc:8000, cycGt:true, dod:95, crate:0.2, eol:70, ip:"IP20",
     certs:["IEC 62619","UN38.3"], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"ورقة 20251030. IP20 للتركيب الداخلي فقط.", en:"Sheet 20251030. IP20, indoor only." } },
   { id:"sungrow", cell:null, pw:[200,157], sCell:"sheet", sPow:"sheet", brand:"Sungrow", model:"MBL160", ch:[0,55], dis:[-20,55], cyc:8000, dod:90, crate:0.5, eol:null, ip:"IP20",
     certs:["CE","IEC 62619","IEC 62477","UN38.3","MSDS","RoHS"], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"ورقة بيانات Sungrow الرسمية (الإصدار 4). اختبار الدورات: عمق تفريغ 90% وتيار 0.5C عند 25°م. للتركيب الداخلي فقط.", en:"Official Sungrow datasheet (version 4). Cycle test: 90% depth of discharge, 0.5C at 25°C. Indoor only." } },
   { id:"goodwe", cell:null, pw:[200,null], sCell:"sheet", sPow:"sheet", brand:"GoodWe", model:"Lynx A G4 16kWh", ch:[0,55], dis:[-20,55], cyc:10000, dod:null, crate:null, eol:null, ip:"IP65",
     certs:["IEC 62619","IEC 63056","IEC 60730","CE","UN38.3","MSDS"], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"ورقة بيانات GoodWe الرسمية (الإصدار 2.1، مايو 2026)، الموديل GW16.1-BAT-LV-G10. السعة 16.1 kWh والمفيدة 14.9 kWh، بخلايا 314Ah. الورقة وموقع GoodWe يذكران 10000 دورة دون عمق التفريغ أو التيار أو نهاية العمر، لذلك لا تدخل منافسة أطول عمر. تفريغ مستمر 200A وشحن 157A. IP65 ومقاومة تآكل C5M، وإطفاء الحريق بالإيروسول اختياري.", en:"Official GoodWe datasheet (V2.1, May 2026), model GW16.1-BAT-LV-G10. 16.1 kWh nominal, 14.9 kWh usable, 314 Ah cells. The sheet and GoodWe's website give 10,000 cycles without depth of discharge, C-rate or end of life, so it cannot compete for longest life. 200 A continuous discharge, 157 A charge. IP65 with C5M corrosion resistance; aerosol fire suppression is optional." } },
   { id:"livoltek", cell:null, pw:[200,157], sCell:"sheet", sPow:"sheet", brand:"Livoltek", model:"HomCellar-16kWh-E2", ch:[0,55], dis:[-20,55], cyc:8000, dod:90, crate:0.5, eol:70, ip:"IP65",
     certs:[], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"ورقة بيانات Livoltek الرسمية (الإصدار 202611V5). اختبار الدورات: عمق تفريغ 90% وتيار 0.5C عند 25°م ونهاية عمر 70%. شحن وتفريغ مستمر 157 أمبير وأقصى تفريغ 200 أمبير. IP65 داخل وخارج، والتسخين الذاتي وإطفاء الإيروسول اختياريان. الورقة لا تذكر أي شهادات سلامة. الضمان 5 سنوات استبدال أكّدته الشركة لنا مباشرة (ديسمبر 2026)، والشهادات ومصنّع الخلايا ستُرسلها الشركة لاحقاً.", en:"Official Livoltek datasheet (edition 202611V5). Cycle test: 90% depth of discharge, 0.5C at 25 °C, 70% end of life. 157 A continuous charge/discharge, 200 A max discharge. IP65 indoor/outdoor; self-heating and aerosol suppression are optional. The sheet lists no safety certificates. 5-year replacement warranty confirmed to us directly by the company (December 2026); certificates and cell maker to follow from the company." } },
   { id:"chisage", cell:null, pw:[150,150], sCell:"sheet", sPow:"sheet", brand:"Chisage", model:"MOON16-G", ch:[0,60], dis:[-20,60], cyc:8000, dod:90, crate:0.5, eol:70, ip:"IP20",
     certs:["IEC 62619","CE-EMC","RoHS","UN38.3"], sHeat:"ai", sLife:"ai", sCert:"ai",
     note:{ ar:"كل الأرقام من ملخص ذكاء اصطناعي، ومصدر آخر يذكر 6000 دورة.", en:"All values come from an AI summary; another source lists 6000 cycles." } },
   { id:"lvtopsun", cell:null, pw:[200,200], sCell:"sheet", sPow:"sheet", brand:"LVTOPSUN", model:"LVTS-512314-G4", op:[-20,60], cyc:8000, dod:90, crate:0.5, eol:60, ip:"IP65",
     certs:["UN38.3","CE","CE-EMC","MSDS"], sHeat:"sheet", sLife:"sheet", sCert:"ai",
     note:{ ar:"نطاق تشغيل واحد بلا فصل للشحن. اختبار الدورات ينتهي عند 60% من السعة.", en:"One operating range with no charge/discharge split. Cycle test ends at 60% capacity." } },
   { id:"better", cell:null, pw:[200,200], sCell:"sheet", sPow:"sheet", brand:"Better Energy", model:"ELESHELL16K", op:[0,50], cyc:8000, cycGt:true, dod:80, crate:null, eol:null, ip:"IP54",
     certs:["UN38.3","CE-EMC","IEC 62619","MSDS","RoHS"], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"نطاق تشغيل واحد، ونهاية العمر غير مذكورة.", en:"One operating range; end-of-life level not stated." } },
   { id:"eve", cell:{mk:"EVE",own:1}, pw:[160,150], sCell:"sheet", sPow:"sheet", brand:"EVE", model:"RES-PLW-I-16.0", ch:[0,60], dis:[-20,60], cyc:6000, dod:90, crate:null, eol:70, ip:"IP20",
     certs:["UN38.3"], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"ورقة EVE الرسمية: حرارة الشحن 0–60°م والتفريغ -20–60°م. الشهادة المؤكدة UN38.3 فقط، أما IEC 62619 وCE فمكتوب أن التصميم «متوافق» معها وليس أنها شهادة صادرة. ورقة PLW-I-16.0 (من الموزّع) تذكر 6000 دورة عند تفريغ 90% و25°م حتى 70% من السعة، ولا تذكر تيار الاختبار.", en:"Official EVE sheet: charge 0–60°C, discharge -20–60°C. Only UN38.3 is stated as certified; for IEC 62619 and CE the sheet says the design is \"compliant with\" them, not that a certificate was issued. The PLW-I-16.0 sheet (from the distributor) gives 6000 cycles at 90% DoD and 25°C to 70% capacity, with no test current stated." } },
   { id:"basengreen", cell:null, pw:[200,null], sCell:"sheet", sPow:"sheet", brand:"BasenGreen", model:"BR-VT-LV 16KWH", ch:[0,60], dis:[-20,60], cyc:8000, dod:80, crate:0.5, eol:null, ip:"IP55",
     certs:[], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"ورقة BasenGreen الرسمية: حرارة الشحن 0–60°م والتفريغ -20–60°م، و8000 دورة عند تفريغ 80% وتيار 0.5C و25°م (نهاية العمر غير مذكورة). IP55. الورقة لا تذكر أي شهادة.", en:"Official BasenGreen sheet: charge 0–60°C, discharge -20–60°C; 8000 cycles at 80% DoD, 0.5C, 25°C (end-of-life level not stated). IP55. The sheet lists no certificates." } },
   { id:"felicity", cell:null, pw:[160,160], sCell:"sheet", sPow:"sheet", brand:"Felicity", model:"FLB48314TG1-H", ch:[-20,55], dis:[-20,55], cyc:8000, dod:90, crate:0.5, eol:70, ip:"IP65", certs:["IEC 62619","IEC 63056","UN38.3"], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"16 كيلوواط ساعة مع سخّان داخلي (شحن من −20°م). الحرارة والعمر من ورقة البيانات (8000 دورة عند 90% و0.5C)، وشهادتا IEC 62619 وIEC 63056 من شهادات CB الرسمية على موقع الشركة. النسخة العادية FLB48314TG1 تشحن من 0°م فقط", en:"16 kWh with a built-in heater (charges from −20 °C). Heat and life from the datasheet (8000 cycles at 90% and 0.5C); IEC 62619 and IEC 63056 from the official CB certificates on the company site. The plain FLB48314TG1 charges from 0 °C only" } },
   { id:"srnesf", cell:null, pw:[200,200], sCell:"sheet", sPow:"sheet", brand:"SRNE", model:"SR-SF16B-Pro", ch:[0,55], dis:[-10,55], cyc:8000, dod:null, crate:null, eol:null, ip:"IP30",
     certs:["IEC 62619","UN38.3","MSDS","EN IEC 61000-6"], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"ورقة بيانات SRNE الرسمية لسلسلة SF-Pro (V00). 16.07 كيلوواط ساعة و314 أمبير ساعة، شحن/تفريغ 200 أمبير، إطفاء إيروسول، IP30 للداخل، ضمان 10 سنوات. الورقة تذكر 8000 دورة دون عمق التفريغ أو سرعة الشحن، لذلك لا يدخل ترتيب العمر.", en:"Official SRNE SF-Pro series datasheet (V00). 16.07 kWh, 314 Ah, 200 A charge/discharge, aerosol fire suppression, IP30 for indoors, 10-year warranty. The sheet lists 8000 cycles without the depth of discharge or C-rate, so it is not ranked for life." } },
   { id:"zetara", cell:{mk:"Zetara",own:1}, pw:[200,200], sCell:"sheet", sPow:"sheet", brand:"Zetara", model:"ZTLB16KA2", ch:[0,50], dis:[-20,55], cyc:10000, cycGt:true, dod:80, crate:0.5, eol:null, ip:null,
     certs:["IEC 62619"], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"ورقة مواصفات Zetara الرسمية V1.0 (16.08 كيلوواط ساعة، 314 أمبير ساعة، شحن وتفريغ مستمر 200 أمبير والشحن الموصى 100 أمبير، أكثر من 10000 دورة عند 0.5C و80% DoD، 116 كغم). الخلايا من صنع Zetara نفسها في مصنعها في جيانغمن، وخلية 314Ah حاصلة على IEC 62619 من TÜV Rheinland (شهادة CB رقم JPTUV-171309). وتحمل Zetara شهادة IEC 62619 ثانية (JPTUV-174471) لأنظمة البطاريات. الورقة لا تذكر درجة الحماية IP.", en:"Official Zetara spec sheet V1.0 (16.08 kWh, 314 Ah, 200 A continuous charge and discharge with 100 A recommended charge, over 10,000 cycles at 0.5C and 80% DoD, 116 kg). The cells are made by Zetara itself at its Jiangmen factory, and the 314Ah cell holds IEC 62619 from TÜV Rheinland (CB certificate JPTUV-171309). Zetara also holds a second IEC 62619 certificate (JPTUV-174471) for its battery systems. The sheet lists no IP rating." } },
   { id:"alplivo", cell:null, pw:[200,157], sCell:"sheet", sPow:"sheet", brand:"AlpSolarr", model:"LIVO-16E", ch:[0,60], dis:[-20,60], cyc:6000, dod:90, crate:0.5, eol:80, ip:"IP20",
     certs:["UN38.3"], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"من كتالوج AlpSolarr الرسمي 2026. 16.08 كيلوواط ساعة و314 أمبير ساعة، شحن/تفريغ حتى 200 أمبير، 6000 دورة عند 90% و0.5C حتى 80% من السعة، IP20 للداخل، ضمان 5 سنوات. لا يذكر معيار سلامة للبطارية مثل IEC 62619 (فقط UN38.3).", en:"From the official AlpSolarr 2026 catalogue. 16.08 kWh, 314 Ah, up to 200 A charge/discharge, 6000 cycles at 90% and 0.5C to 80% EOL, IP20 for indoors, 5-year warranty. No battery safety standard such as IEC 62619 is listed (UN38.3 only)." } },
   { id:"sofar16", cell:null, pw:[200,150], sCell:"sheet", sPow:"sheet", brand:"Sofar", model:"SF-16KWH-L1-PLUS", ch:[0,55], dis:[-20,60], cyc:8000, dod:90, crate:0.2, eol:null, ip:"IP65",
     certs:[], sHeat:"sheet", sLife:"sheet", sCert:"sheet",
     note:{ ar:"ورقة بيانات SOFAR الرسمية (V1.1، أيلول 2026). 16 كيلوواط ساعة، شحن/تفريغ 150 أمبير (تفريغ أقصى 200)، IP65، ضمان 10 سنوات. 8000 دورة عند 90% DoD لكن بتيار 0.2C (أسهل من 0.5C) ونهاية العمر غير مذكورة. الورقة لا تذكر أي شهادة سلامة.", en:"Official SOFAR datasheet (V1.1, Sept 2026). 16 kWh, 150 A charge/discharge (200 A max discharge), IP65, 10-year warranty. 8000 cycles at 90% DoD but at 0.2C (easier than 0.5C) and the end-of-life point is not stated. The sheet lists no safety certificate." } }
  ],
  text: {
   ar: {
    title:"جوائز البطاريات 2026", sub:"فئة 16 كيلوواط ساعة (16 kWh): الفائز والوصيف",
    notice:"هذه الصفحة جُمعت بالذكاء الاصطناعي بعد بحث معمّق في أوراق البيانات (datasheets) المنشورة. هي ليست اختباراً مخبرياً ولا إعلاناً من أي شركة. الأرقام تتغير حسب إصدار الورقة والسوق، فاطلب من التاجر ورقة بيانات الموديل نفسه.",
    asOf:"حسب أوراق البيانات المتاحة في نوفمبر 2026",
    winner:"الفائز", runner:"الوصيف", tied:"تعادل", jointW:"فائزان بالتساوي",
    heat:{ h:"الأفضل في تحمّل الحرارة", t:"Heat tolerance", d:"نجمع أعلى حرارة شحن (charge) وأعلى حرارة تفريغ (discharge) من ورقة البيانات الرسمية. الشحن في الحر هو الأهم في العراق.", u:"°م (شحن / تفريغ)" },
    life:{ h:"الأطول عمراً", t:"Longest life", d:"الدورات (cycles) × عمق التفريغ (DoD)، ثم نوحّد نهاية العمر عند 70% من السعة لأن الشركات تختبر حتى نقاط مختلفة: من يعدّ الدورات حتى 60% يأخذ ×0.75، ومن يعدّها حتى 80% يأخذ ×1.5. إذا لم تذكر الورقة نهاية العمر نفترض 70%. عند التعادل يفوز من اختُبر بتيار أعلى (C-rate).", u:"دورة كاملة حتى 70%" },
    cell:{ h:"أوضح مصدر للخلايا", t:"Cell origin", d:"البطارية بجودة خلاياها. نقطتان إذا ذُكر صانع الخلايا، ونقطة إضافية إذا ذُكر موديل الخلية، ونقطة إضافية إذا كانت الشركة نفسها تصنع الخلايا (المصدر مؤكد). «Grade A» بدون ذكر الصانع = نقطة واحدة. أغلب أوراق البيانات لا تذكر الصانع إطلاقاً.", u:"نقطة" },
    pow:{ h:"الأقوى تفريغاً", t:"Power", d:"أقصى تيار تفريغ مستمر × 51.2 فولت = القدرة التي تعطيها البطارية الواحدة بدون توقف، وهي مهمة لتشغيل المكيفات والمضخات. عند التعادل يفوز التيار الموصى به (rated) الأعلى.", u:"كيلوواط مستمر" },
    cert:{ h:"الأفضل في الشهادات", t:"Certificates", d:"نقاط للمعايير الرئيسية المذكورة في الورقة: IEC 62619 وIEC 63056 وUL 1973 (نقطتان لكل منها) وUL 9540 (نقطة). أما UL 9540A فهي طريقة اختبار حريق وليست شهادة نجاح فلا تُحسب. هذا ترتيب لما هو مكتوب في الورقة وليس حكماً على السلامة.", u:"نقطة" },
    all:"كل الترتيب", how:"كيف حسبنا؟",
    howP:["يدخل الترتيب فقط من لديه رقم مأخوذ من ورقة بيانات رسمية. الأرقام المأخوذة من صفحة تاجر أو ملخص ذكاء اصطناعي تظهر في الجدول بعلامة تنبيه ولا تفوز بأي جائزة.","الدورات الكاملة حتى 70% حساب تقريبي يفترض أن السعة تنقص بشكل منتظم، لكنه يمنع فوز شركة لأنها اختارت اختباراً أسهل.","الشهادات لم تعد جائزة، لكنها ما زالت في الجدول الكامل لتقارن بنفسك.","إذا لم يذكر الجدول رقماً فهو غير مذكور في الورقة التي وصلتنا، وليس صفراً."],
    tbl:"الجدول الكامل", cols:["البطارية","حرارة الشحن / التفريغ °م","الدورات (cycles)","دورات حتى 70%","الخلايا","التفريغ المستمر","IP","الشهادات","ملاحظة"],
    srcLegend:["✓ ورقة بيانات رسمية","⚠ صفحة تاجر","🤖 ملخص ذكاء اصطناعي","— غير مذكور"],
    single:"نطاق واحد", back:"الرئيسية", guide:"دليل الشهادات", empty:"لا يوجد",
    foot:"الأرقام أعلاه من أوراق بيانات الشركات وقد تتغير. تحقّق دائماً من الورقة والشهادة للموديل نفسه قبل الشراء."
   },
   en: {
    title:"Battery Awards 2026", sub:"16 kWh class: winner and runner-up",
    notice:"This page was compiled by AI after deep research in published datasheets. It is not a lab test and not an advertisement from any company. Numbers change with the datasheet version and market, so ask the dealer for the datasheet of the exact model.",
    asOf:"Based on datasheets available in November 2026",
    winner:"Winner", runner:"Runner-up", tied:"Tied", jointW:"Joint winners",
    heat:{ h:"Best heat tolerance", t:"Heat tolerance", d:"We add the highest charge temperature and the highest discharge temperature from the official datasheet. Charging in the heat matters most in Iraq.", u:"°C (charge / discharge)" },
    life:{ h:"Longest life", t:"Longest life", d:"Cycles × depth of discharge, then normalised to a 70% end of life, because companies count cycles to different points: counting to 60% gets ×0.75, counting to 80% gets ×1.5. If the sheet gives no end of life we assume 70%. On a tie, the battery tested at a higher C-rate wins.", u:"full cycles to 70%" },
    cell:{ h:"Clearest cell origin", t:"Cell origin", d:"A battery is only as good as its cells. 2 points if the cell maker is named, +1 if the cell model is named, +1 if the company makes the cells itself (origin certain). 'Grade A' without a maker = 1 point. Most datasheets do not name the maker at all.", u:"points" },
    pow:{ h:"Most power", t:"Power", d:"Max continuous discharge current × 51.2 V = the power one battery delivers non-stop, which matters for air conditioners and pumps. On a tie, the higher rated (recommended) current wins.", u:"kW continuous" },
    cert:{ h:"Best certificates", t:"Certificates", d:"Points for the main standards listed on the sheet: IEC 62619, IEC 63056 and UL 1973 (2 points each) and UL 9540 (1 point). UL 9540A is a fire test method, not a pass/fail certificate, so it is not counted. This ranks what is written on the sheet; it is not a safety verdict.", u:"points" },
    all:"Full ranking", how:"How we calculated",
    howP:["Only batteries with a number taken from an official datasheet can be ranked. Numbers from a reseller page or an AI summary appear in the table with a warning mark and cannot win.","Full cycles to 70% is a rough calculation that assumes capacity fades evenly, but it stops a company winning just because it picked an easier test.","Certificates are no longer an award, but they stay in the full table so you can compare them yourself.","If the table shows no number, it was not stated on the sheet we received. It is not zero."],
    tbl:"Full table", cols:["Battery","Charge / discharge °C","Cycles","Cycles to 70%","Cells","Continuous discharge","IP","Certificates","Note"],
    srcLegend:["✓ official datasheet","⚠ reseller page","🤖 AI summary","— not listed"],
    single:"single range", back:"Home", guide:"Certifications guide", empty:"None",
    foot:"The figures above come from company datasheets and may change. Always check the datasheet and the certificate of the exact model before buying."
   }
  }
};

/* Batteries from the Battery Awards added to the datasheet library: datasheet values only (cycles, depth of discharge,
   temperatures, IP). Voltage/kWh are the nominal 51.2 V / 16 kWh class; add datasheet links and full specs as they arrive. */
// Sungrow MBL050 / MBL120 / MBL160: LFP 51.2 V floor or wall battery (official Sungrow datasheet V4 MEA)
CONFIG.library.push(...[["MBL050",100,5.12,6000,50,100,110,150,47.5],["MBL120",230,11.8,6000,115,230,250,300,86.5],["MBL160",314,16.08,8000,157,200,210,300,114.2]].map(([m,ah,kwh,cyc,nom,max,pc,pd,kg]) => ({
  cat:"battery", brand:"Sungrow", model:m, ds:"https://info-support.sungrowpower.com/datasheet-materials/128a9894-8cf7-47be-b436-60af212d61ba.pdf",
  note:{ ar:`ليثيوم LFP · ${kwh} كيلوواط ساعة · ${cyc} دورة عند عمق تفريغ 90% وتيار 0.5C · شحن 0…55°م وتفريغ −20…55°م · IP20 للداخل · حتى 20 وحدة على التوازي · CE وIEC 62619 وIEC 62477 وUN 38.3 · تعمل مع انفرترات سنغرو MG RL`, en:`LFP · ${kwh} kWh · ${cyc} cycles at 90% DoD, 0.5C · charge 0…55 °C, discharge −20…55 °C · IP20 indoor · up to 20 in parallel · CE, IEC 62619, IEC 62477, UN 38.3 · works with Sungrow MG RL inverters` },
  specs:{ chem:"LFP", volt:51.2, ah, kwh, dod:90, contChg:nom, contDis:nom, maxA:max, peakA:pd, peakSec:3, cycles:cyc, testDoD:90, testC:0.5, ip:"IP20", kg, tmin:-20, tmax:55, comm:["CAN","RS485"], cooling:"natural", parallel:20, inverters:"Sungrow MG5RL, MG6RL, MG8RL, MG10RL, MG12RL" } })));
// GoodWe Lynx A G4 16 kWh (GW16.1-BAT-LV-G10): LFP 51.2 V floor/wall battery (official goodwe.com datasheet V2.1, 20260522)
CONFIG.library.push({
  cat:"battery", brand:"GoodWe", model:"Lynx A G4 16kWh", ds:"https://en.goodwe.com/Ftp/EN/Downloads/Datasheet/GW_Lynx-A-G4-16kWh_Datasheet-EN.pdf",
  note:{ ar:"ليثيوم LFP بخلايا 314 أمبير-ساعة · 16.1 كيلوواط ساعة (14.9 مفيدة) · شحن 157 وتفريغ 200 أمبير · قدرة 10 كيلوواط وذروة 16 كيلوواط لمدة 15 ثانية · 10000 دورة (الورقة لا تذكر شروط الاختبار) · شحن 0…55°م وتفريغ −20…55°م · IP65 ومقاومة تآكل C5M · حتى 30 وحدة على التوازي · إطفاء إيروسول اختياري · IEC 62619 وIEC 63056 وIEC 60730 وCE وUN 38.3 · الموديل GW16.1-BAT-LV-G10", en:"LFP with 314 Ah cells · 16.1 kWh (14.9 usable) · 157 A charge, 200 A discharge · 10 kW output, 16 kW peak for 15 s · 10,000 cycles (test conditions not stated) · charge 0…55 °C, discharge −20…55 °C · IP65, C5M corrosion resistance · up to 30 in parallel · optional aerosol fire suppression · IEC 62619, IEC 63056, IEC 60730, CE, UN 38.3 · model GW16.1-BAT-LV-G10" },
  specs:{ chem:"LFP", volt:51.2, ah:314, kwh:16.1, usable:14.9, contChg:157, contDis:200, maxA:200, cycles:10000, ip:"IP65", kg:122, tmin:-20, tmax:55, comm:["CAN"], fire:"optional", parallel:30 } });
// Livoltek batteries (official Livoltek datasheets, editions 2026). No certificates are listed on the HomCellar sheets.
CONFIG.library.push(...[
  ["HomCellar-16-B2", "بطارية أرضية بعجلات وشاشة LCD · 51.2 فولت 314 أمبير-ساعة (16S) · IP20 للداخل", "Floor battery on wheels with LCD screen · 51.2 V 314 Ah (16S) · IP20, indoor",
   { volt:51.2, ah:314, kwh:16, maxA:200, ip:"IP20", kg:110.5 }, "DS_HomCellar-15_16kWh-B2.pdf"],
  ["HomCellar-15-B2", "بطارية أرضية بعجلات وشاشة LCD · 48 فولت 314 أمبير-ساعة (15S، 40.5–54 فولت) · IP20 للداخل", "Floor battery on wheels with LCD screen · 48 V 314 Ah (15S, 40.5–54 V) · IP20, indoor",
   { volt:48, ah:314, kwh:15, maxA:200, ip:"IP20", kg:105.5 }, "DS_HomCellar-15_16kWh-B2.pdf"],
  ["HomCellar-16kWh-E1", "بطارية أرضية بعجلات · 51.2 فولت 314 أمبير-ساعة (16S) · IP21 للداخل", "Floor battery on wheels · 51.2 V 314 Ah (16S) · IP21, indoor",
   { volt:51.2, ah:314, kwh:16, maxA:200, ip:"IP21", kg:115 }, "DS_HomCellar-15_16kWh-E1(IP21).pdf"],
  ["HomCellar-15kWh-E1", "بطارية أرضية بعجلات · 48 فولت 314 أمبير-ساعة (15S، 40.5–54 فولت) · IP21 للداخل", "Floor battery on wheels · 48 V 314 Ah (15S, 40.5–54 V) · IP21, indoor",
   { volt:48, ah:314, kwh:15, maxA:200, ip:"IP21", kg:110 }, "DS_HomCellar-15_16kWh-E1(IP21).pdf"],
  ["HomCellar-16kWh-E2", "بطارية أرضية بعجلات · 51.2 فولت 314 أمبير-ساعة (16S) · شحن وتفريغ مستمر 157 أمبير · IP65 داخل وخارج · تسخين ذاتي للخلايا وإطفاء حريق إيروسول (اختياريان)", "Floor battery on wheels · 51.2 V 314 Ah (16S) · 157 A continuous charge/discharge · IP65 indoor/outdoor · optional cell self-heating and aerosol fire suppression",
   { volt:51.2, ah:314, kwh:16, contChg:157, contDis:157, maxA:200, ip:"IP65", kg:117, fire:"optional" }, "DS_HomCellar-16kWh-E2(IP65).pdf"],
].map(([m,ar,en,sp,f]) => ({ cat:"battery", brand:"Livoltek", model:m, ds:"https://info-support.livoltek.com/2-Product-Material/1-Product%20Datasheet/2-Battery/"+f,
  note:{ ar:`ليثيوم LFP · ${ar} · شحن حتى 160 وتفريغ حتى 200 أمبير · 8000 دورة عند عمق تفريغ 90% وتيار 0.5C ونهاية عمر 70% · شحن 0…55°م وتفريغ −20…55°م · CAN وRS485 · حتى 15 على التوازي`, en:`LFP · ${en} · up to 160 A charge, 200 A discharge · 8000 cycles at 90% DoD, 0.5C, 70% end of life · charge 0…55 °C, discharge −20…55 °C · CAN & RS485 · up to 15 in parallel` },
  specs:{ chem:"LFP", dod:90, cycles:8000, testDoD:90, testC:0.5, tmin:-20, tmax:55, comm:["CAN","RS485"], cooling:"natural", parallel:15, ...sp } })));
CONFIG.library.push(
  { cat:"battery", brand:"Livoltek", model:"BLF-SR51100", ds:"https://info-support.livoltek.com/2-Product-Material/1-Product%20Datasheet/2-Battery/DS_BLF-SR05-35.pdf",
    note:{ ar:"ليثيوم LFP · وحدة مكدّسة 5.12 كيلوواط ساعة (51.2 فولت 100 أمبير-ساعة) · من 1 إلى 7 وحدات (5.12–35.8 كيلوواط ساعة) · شحن 85 وتفريغ 100 أمبير · 6000 دورة · شحن 0…60°م وتفريغ −10…60°م · تسخين للحرارة المنخفضة · IP65 داخل وخارج", en:"LFP · 5.12 kWh stackable module (51.2 V 100 Ah) · 1 to 7 modules (5.12–35.8 kWh) · 85 A charge, 100 A discharge · 6000 cycles · charge 0…60 °C, discharge −10…60 °C · low-temperature heating · IP65 indoor/outdoor" },
    specs:{ chem:"LFP", volt:51.2, ah:100, kwh:5.12, dod:90, maxA:100, cycles:6000, ip:"IP65", kg:50.5, tmin:-10, tmax:60, comm:["CAN","RS485"], cooling:"natural", parallel:7 } },
  ...[["BLF-B51100",100,5.12,42.6,"IP20",25],["BLF-B51150",150,7.68,63,"IP21",38.4]].map(([m,ah,kwh,kg,ip,max]) => ({ cat:"battery", brand:"Livoltek", model:m, ds:"https://info-support.livoltek.com/2-Product-Material/1-Product%20Datasheet/2-Battery/DS_BLF-B51100(5kWh)_B51150(8kWh).pdf",
    note:{ ar:`ليثيوم LFP · بطارية 48 فولت ${kwh} كيلوواط ساعة (51.2 فولت ${ah} أمبير-ساعة) · شحن 80 وتفريغ 100 أمبير · 6000 دورة · عمق تفريغ 100% (يوصى بـ 90%) · حتى 5 وحدات (${max} كيلوواط ساعة) · شحن 0…50°م وتفريغ −20…55°م · ${ip} للداخل · IEC 62619 وIEC 61000 وUN 38.3`, en:`LFP · 48 V battery, ${kwh} kWh (51.2 V ${ah} Ah) · 80 A charge, 100 A discharge · 6000 cycles · 100% DoD (90% recommended) · up to 5 units (${max} kWh) · charge 0…50 °C, discharge −20…55 °C · ${ip}, indoor · IEC 62619, IEC 61000, UN 38.3` },
    specs:{ chem:"LFP", volt:51.2, ah, kwh, dod:90, maxA:100, cycles:6000, ip, kg, tmin:-20, tmax:55, comm:["CAN","RS485"], cooling:"natural", parallel:5 } })));
// ===== Livoltek full range (official Livoltek datasheets from support.livoltek.com, and the 2026-01 Residential / EV Charger catalogues
// Livoltek sent us directly). 230 V single-phase and 400 V three-phase models only (US 120/240 V and Brazil 127/220 V versions left out).
const LVD = f => "https://info-support.livoltek.com/2-Product-Material/1-Product%20Datasheet/" + encodeURI(f).replace(/\+/g,"%2B").replace(/,/g,"%2C");
CONFIG.library.push(
  // GT1 D2: single-phase grid-tied 2.5–6 kW
  ...[["GT1-2K5D2",2.5,3750],["GT1-3KD2",3,4500],["GT1-3K3D2",3.3,4950],["GT1-3K6D2",3.68,5400],["GT1-4KD2",4,6000],["GT1-5KD2",5,7500],["GT1-5KD2C",5,7500],["GT1-6KD2",6,9000]].map(([m,kw,pv]) => ({
    cat:"inverter", brand:"Livoltek", model:m, ds:LVD("1-Inverter + BESS/DS_GT1-2.5-6KD2.pdf"),
    note:{ ar:`ربط شبكة (on-grid) أحادي الطور 230 فولت · بدون بطارية · ألواح حتى ${pv} واط على مدخلين MPPT (16 أمبير لكل مدخل) حتى 600 فولت · كفاءة 97.7% · −30…60°م ويخفّض فوق 45°م · حماية من القوس الكهربائي AFCI اختيارية · IP65 · IEC 62109 وIEC 61727 وIEC 62116`,
           en:`Grid-tied, 230 V single-phase · no battery · PV up to ${pv} W on 2 MPPT inputs (16 A each), up to 600 V · 97.7% efficiency · −30…60 °C, derating above 45 °C · optional AFCI arc-fault protection · IP65 · IEC 62109, IEC 61727, IEC 62116` },
    specs:{ itype:"ongrid", phase:"1", kw, mppt:2, pvVmax:600, eff:97.7, comm:["RS485","WiFi"], ip:"IP65", kg:12 } })),
  // GT1 T2: single-phase grid-tied 7–10 kW
  ...[["GT1-7KT2",7],["GT1-7K5T2",7.5],["GT1-8KT2",8],["GT1-9KT2",9],["GT1-10KT2",10]].map(([m,kw]) => ({
    cat:"inverter", brand:"Livoltek", model:m, ds:LVD("1-Inverter + BESS/DS_GT1-7-10KT2.pdf"),
    note:{ ar:`ربط شبكة (on-grid) أحادي الطور 230 فولت · بدون بطارية · ألواح حتى ${kw*1.5*1000} واط على 3 مداخل MPPT (16 أمبير لكل مدخل) حتى 600 فولت · كفاءة 98% · −30…60°م ويخفّض فوق 45°م · حماية من الصواعق Type II وAFCI اختيارية · IP65 · IEC 62109`,
           en:`Grid-tied, 230 V single-phase · no battery · PV up to ${kw*1.5*1000} W on 3 MPPT inputs (16 A each), up to 600 V · 98% efficiency · −30…60 °C, derating above 45 °C · Type II surge protection, optional AFCI · IP65 · IEC 62109` },
    specs:{ itype:"ongrid", phase:"1", kw, mppt:3, pvVmax:600, eff:98, comm:["RS485","WiFi"], ip:"IP65", kg:19.5 } })),
  // GT3 D1: three-phase grid-tied 4–25 kW (400 V)
  ...[[4,98.5],[5,98.5],[6,98.5],[8,98.6],[10,98.6],[12,98.6],[15,98.5],[17,98.5],[20,98.6],[22,98.6],[25,98.6]].map(([kw,eff]) => ({
    cat:"inverter", brand:"Livoltek", model:`GT3-${kw}KD1`, ds:LVD("1-Inverter + BESS/DS_GT3-4-25KD1,10K_12KDL1.pdf"),
    note:{ ar:`ربط شبكة (on-grid) ثلاثي الأطوار 400 فولت · بدون بطارية · ألواح حتى ${kw*1.5*1000} واط على مدخلين MPPT حتى 1100 فولت · كفاءة ${eff}% · −30…60°م ويخفّض فوق 45°م · ${kw<=10?"تبريد طبيعي بدون مروحة":"تبريد بمروحة"} · IP65 · IEC 62109 وIEC 61727 وIEC 62116`,
           en:`Grid-tied, 400 V three-phase · no battery · PV up to ${kw*1.5*1000} W on 2 MPPT inputs, up to 1100 V · ${eff}% efficiency · −30…60 °C, derating above 45 °C · ${kw<=10?"fanless natural cooling":"fan cooled"} · IP65 · IEC 62109, IEC 61727, IEC 62116` },
    specs:{ itype:"ongrid", phase:"3", kw, mppt:2, pvVmax:1100, eff, comm:["RS485","WiFi","Bluetooth"], ip:"IP65", kg:kw<=10?22:24.5 } })),
  // GT3 30–60 kW (380/400 V)
  ...[["GT3-30KD1",30,2,44],["GT3-30KT1",30,3,44],["GT3-33KT1",33,3,44],["GT3-37K5T1",37.5,3,47],["GT3-36KQ1",36,4,44],["GT3-37K5Q1",37.5,4,47],["GT3-40KQ1",40,4,47],["GT3-50KQ1",50,4,47],["GT3-60KQ1",60,4,47]].map(([m,kw,mppt,kg]) => ({
    cat:"inverter", brand:"Livoltek", model:m, ds:LVD("1-Inverter + BESS/GT3-30~60K(380V)+10~30KL1(220V)+30~60KM1(480V).pdf"),
    note:{ ar:`ربط شبكة تجاري ثلاثي الأطوار 380/400 فولت · ${mppt} مداخل MPPT حتى 1100 فولت · كفاءة 98.5% · −30…60°م ويخفّض فوق 45°م · IP65`,
           en:`Commercial grid-tied, 380/400 V three-phase · ${mppt} MPPT inputs, up to 1100 V · 98.5% efficiency · −30…60 °C, derating above 45 °C · IP65` },
    specs:{ itype:"ongrid", phase:"3", kw, mppt, pvVmax:1100, eff:98.5, ip:"IP65", kg } })),
  // GT3 75–125 kW (380/400 V)
  ...[75,100,110,125].map(kw => ({
    cat:"inverter", brand:"Livoltek", model:`GT3-${kw}K`, ds:LVD("1-Inverter + BESS/DS_GT3-75~125K(380V)_GT3-36~75KL(220V)_GT3-100~150KM(480V).pdf"),
    note:{ ar:`ربط شبكة تجاري وصناعي ثلاثي الأطوار 380/400 فولت · من 4 إلى 10 مداخل MPPT حسب النسخة حتى 1100 فولت · كفاءة 98.5% · IP66 · 87 كغم`,
           en:`Commercial & industrial grid-tied, 380/400 V three-phase · 4 to 10 MPPT inputs depending on version, up to 1100 V · 98.5% efficiency · IP66 · 87 kg` },
    specs:{ itype:"ongrid", phase:"3", kw, pvVmax:1100, eff:98.5, ip:"IP66", kg:87 } })),
  // iPower HES1 S2: single-phase 48 V hybrid all-in-one (inverter + stackable BLF-SR batteries)
  ...[["HES1-3KS2",3,6000],["HES1-3K6S2",3.68,7200],["HES1-4K6S2",4.6,9200],["HES1-5KS2",5,10000],["HES1-5KS2C",5,10000],["HES1-5K5S2",5.5,11000],["HES1-6KS2",6,12000]].map(([m,kw,pv]) => ({
    cat:"inverter", brand:"Livoltek", model:m, alias:"iPower "+m, ds:LVD("1-Inverter + BESS/DS_iPower HES1-3-6KS2, 1.5K_3KL2.pdf"),
    note:{ ar:`منظومة متكاملة (All-in-One) هجين أحادي الطور لبطاريات 48 فولت تُركّب فوقها وحدات BLF-SR (من 5 إلى 35 كيلوواط ساعة) · شحن/تفريغ 125 أمبير · ألواح حتى ${pv} واط على مدخلين MPPT حتى 500 فولت · ضعف القدرة لمدة 10 ثوانٍ · تحويل أقل من 10 ملي ثانية · دخل مولدة · IP66 · هادئ 35 ديسيبل · ضمان 5 أو 10 سنوات حسب البلد`,
           en:`All-in-one single-phase hybrid for 48 V batteries, stacked with BLF-SR modules (5 to 35 kWh) · 125 A charge/discharge · PV up to ${pv} W on 2 MPPT inputs, up to 500 V · 2× power for 10 s · under 10 ms switch-over · generator input · IP66 · quiet 35 dB · 5 or 10-year warranty depending on country` },
    specs:{ itype:"hybrid", phase:"1", kw, mppt:2, pvVmax:500, battV:48, batA:125, eff:97.6, comm:["CAN","RS485","WiFi"], ip:"IP66", kg:28 } })),
  // HP3 D2 / T2 / S1: three-phase high-voltage hybrids (400 V)
  ...[["HP3-5KD2",5,2,98.2,26],["HP3-6KD2",6,2,98.2,26],["HP3-8KD2",8,2,98.2,26],["HP3-10KD2",10,2,98.2,26],["HP3-12KD2",12,2,98.2,26],
      ["HP3-15KT2",15,3,98.2,39],["HP3-20KT2",20,3,98.2,39],["HP3-25KT2",25,3,98.4,39],["HP3-30KT2",30,3,98.4,39],
      ["HP3-37K5S1",37.5,5,98.4,80],["HP3-40KS1",40,5,98.4,80],["HP3-50KS1",50,5,98.4,80],["HP3-60KS1",60,5,98.4,80]].map(([m,kw,mppt,eff,kg]) => { const s1=kg==80;
    return { cat:"inverter", brand:"Livoltek", model:m, ds:LVD(s1?"1-Inverter + BESS/DS_HP3-40~60KS1.pdf":kw>=15?"1-Inverter + BESS/DS_HP3-15-30KT2, 15-36KM2.pdf":"1-Inverter + BESS/DS_HP3-5-12KD2, 5-15KL2.pdf"),
    note:{ ar:`هجين ثلاثي الأطوار 400 فولت لبطاريات جهد عالٍ (${s1?"120–900":"100–700"} فولت) · شحن/تفريغ ${s1?"2×80":"50"} أمبير · ألواح حتى ${kw*2} كيلوواط على ${mppt} مداخل MPPT حتى ${s1?1100:1000} فولت · ${s1?"1.5":"ضعف"} القدرة لمدة 10 ثوانٍ · تحويل أقل من 10 ملي ثانية · يتحمل أحمالاً غير متوازنة 100% · حتى 10 أجهزة على التوازي · ${s1?"IP66":"IP65"} · IEC 62109 وIEC 61727 وIEC 62116`,
           en:`Three-phase 400 V hybrid for high-voltage batteries (${s1?"120–900":"100–700"} V) · ${s1?"2×80":"50"} A charge/discharge · PV up to ${kw*2} kW on ${mppt} MPPT inputs, up to ${s1?1100:1000} V · ${s1?"1.5×":"2×"} power for 10 s · under 10 ms switch-over · 100% unbalanced output · up to 10 in parallel · ${s1?"IP66":"IP65"} · IEC 62109, IEC 61727, IEC 62116` },
    specs:{ itype:"hybrid", phase:"3", kw, mppt, pvVmax:s1?1100:1000, batA:s1?160:50, eff, comm:["CAN","RS485","WiFi"], ip:s1?"IP66":"IP65", kg } }; }),
  // GF1 S2: single-phase 48 V off-grid 3.6–12 kW
  ...[["GF1-3K6S2",3.68,125,2,15,"GF1-3K6,6KS2.pdf"],["GF1-6KS2",6,125,2,15,"GF1-3K6,6KS2.pdf"],["GF1-8KS2M",8,190,2,34,"GF1-8,12KS2.pdf"],["GF1-11KS2",11,220,3,34,"GF1-8,12KS2.pdf"],["GF1-12KS2",12,250,3,34,"GF1-8,12KS2.pdf"]].map(([m,kw,a,mppt,kg,f]) => ({
    cat:"inverter", brand:"Livoltek", model:m, ds:LVD("1-Inverter + BESS/"+f),
    note:{ ar:`منفصل عن الشبكة (off-grid) أحادي الطور لبطاريات ليثيوم 48 فولت (40–60 فولت) · شحن/تفريغ ${a} أمبير · ألواح حتى ${kw*2} كيلوواط على ${mppt} مداخل MPPT حتى 500 فولت · ضعف القدرة لمدة 10 ثوانٍ · تحويل أقل من 10 ملي ثانية · دخل مولدة · كفاءة 97.6% · −25…60°م ويخفّض فوق 45°م · IP66`,
           en:`Off-grid, single-phase, for 48 V lithium batteries (40–60 V) · ${a} A charge/discharge · PV up to ${kw*2} kW on ${mppt} MPPT inputs, up to 500 V · 2× power for 10 s · under 10 ms switch-over · generator input · 97.6% efficiency · −25…60 °C, derating above 45 °C · IP66` },
    specs:{ itype:"offgrid", phase:"1", kw, mppt, pvVmax:500, battV:48, batA:a, eff:97.6, comm:["CAN","RS485"], ip:"IP66", kg } })),
  // iPower AES1 EG1: AC-coupled all-in-one (inverter + 5.12 kWh battery), adds storage to an existing grid-tied system
  ...[["AES1-3KEG1",3,65],["AES1-3K6EG1",3.68,80],["AES1-4K6EG1",4.6,100],["AES1-5KEG1",5,100]].map(([m,kw,a]) => ({
    cat:"inverter", brand:"Livoltek", model:m, alias:"iPower "+m, ds:LVD("1-Inverter + BESS/DS_iPower AES1-3-5K-EG1(AC Coupled).pdf"),
    note:{ ar:`منظومة AC-Coupled متكاملة مع بطارية 5.12 كيلوواط ساعة · تضيف بطارية لمنظومة ربط شبكة موجودة بدون تغيير الانفرتر القديم · ${kw} كيلوواط 230 فولت · شحن/تفريغ ${a} أمبير · تحويل أقل من 10 ملي ثانية · كفاءة 94% · IP65 ومقاومة تآكل C5 · 74.5 كغم`,
           en:`AC-coupled all-in-one with a 5.12 kWh battery · adds storage to an existing grid-tied system without replacing its inverter · ${kw} kW, 230 V · ${a} A charge/discharge · under 10 ms switch-over · 94% efficiency · IP65, C5 corrosion class · 74.5 kg` },
    specs:{ phase:"1", kw, battV:48, batA:a, eff:94, comm:["CAN","RS485"], ip:"IP65", kg:74.5 } })),
  // BLF-SR stacks (5.12 kWh modules), AES-5KWH-G1
  ...[[2,10.24,109],[3,15.36,159.5],[4,20.48,227.4],[5,25.6,277.9],[6,30.72,328.4],[7,35.84,378.9]].map(([n,kwh,kg]) => ({
    cat:"battery", brand:"Livoltek", model:`BLF-SR${n*5}`, ds:LVD("2-Battery/DS_BLF-SR05-35.pdf"),
    note:{ ar:`ليثيوم LFP · ${n} وحدات BLF-SR51100 مكدّسة (${kwh} كيلوواط ساعة، 51.2 فولت ${n*100} أمبير-ساعة) · شحن وتفريغ حتى 150 أمبير · 6000 دورة عند عمق تفريغ 90% وتيار 0.5C ونهاية عمر 70% · شحن 0…60°م وتفريغ −10…60°م · IP65 داخل وخارج`,
           en:`LFP · ${n} stacked BLF-SR51100 modules (${kwh} kWh, 51.2 V ${n*100} Ah) · up to 150 A charge and discharge · 6000 cycles at 90% DoD, 0.5C, 70% end of life · charge 0…60 °C, discharge −10…60 °C · IP65 indoor/outdoor` },
    specs:{ chem:"LFP", volt:51.2, ah:n*100, kwh, dod:90, maxA:150, cycles:6000, testDoD:90, testC:0.5, testEOL:70, ip:"IP65", kg, tmin:-10, tmax:60, comm:["CAN","RS485"], cooling:"natural" } })),
  { cat:"battery", brand:"Livoltek", model:"AES-5KWH-G1", ds:LVD("2-Battery/DS_AES-5KWH-G1(Low Voltage Battery).pdf"),
    note:{ ar:"ليثيوم LFP · 51.2 فولت 100 أمبير-ساعة (5.12 كيلوواط ساعة) · شحن 85 وتفريغ 100 أمبير · 6000 دورة عند عمق تفريغ 90% وتيار 0.5C ونهاية عمر 70% · حتى 6 وحدات (30 كيلوواط ساعة) · IP65 داخل وخارج · IEC 62619 وCE وUN 38.3", en:"LFP · 51.2 V 100 Ah (5.12 kWh) · 85 A charge, 100 A discharge · 6000 cycles at 90% DoD, 0.5C, 70% end of life · up to 6 units (30 kWh) · IP65 indoor/outdoor · IEC 62619, CE, UN 38.3" },
    specs:{ chem:"LFP", volt:51.2, ah:100, kwh:5.12, dod:90, maxA:100, cycles:6000, testDoD:90, testC:0.5, testEOL:70, ip:"IP65", kg:56, tmin:-10, tmax:55, comm:["CAN","RS485"], cooling:"natural", parallel:6, certs:["IEC 62619","CE","UN38.3"] } },
  // BHF-S (50 Ah) and BHF-G / BHF-E (100 Ah): high-voltage stacks of 5.12 kWh modules
  ...[1,2,3,4,5,6].map((n,i) => ({ cat:"battery", brand:"Livoltek", model:`BHF-S${n*5}`, ds:LVD("2-Battery/DS_BHF-S5-30.pdf"),
    note:{ ar:`ليثيوم LFP جهد عالٍ ${+(102.4*n).toFixed(1)} فولت · ${n} وحدة 5.12 كيلوواط ساعة (${[4.6,9.2,13.8,18.4,23,27.6][i]} مفيدة) · شحن/تفريغ 25 أمبير وحتى 48 · 6000 دورة عند عمق تفريغ 90% وتيار 0.5C ونهاية عمر 70% · IP65 · CE وUN 38.3 وIEC 62619`,
           en:`High-voltage LFP, ${+(102.4*n).toFixed(1)} V · ${n} × 5.12 kWh modules (${[4.6,9.2,13.8,18.4,23,27.6][i]} usable) · 25 A charge/discharge, up to 48 A · 6000 cycles at 90% DoD, 0.5C, 70% end of life · IP65 · CE, UN 38.3, IEC 62619` },
    specs:{ chem:"LFP", volt:+(102.4*n).toFixed(1), ah:50, kwh:[5.1,10.2,15.4,20.5,25.6,30.7][i], usable:[4.6,9.2,13.8,18.4,23,27.6][i], dod:90, contChg:25, contDis:25, maxA:48, cycles:6000, testDoD:90, testC:0.5, testEOL:70, ip:"IP65", kg:[85,147,209,271,356,418][i], tmin:-20, tmax:55, comm:["CAN"], cooling:"natural", certs:["CE","UN38.3","IEC 62619"] } })),
  ...[3,4,5,6,7,8,9,10,11,12].map((n,i) => ({ cat:"battery", brand:"Livoltek", model:`BHF-G${n*5}`, ds:LVD("2-Battery/DS_BHF-G15-60.pdf"),
    note:{ ar:`ليثيوم LFP جهد عالٍ ${+(51.2*n).toFixed(1)} فولت · ${n} وحدات 5.12 كيلوواط ساعة · شحن 80 وتفريغ 100 أمبير (50 مستمر) · 6000 دورة عند عمق تفريغ 90% وتيار 0.5C ونهاية عمر 70% · IP20 للداخل`,
           en:`High-voltage LFP, ${+(51.2*n).toFixed(1)} V · ${n} × 5.12 kWh modules · 80 A charge, 100 A discharge (50 A continuous) · 6000 cycles at 90% DoD, 0.5C, 70% end of life · IP20, indoor` },
    specs:{ chem:"LFP", volt:+(51.2*n).toFixed(1), ah:100, kwh:+(5.12*n).toFixed(1), usable:+(4.608*n).toFixed(1), dod:90, contChg:50, contDis:50, maxA:100, cycles:6000, testDoD:90, testC:0.5, testEOL:70, ip:"IP20", kg:[154,197.5,241,284.5,328,371.5,415,458.5,502,545.5][i], tmin:-20, tmax:55, comm:["CAN","RS485"], cooling:"natural" } })),
  ...[2,3,4,5,6,7,8,9,10,11,12].map(n => ({ cat:"battery", brand:"Livoltek", model:`BHF-E${n*5}`, ds:LVD("2-Battery/DS_BHF-E10-60.pdf"),
    note:{ ar:`ليثيوم LFP جهد عالٍ ${+(51.2*n).toFixed(1)} فولت · ${n} وحدات BHF-E51100 (5.12 كيلوواط ساعة) · شحن 80 وتفريغ 100 أمبير (50 مستمر) · 6000 دورة · تسخين ذاتي للخلايا · IP65 داخل وخارج`,
           en:`High-voltage LFP, ${+(51.2*n).toFixed(1)} V · ${n} × BHF-E51100 modules (5.12 kWh) · 80 A charge, 100 A discharge (50 A continuous) · 6000 cycles · built-in cell heating · IP65 indoor/outdoor` },
    specs:{ chem:"LFP", volt:+(51.2*n).toFixed(1), ah:100, kwh:+(5.12*n).toFixed(1), dod:90, contChg:50, contDis:50, maxA:100, cycles:6000, ip:"IP65", kg:+(48.6*n+21.8+6.45).toFixed(1), tmin:-20, tmax:55, comm:["CAN"], cooling:"natural" } })),
  // Commercial: BHF-C racks, BHF-X cabinets, LuminBlock BES-H all-in-one, BES-P 125 kW / 261 kWh
  ...[[80,256,80.4,72.3,657],[100,320,100.5,90.4,807],[120,384,120.6,108.5,977],[140,448,140.7,126.6,1127],[160,512,160.8,144.7,1277],[180,576,180.9,162.8,1427],[200,640,201,180.9,1577],[220,704,221.1,199,1747],[240,768,241.2,217,1897]].map(([n,volt,kwh,usable,kg]) => ({
    cat:"battery", brand:"Livoltek", model:`BHF-C${n}`, ds:LVD("2-Battery/DS_BHF-C80~240.pdf"),
    note:{ ar:`نظام تخزين تجاري (LuminStack) ليثيوم LFP بخلايا 314 أمبير-ساعة · ${volt} فولت · ${kwh} كيلوواط ساعة (${usable} مفيدة) · شحن/تفريغ 157 أمبير وحتى 179 · 8000 دورة عند تيار 0.5C ونهاية عمر 70% · تبريد هوائي ذكي · IP20 للداخل`,
           en:`Commercial LFP storage (LuminStack) with 314 Ah cells · ${volt} V · ${kwh} kWh (${usable} usable) · 157 A charge/discharge, up to 179 A · 8000 cycles at 0.5C, 70% end of life · smart air cooling · IP20, indoor` },
    specs:{ chem:"LFP", cellModel:"314Ah", volt, ah:314, kwh, usable, dod:90, contChg:157, contDis:157, maxA:179.4, cycles:8000, testDoD:90, testC:0.5, testEOL:70, ip:"IP20", kg, tmin:-20, tmax:55, cooling:"air" } })),
  ...[[80,256,945],[100,320,1085],[120,384,1218]].map(([kwh,volt,kg]) => ({
    cat:"battery", brand:"Livoltek", model:`BHF-X${kwh}D`, ds:LVD("2-Battery/DS_BHF-X120D.pdf"),
    note:{ ar:`خزانة تخزين تجارية خارجية (LuminBlock) ليثيوم LFP بخلايا 314 أمبير-ساعة · ${volt} فولت ${kwh} كيلوواط ساعة · شحن/تفريغ 157 أمبير وحتى 179 · تبريد هوائي ذكي · IP55 · ضمان 10 سنوات حتى 70% من السعة`,
           en:`Outdoor commercial storage cabinet (LuminBlock), LFP with 314 Ah cells · ${volt} V, ${kwh} kWh · 157 A charge/discharge, up to 179 A · smart air cooling · IP55 · 10-year warranty to 70% capacity` },
    specs:{ chem:"LFP", cellModel:"314Ah", volt, ah:314, kwh, dod:90, contChg:157, contDis:157, maxA:179.4, ip:"IP55", kg, tmin:-20, tmax:55, cooling:"air" } })),
  ...[["BES-H37.5X80",37.5,256,80,1025],["BES-H40X80",40,256,80,1025],["BES-H50X100",50,320,100,1165],["BES-H60X120",60,384,120,1303]].map(([m,kw,volt,kwh,kg]) => ({
    cat:"battery", brand:"Livoltek", model:m, ds:LVD("1-Inverter + BESS/DS_BES-H60X120.pdf"),
    note:{ ar:`نظام تخزين تجاري متكامل (LuminBlock H) يضم انفرتر هجين HP3 بقدرة ${kw} كيلوواط وبطارية ${kwh} كيلوواط ساعة (${volt} فولت، خلايا 314 أمبير-ساعة) · ألواح حتى ${kw*2} كيلوواط · 400 فولت ثلاثي الأطوار · تبريد هوائي ذكي · الخزانة IP55 والانفرتر IP66 · ضمان 10 سنوات حتى 70% من السعة`,
           en:`Commercial all-in-one storage (LuminBlock H): ${kw} kW HP3 hybrid inverter plus a ${kwh} kWh battery (${volt} V, 314 Ah cells) · PV up to ${kw*2} kW · 400 V three-phase · smart air cooling · cabinet IP55, inverter IP66 · 10-year warranty to 70% capacity` },
    specs:{ chem:"LFP", cellModel:"314Ah", volt, ah:314, kwh, dod:90, ip:"IP55", kg, tmin:-20, tmax:55, cooling:"air" } })),
  { cat:"battery", brand:"Livoltek", model:"BES-P125X261", ds:LVD("1-Inverter + BESS/DS_BES-P125X261.pdf"),
    note:{ ar:"نظام تخزين تجاري وصناعي (LuminBlock) 125 كيلوواط / 261 كيلوواط ساعة · خلايا LFP بسعة 314 أمبير-ساعة · 832 فولت · شحن/تفريغ 157 أمبير · 8000 دورة عند تيار 0.5C ونهاية عمر 70% · تبريد سائل للبطارية · إطفاء حريق إيروسول ومائي · IP55 ومقاومة تآكل C5 · 2350 كغم · UN 38.3 وIEC 62619 وIEC 63056 وIEC 60730 وIEC 62933", en:"Commercial & industrial storage (LuminBlock), 125 kW / 261 kWh · 314 Ah LFP cells · 832 V · 157 A charge/discharge · 8000 cycles at 0.5C, 70% end of life · liquid-cooled battery · aerosol and water fire suppression · IP55, C5 corrosion class · 2350 kg · UN 38.3, IEC 62619, IEC 63056, IEC 60730, IEC 62933" },
    specs:{ chem:"LFP", cellModel:"314Ah", volt:832, ah:314, kwh:261.2, dod:90, contChg:157, contDis:157, cycles:8000, testC:0.5, testEOL:70, ip:"IP55", kg:2350, tmin:-30, tmax:55, cooling:"liquid", fire:"aerosol", certs:["UN38.3","IEC 62619","IEC 63056","IEC 60730"] } },
  // ===== EV chargers =====
  ...[["7.3",7.3,"1"],["11",11,"3"],["22",22,"3"]].map(([n,kw,ph]) => ({
    cat:"ev", brand:"Livoltek", model:`Robot Home AC ${n}kW`, ds:LVD("3-Charger/DS_Robot Home AC Charger_7.3,11,22 kW.pdf"),
    note:{ ar:`شاحن منزلي AC ${kw} كيلوواط ${ph=="1"?"أحادي الطور 230 فولت":"ثلاثي الأطوار 400 فولت"} · 6–${kw==11?16:32} أمبير · كيبل Type 2 بطول 5 أمتار · يشحن السيارة من فائض الألواح الشمسية مع منظومات Livoltek (أوضاع سريع، ديناميكي، اقتصادي) · حماية تسريب 30 ملي أمبير AC و6 ملي أمبير DC · تشغيل بالتوصيل المباشر أو التطبيق أو بطاقة RFID · IP66 · 3.5 كغم · IEC 61851`,
           en:`Home AC charger, ${kw} kW ${ph=="1"?"single-phase 230 V":"three-phase 400 V"} · 6–${kw==11?16:32} A · 5 m Type 2 cable · charges the car from surplus solar with Livoltek systems (Fast, Dynamic and ECO modes) · 30 mA AC + 6 mA DC leakage protection · plug-and-charge, app or RFID card · IP66 · 3.5 kg · IEC 61851` },
    specs:{ evType:"ac", evKw:kw, phase:ph, guns:1, plug:["Type2"], cableM:5, net:["WiFi","Bluetooth","Ethernet","4G","OCPP"], auth:["plug","app","rfid"], solar:"yes", ip:"IP66", kg:3.5, tmin:-30, tmax:50, certs:["IEC 61851"] } })),
  ...[["7.3",7.3,"1",3.7],["11",11,"3",3.8],["22",22,"3",5.1]].map(([n,kw,ph,kg]) => ({
    cat:"ev", brand:"Livoltek", model:`Atom Home AC ${n}kW`, ds:LVD("3-Charger/Atom-HomeAC-Charger_7+11+22kW_G1.pdf"),
    note:{ ar:`شاحن منزلي AC ${kw} كيلوواط ${ph=="1"?"أحادي الطور 230 فولت":"ثلاثي الأطوار 400 فولت"} · كيبل Type 2 بطول 5 أمتار · يشحن من فائض الألواح الشمسية مع منظومات Livoltek · حماية تسريب 6 ملي أمبير DC · زر إيقاف طوارئ · تشغيل بدون إنترنت أو بالتطبيق (RFID اختياري) · IP54 · IEC 61851`,
           en:`Home AC charger, ${kw} kW ${ph=="1"?"single-phase 230 V":"three-phase 400 V"} · 5 m Type 2 cable · charges from surplus solar with Livoltek systems · 6 mA DC leakage protection · emergency stop · works offline or with the app (RFID optional) · IP54 · IEC 61851` },
    specs:{ evType:"ac", evKw:kw, phase:ph, guns:1, plug:["Type2"], cableM:5, net:["Bluetooth","WiFi","Ethernet","4G"], auth:["plug","app"], solar:"yes", ip:"IP54", kg, tmin:-30, tmax:50, certs:["IEC 61851"] } })),
  ...[["BUSH 2C07",7.3,"1",["Type2"]],["BUSH 2S07",7.3,"1",["Type2S"]],["BUSH 2C22",22,"3",["Type2"]],["BUSH 2S22",22,"3",["Type2S"]]].map(([m,kw,ph,plug]) => ({
    cat:"ev", brand:"Livoltek", model:m, ds:LVD("3-Charger/DS_BUSH-Business-AC-Charger_2*7.3kW,2*22kW.pdf"),
    note:{ ar:`شاحن تجاري AC بمخرجين ${kw}+${kw} كيلوواط ${ph=="1"?"230 فولت":"400 فولت ثلاثي الأطوار"} · ${plug[0]=="Type2"?"كيبلان Type 2 بطول 5 أمتار":"مقبسان Type 2 (بدون كيبل)"} · شاشة لمس 7 إنش وعدّاد كهرباء MID مدمج · بطاقة RFID أو التطبيق أو بطاقة مصرفية (اختياري) · OCPP 1.6J · حماية تسريب 30 ملي أمبير AC و6 DC · تثبيت جداري أو على عمود · IP55 وIK10 · IEC 61851`,
           en:`Business AC charger with two outlets, ${kw}+${kw} kW ${ph=="1"?"230 V":"400 V three-phase"} · ${plug[0]=="Type2"?"two 5 m Type 2 cables":"two Type 2 sockets (no cable)"} · 7-inch touch screen and built-in MID energy meter · RFID card, app or bank card (optional) · OCPP 1.6J · 30 mA AC + 6 mA DC leakage protection · wall or pole mounting · IP55, IK10 · IEC 61851` },
    specs:{ evType:"ac", evKw:kw, phase:ph, guns:2, plug, ...(plug[0]=="Type2"?{cableM:5}:{}), net:["Bluetooth","Ethernet","WiFi","4G","OCPP"], auth:["rfid","app","card"], ip:"IP55", kg:23.5, tmin:-30, tmax:50, certs:["IEC 61851"] } })),
  ...[[15,50],[20,65],[30,100],[40,133],[60,200]].map(([kw,a]) => ({
    cat:"ev", brand:"Livoltek", model:`Motion Compact MC${kw}`, ds:LVD("3-Charger/DS_Motion Compact DC Wallbox_MC 30-60 kW.pdf"),
    note:{ ar:`شاحن DC سريع جداري ${kw} كيلوواط · مقبس CCS2${kw==60?" (مخرج أو مخرجان)":""} · 150–1000 فولت حتى ${a} أمبير · كفاءة 97% · شاشة لمس 10.1 إنش · تطبيق أو RFID أو بطاقة مصرفية · OCPP 1.6J و4G · 400 فولت ثلاثي الأطوار · IP55 وIK10 · −30…55°م · IEC 61851 وIEC 62196 وISO 15118`,
           en:`DC fast wallbox, ${kw} kW · CCS2 connector${kw==60?" (one or two outputs)":""} · 150–1000 V, up to ${a} A · 97% efficiency · 10.1-inch touch screen · app, RFID or bank card · OCPP 1.6J and 4G · 400 V three-phase input · IP55, IK10 · −30…55 °C · IEC 61851, IEC 62196, ISO 15118` },
    specs:{ evType:"dc", evKw:kw, phase:"3", guns:kw==60?2:1, plug:["CCS2"], cableM:5, eff:97, net:["4G","Ethernet","OCPP"], auth:["app","rfid","card"], ip:"IP55", kg:kw==60?110:80, tmin:-30, tmax:55, certs:["IEC 61851","IEC 62196","ISO 15118"] } })),
  ...[60,80,90,120,150,160,180,200,240].map(kw => ({
    cat:"ev", brand:"Livoltek", model:`MotionFast MF${kw}`, ds:LVD("3-Charger/DS_MF 60-240 kW.pdf"),
    note:{ ar:`محطة شحن DC سريع أرضية ${kw} كيلوواط · مخرجان CCS2 مع نظام لإدارة الكيبلات · 150–1000 فولت حتى 300 أمبير · وحدات قدرة ${kw%40==0&&kw!=120?"40":"30"} كيلوواط · كفاءة 96% · شاشة لمس 10.1 إنش · RFID أو التطبيق · OCPP 1.6J قابل للترقية إلى 2.0.1 · IP55 وIK10 · كشف دخان وحماية من الغمر · ضمان سنتين · IEC 61851 وIEC 62196 وISO 15118`,
           en:`Floor-standing DC fast charging station, ${kw} kW · two CCS2 outputs with cable management · 150–1000 V, up to 300 A · ${kw%40==0&&kw!=120?"40":"30"} kW power modules · 96% efficiency · 10.1-inch touch screen · RFID or app · OCPP 1.6J, upgradable to 2.0.1 · IP55, IK10 · smoke alarm and flood protection · 2-year warranty · IEC 61851, IEC 62196, ISO 15118` },
    specs:{ evType:"dc", evKw:kw, phase:"3", guns:2, plug:["CCS2"], cableM:5, eff:96, net:["4G","Ethernet","OCPP"], auth:["rfid","app"], ip:"IP55", kg:380, tmin:-30, tmax:55, certs:["IEC 61851","IEC 62196","ISO 15118"] } }))
);

// Dyness batteries and inverters (official Dyness Africa catalogue, file version 20250826). Plain PowerBrick left out on purpose:
// it is being replaced by PowerBrick Plus (IP65), whose own datasheet is still to come.
CONFIG.dynessDs = "https://www.dyness.com/Public/Uploads/uploadfile/files/20251022/DynessEnergyStorageSystemSolutionsENAF20250826Preview.pdf";
CONFIG.library.push(...[
  ["LR1.2", "بطارية 12 فولت بديلة لبطاريات الرصاص (للكرفانات والقوارب والاستخدام الخفيف) · 3000 دورة عند تفريغ 100% · IP65 · حتى 4 على التوالي والتوازي · UN 38.3 فقط",
            "12 V lead-acid replacement (RVs, boats, light use) · 3000 cycles at 100% DoD · IP65 · up to 4 in series/parallel · UN 38.3 only",
   { volt:12.8, ah:100, kwh:1.28, dod:100, contChg:100, contDis:100, maxA:100, cycles:3000, testDoD:100, testC:0.5, ip:"IP65", kg:10.5, tmin:-20, tmax:55 }],
  ["DL2.5", "بطارية 24 فولت للبيوت · حتى 16 على التوازي (2.56–40.96 كيلوواط ساعة) · واي فاي اختياري · UN 38.3 وCE-EMC وIEC 62619 وECE R10",
            "24 V home battery · up to 16 in parallel (2.56–40.96 kWh) · optional Wi-Fi · UN 38.3, CE-EMC, IEC 62619, ECE R10",
   { volt:25.6, ah:100, kwh:2.56, dod:90, contChg:50, contDis:50, maxA:130, peakA:380, cycles:6000, testDoD:90, testC:0.2, ip:"IP20", kg:23, tmin:-20, tmax:55, comm:["CAN","RS485"], parallel:16, inverters:"Steca, Sorotec, Must, Victron, Growatt" }],
  ["DL5.0C", "بطارية 48 فولت رفّية/أرضية/جدارية · حتى 50 على التوازي (5.12–256 كيلوواط ساعة) · شحن 75 أمبير وتفريغ 100 أمبير · UN 38.3 وCE-EMC وIEC 62619 وCEI 0-21",
             "48 V rack/floor/wall battery · up to 50 in parallel (5.12–256 kWh) · charge 75 A, discharge 100 A · UN 38.3, CE-EMC, IEC 62619, CEI 0-21",
   { volt:51.2, ah:100, kwh:5.12, dod:90, contChg:50, contDis:50, maxA:100, peakA:110, peakSec:15, cycles:6000, testDoD:90, testC:0.2, ip:"IP20", kg:49.9, tmin:-20, tmax:55, comm:["CAN","RS485","RS232"], parallel:50, inverters:"SMA, Schneider, Victron, Ingeteam, Solis, GoodWe, Growatt, Solplanet, Luxpower, Deye, APsystems" }],
  ["DL5.0C Pro", "بطارية 48 فولت جدارية/أرضية مع إطفاء حريق إيروسول مدمج وواي فاي مدمج · عمق تفريغ 95% · 120 أمبير لمدة 10 دقائق · حتى 50 على التوازي · UN 38.3 وCE-EMC وIEC 62619 وCE-RED وCEI 0-21",
                 "48 V wall/floor battery with built-in aerosol fire extinguisher and built-in Wi-Fi · 95% DoD · 120 A for 10 min · up to 50 in parallel · UN 38.3, CE-EMC, IEC 62619, CE-RED, CEI 0-21",
   { volt:51.2, ah:100, kwh:5.12, dod:95, contChg:50, contDis:50, maxA:100, peakA:120, peakSec:600, cycles:6000, testDoD:95, testC:0.2, ip:"IP20", kg:46, tmin:-20, tmax:55, comm:["CAN","RS485","WiFi"], fire:"aerosol", parallel:50, inverters:"SMA, Schneider, Victron, Ingeteam, Solis, GoodWe, Growatt, Solplanet, Luxpower, Deye, APsystems" }],
  ["Powerbox Pro", "بطارية 48 فولت جدارية 10.24 كيلوواط ساعة · IP65 تتحمل الخارج · قدرة 5.12 كيلوواط وذروة 10.24 · حتى 50 على التوازي · UN 38.3 وCE-EMC وIEC 62619 وIEC 62040 وUKCA وCEC",
                   "48 V wall battery, 10.24 kWh · IP65 outdoor-rated · 5.12 kW nominal, 10.24 kW peak · up to 50 in parallel · UN 38.3, CE-EMC, IEC 62619, IEC 62040, UKCA, CEC",
   { volt:51.2, ah:200, kwh:10.24, dod:90, contChg:100, contDis:100, maxA:100, peakA:200, cycles:6000, testDoD:90, testC:0.2, ip:"IP65", kg:99.3, tmin:-20, tmax:55, comm:["CAN","RS485"], parallel:50, inverters:"SMA, Schneider, Victron, Ingeteam, Solis, GoodWe, Growatt, Solplanet, Luxpower, Deye, APsystems" }],
  ["PowerBrick SC", "بطارية 48 فولت أرضية/جدارية بخلايا 314 أمبير-ساعة · 15.28 كيلوواط ساعة مفيدة · شحن وتفريغ حتى 200 أمبير وذروة 300 أمبير لدقيقتين · تسخين ذاتي اختياري يسمح بالشحن حتى −20°م · شاشة مدمجة وواي فاي وتطبيق وبوابة ويب · إطفاء حريق إيروسول · 8000 دورة / ضمان 10 سنوات · حتى 50 على التوازي · UN 38.3 وIEC 62619 · تعمل أيضاً مع سنغرو",
                    "48 V floor/wall battery with 314 Ah cells · 15.28 kWh usable · up to 200 A charge/discharge, 300 A peak for 2 min · optional self-heating allows charging down to −20 °C · built-in display, Wi-Fi app and web portal · aerosol fire extinguisher · 8000 cycles / 10-year warranty · up to 50 in parallel · UN 38.3, IEC 62619 · also works with Sungrow",
   { volt:51.2, ah:314, kwh:16.08, usable:15.28, dod:95, contChg:140, contDis:140, maxA:200, peakA:300, peakSec:120, cycles:8000, testDoD:95, testC:0.2, ip:"IP20", kg:116, tmin:-20, tmax:55, comm:["CAN","RS485","WiFi"], fire:"aerosol", parallel:50, inverters:"SMA, Victron, Ingeteam, Solis, GoodWe, Growatt, Solplanet, Luxpower, Deye, Sungrow" },
   "https://www.dyness.com/Public/Uploads/uploadfile/files/20260709/DynessPowerBrickSCDatasheeten20260520.pdf"],
  ["DL5.0F", "بطارية 48 فولت جدارية/رفّية/أرضية مدمجة (تصميم CTP) · 4.86 كيلوواط ساعة مفيدة · تفريغ 1C (100 أمبير) وذروة 110 أمبير لمدة 15 ثانية · 8000 دورة · تسخين ذاتي اختياري للشحن حتى −20°م · إطفاء إيروسول وواي فاي اختياريان · حتى 50 على التوازي · ضمان 10 سنوات · UN 38.3 وCE-EMC وCE-RED وIEC 62619 وIEC 63056",
             "48 V wall/rack/floor battery, compact CTP design · 4.86 kWh usable · 1C (100 A) discharge, 110 A peak for 15 s · 8000 cycles · optional self-heating for charging down to −20 °C · optional aerosol extinguisher and Wi-Fi · up to 50 in parallel · 10-year warranty · UN 38.3, CE-EMC, CE-RED, IEC 62619, IEC 63056",
   { volt:51.2, ah:100, kwh:5.12, usable:4.864, dod:95, contChg:50, contDis:50, maxA:100, peakA:110, peakSec:15, cycles:8000, testDoD:95, testC:0.2, ip:"IP20", kg:41, tmin:-20, tmax:55, comm:["CAN","RS485"], fire:"optional", parallel:50, inverters:"SMA, Victron, Ingeteam, Solis, GoodWe, Growatt, Solplanet, Luxpower, Deye, Sungrow" },
   "https://cdn.sanity.io/files/srx4zst0/production/8591394a4136f1fa0180f536a922dd09f5ad5cb9.pdf"],
  ["STACK100", "وحدة 5.12 كيلوواط ساعة لنظام عالي الجهد (High voltage): 3–15 وحدة على التوالي (15.36–76.8 كيلوواط ساعة، 134–864 فولت) وحتى 12 برج على التوازي · يحتاج انفرتر عالي الجهد · تبريد هواء قسري وإيروسول مدمج",
               "5.12 kWh module for a high-voltage stack: 3–15 in series (15.36–76.8 kWh, 134–864 V), up to 12 stacks in parallel · needs a high-voltage inverter · forced-air cooling, built-in aerosol",
   { volt:51.2, ah:100, kwh:5.12, dod:95, contChg:50, contDis:50, maxA:100, peakA:125, peakSec:120, cycles:6000, testDoD:95, testC:0.2, ip:"IP20", kg:47, tmin:-20, tmax:55, comm:["CAN","RS485","WiFi"], cooling:"air", fire:"aerosol", parallel:12, inverters:"Solis, Deye, Solinteg, Growatt, GoodWe, Megarevo, SAJ, Sinexcel, ATESS, Hoymiles" }],
  ["STACK280", "وحدة 14.34 كيلوواط ساعة (S51280) لنظام عالي الجهد: 3–15 وحدة على التوالي (43–215 كيلوواط ساعة، 134–864 فولت) وحتى 12 برج على التوازي · يحتاج انفرتر عالي الجهد · 8000 دورة / 10 سنوات · UN 38.3 وCE-EMC وIEC 62619",
               "14.34 kWh module (S51280) for a high-voltage stack: 3–15 in series (43–215 kWh, 134–864 V), up to 12 stacks in parallel · needs a high-voltage inverter · 8000 cycles / 10 years · UN 38.3, CE-EMC, IEC 62619",
   { volt:51.2, ah:280, kwh:14.34, dod:95, contChg:140, contDis:140, maxA:200, peakA:280, peakSec:120, cycles:8000, testDoD:95, testC:0.2, ip:"IP20", kg:110, tmin:-20, tmax:55, comm:["CAN","RS485","WiFi"], cooling:"air", fire:"aerosol", parallel:12, inverters:"Solis, Growatt, Sosen, Solinteg, ATESS, Megarevo, Deye" }],
  ["BF100-C80", "خزانة تجارية خارجية عالية الجهد 86 كيلوواط ساعة (278–346 فولت) مع مكيّف · IP55 · إطفاء إيروسول وكشف حريق ثلاثي · CE وLVD وUN 38.3",
                "Outdoor commercial HV cabinet, 86 kWh (278–346 V) with air conditioner · IP55 · aerosol + three-level fire detection · CE, LVD, UN 38.3",
   { volt:307.2, ah:280, kwh:86, dod:95, contChg:140, contDis:140, maxA:160, cycles:8000, testDoD:95, testC:0.2, ip:"IP55", kg:1100, tmin:-20, tmax:50, comm:["RS485"], cooling:"air", fire:"aerosol", inverters:"Solis, Sosen, Solinteg, Megarevo" }],
  ["BF100-C100", "خزانة تجارية خارجية عالية الجهد 100 كيلوواط ساعة (325–403 فولت) مع مكيّف · IP55 · إطفاء إيروسول وكشف حريق ثلاثي · CE وLVD وUN 38.3",
                 "Outdoor commercial HV cabinet, 100 kWh (325–403 V) with air conditioner · IP55 · aerosol + three-level fire detection · CE, LVD, UN 38.3",
   { volt:358.4, ah:280, kwh:100, dod:95, contChg:140, contDis:140, maxA:160, cycles:8000, testDoD:95, testC:0.2, ip:"IP55", kg:1200, tmin:-20, tmax:50, comm:["RS485"], cooling:"air", fire:"aerosol", inverters:"Solis, Sosen, Solinteg, Megarevo" }],
  ["BF200", "خزانة تجارية خارجية عالية الجهد 215 كيلوواط ساعة (696–864 فولت) مع مكيّف · IP55 · إطفاء إيروسول ومائي · UN 38.3",
            "Outdoor commercial HV cabinet, 215 kWh (696–864 V) with air conditioner · IP55 · aerosol + water fire suppression · UN 38.3",
   { volt:768, ah:280, kwh:215, dod:95, contChg:140, contDis:140, maxA:160, cycles:8000, testDoD:95, testC:0.2, ip:"IP55", kg:2500, tmin:-20, tmax:50, comm:["RS485","Bluetooth"], cooling:"air", fire:"aerosol", inverters:"Megarevo, Solis, Sosen, Solinteg" }],
  ["DH200F", "نظام تجاري متكامل 215 كيلوواط ساعة مع انفرتر 100 كيلوواط ثلاثي الطور (400 فولت) وشحن شمسي اختياري 3×50 كيلوواط · تحويل أقل من 20 ملي ثانية · حتى 12 وحدة على التوازي · IP55 · CE وLVD وUN 38.3",
             "All-in-one commercial system: 215 kWh with a 100 kW three-phase (400 V) inverter and optional 3×50 kW solar input · <20 ms switch-over · up to 12 units in parallel · IP55 · CE, LVD, UN 38.3",
   { volt:768, ah:280, kwh:215, dod:95, contChg:140, contDis:140, maxA:160, cycles:8000, testDoD:95, testC:0.2, ip:"IP55", kg:2800, tmin:-20, tmax:50, comm:["RS485"], cooling:"air", fire:"aerosol", parallel:12 }],
].map(([m,ar,en,sp,ds]) => ({ cat:"battery", brand:"Dyness", model:m, ds:ds||CONFIG.dynessDs, note:{ ar:"ليثيوم LFP · "+ar, en:"LFP · "+en },
  specs:{ chem:"LFP", cooling:"natural", ...sp } })));
// Dyness PowerBrick Plus: official Dyness datasheet (file version 20251210-EN, distributor copy sent by the site owner)
CONFIG.library.push({ cat:"battery", brand:"Dyness", model:"PowerBrick Plus", ds:"https://sunsolar.pk/wp-content/uploads/2026/07/PowerBrick-Plus-16kw-IP65-Datasheet-1.pdf",
  note:{ ar:"ليثيوم LFP · بطارية 48 فولت أرضية/جدارية بخلايا 314 أمبير-ساعة · IP65 تتحمل الخارج · 15.27 كيلوواط ساعة مفيدة · شحن وتفريغ حتى 200 أمبير (10.24 كيلوواط) وذروة 300 أمبير لدقيقتين · تسخين ذاتي اختياري يسمح بالشحن حتى −20°م · إطفاء حريق إيروسول مدمج · واي فاي وتطبيق · حتى 50 على التوازي · ضمان 10 سنوات · UN 38.3 وIEC 62619 · البديل الجديد لـ PowerBrick العادية",
        en:"LFP · 48 V floor/wall battery with 314 Ah cells · IP65 outdoor-rated · 15.27 kWh usable · up to 200 A (10.24 kW) charge/discharge, 300 A peak for 2 min · optional self-heating allows charging down to −20 °C · built-in aerosol fire extinguisher · Wi-Fi + app · up to 50 in parallel · 10-year warranty · UN 38.3, IEC 62619 · replaces the plain PowerBrick" },
  specs:{ chem:"LFP", volt:51.2, ah:314, kwh:16.07, usable:15.27, dod:95, contChg:140, contDis:140, maxA:200, peakA:300, peakSec:120, cycles:8000, testDoD:95, testC:0.2, ip:"IP65", kg:119, tmin:-20, tmax:55, comm:["CAN","RS485","WiFi"], cooling:"natural", fire:"aerosol", parallel:50, inverters:"Solis, GoodWe, Growatt, SMA, Victron, Deye, APsystems" } });
CONFIG.library.push(...[["DYNE 3.6L-1P-A",3.6],["DYNE 5.0L-1P-A",5],["DYNE 6.0L-1P-A",6],["DYNE 8.0L-1P-A",8]].map(([m,kw]) => ({
  cat:"inverter", brand:"Dyness", model:m, ds:CONFIG.dynessDs,
  note:{ ar:`هجين أحادي الطور ${kw} كيلوواط لبطاريات 48 فولت (40–60 فولت) · تيار شحن/تفريغ حتى ${kw===8?190:{3.6:80,5:112,6:135}[kw]} أمبير · ذروة 200% لمدة 10 ثوانٍ · تحويل أقل من 4 ملي ثانية · دخل مولدة · حرارة تشغيل −40…60°م · IP66`, en:`Single-phase ${kw} kW hybrid for 48 V batteries (40–60 V) · up to ${kw===8?190:{3.6:80,5:112,6:135}[kw]} A charge/discharge · 200% surge for 10 s · <4 ms switch-over · generator input · −40…60 °C · IP66` },
  specs:{ itype:"hybrid", phase:"1", kw, mppt:2, pvVmax:600, battV:48, eff:96.9, comm:["CAN","RS485"], ip:"IP66", kg:kw===8?26:24 } })));
CONFIG.library.push(...[["D8.0HS",8,3],["D12.0HS",12,4]].map(([m,kw,mppt]) => ({
  cat:"inverter", brand:"Dyness", model:m, ds:CONFIG.dynessDs,
  note:{ ar:`هجين أحادي الطور ${kw} كيلوواط لبطاريات عالية الجهد (80–490 فولت، 40 أمبير) — لا يعمل مع بطاريات 48 فولت · ${mppt} MPPT وتحميل ألواح 150% · ذروة ${kw===8?12:16} كيلوفولت أمبير لمدة 10 ثوانٍ · تحويل أقل من 10 ملي ثانية · AFCI · IP65`, en:`Single-phase ${kw} kW hybrid for high-voltage batteries (80–490 V, 40 A) — not for 48 V batteries · ${mppt} MPPT, 150% PV oversizing · ${kw===8?12:16} kVA peak for 10 s · <10 ms switch-over · AFCI · IP65` },
  specs:{ itype:"hybrid", phase:"1", kw, mppt, pvVmax:600, eff:97.5, comm:["CAN","RS485","WiFi","Bluetooth"], ip:"IP65", kg:30 } })));
// Solax TB-LD160 / TB-LD143: official Solax datasheet V1.1 (sent by the site owner as the products sold in Iraqi stores).
// The sheet gives no Ah figure, so Ah = nominal kWh ÷ 51.2 V.
CONFIG.library.push(...[["TB-LD160",16,15.2,312,155,220,7.9,11.2,"15.8",118.5],["TB-LD143",14.3,13.6,279,140,225,7.1,11.5,"14.3",115.5]].map(([m,kwh,use,ah,chg,dis,rated,maxp,peak,kg]) => ({
  cat:"battery", brand:"Solax", model:m, ds:"https://cdn.sanity.io/files/srx4zst0/production/2c6cc60c5517712e6aed74597955ad230c46efa3.pdf",
  note:{ ar:`ليثيوم LFP · بطارية 48 فولت أرضية ${kwh} كيلوواط ساعة (${use} مفيدة عند تفريغ 95%) · قدرة ${rated} كيلوواط وأقصى ${maxp} وذروة ${peak} كيلوواط لمدة 10 ثوانٍ · شحن حتى ${chg} أمبير وتفريغ حتى ${dis} أمبير · 8000 دورة عند تفريغ 95% وتيار 0.5C حتى 70% · شاشة لمس LCD · إطفاء حريق إيروسول · IP40 للداخل فقط · حتى 16 على التوازي · ضمان 5 سنوات · IEC 62619 وCE-LVD وCE-EMC وUN 38.3 · الأمبير-ساعة محسوبة (غير مذكورة في الورقة)`,
        en:`LFP · 48 V floor battery, ${kwh} kWh (${use} kWh usable at 95% DoD) · ${rated} kW rated, ${maxp} kW max, ${peak} kW peak for 10 s · charge up to ${chg} A, discharge up to ${dis} A · 8000 cycles at 95% DoD, 0.5C, to 70% · LCD touchscreen · aerosol fire suppression · IP40 indoor only · up to 16 in parallel · 5-year warranty · IEC 62619, CE-LVD, CE-EMC, UN 38.3 · Ah calculated (not on the sheet)` },
  specs:{ chem:"LFP", volt:51.2, ah, kwh, usable:use, dod:95, contChg:chg, contDis:chg, maxA:dis, cycles:8000, testDoD:95, testC:0.5, ip:"IP40", kg, tmin:-20, tmax:55, comm:["CAN","RS485"], cooling:"natural", fire:"aerosol", parallel:16 } })));
// Products sold by Riyada Energy (riyadaenergy.iq), an Iraqi store the site owner trusts as a source. Specs are from the store's
// product pages, which cite each manufacturer's datasheet; the datasheet link is the one the store publishes.
// EVE PLW-I-16.0 (sold in Iraq as RES-PLW-I-16.0): EVE datasheet sent by the site owner. Ah = 16.07 kWh ÷ 51.2 V.
CONFIG.library.push({ cat:"battery", brand:"EVE", model:"RES-PLW-I-16.0", ds:"https://nastechsolar.com/content/STORAGE/EVE/PLW-I-16.0.pdf",
  note:{ ar:"ليثيوم LFP · بطارية 48 فولت (1P16S) أرضية 16.07 كيلوواط ساعة (314 أمبير-ساعة) · شحن وتفريغ عادي 150 أمبير وأقصى 160 أمبير · 6000 دورة عند تفريغ 90% و25°م حتى 70% · IP20 للداخل فقط · 125 كغم · 910×500×241 ملم · عمر خدمة 10 سنوات · UN38.3 · متوافقة مع Deye وGrowatt وGoodWe وSolis وMegarevo وPylontech",
        en:"LFP · 48 V (1P16S) floor battery, 16.07 kWh (314 Ah) · 150 A standard and 160 A max charge/discharge · 6000 cycles at 90% DoD, 25°C, to 70% · IP20 indoor only · 125 kg · 910×500×241 mm · 10-year service life · UN38.3 · works with Deye, Growatt, GoodWe, Solis, Megarevo, Pylontech" },
  specs:{ chem:"LFP", volt:51.2, ah:314, kwh:16.07, dod:90, contChg:150, contDis:150, maxA:160, cycles:6000, testDoD:90, ip:"IP20", kg:125, comm:["CAN","RS485"], tmin:-20, tmax:60 } });
// BasenGreen BR-VT-LV 15/16/32 kWh floor-mounted 48 V LiFePO4 (official basenpower.com datasheet, sent by the site owner).
CONFIG.library.push(...[["BR-VT-LV 15KWH",300,15.36,122,"885×500×255"],["BR-VT-LV 16KWH",314,16.08,123,"885×500×255"],["BR-VT-LV 32KWH",628,32.15,245,"800×420×650"]].map(([m,ah,kwh,kg,dim]) => ({
  cat:"battery", brand:"BasenGreen", model:m, ds:"https://www.basenpower.com/wp-content/uploads/2025/09/BR-VT-Series-BasenGreen-Floor-Mounted-Battery_Datasheet.pdf",
  note:{ ar:`ليثيوم LFP · بطارية 48 فولت أرضية ${kwh} كيلوواط ساعة (${ah} أمبير-ساعة) · شحن/تفريغ حتى 200 أمبير · 8000 دورة عند تفريغ 80% وتيار 0.5C و25°م · حرارة الشحن 0–60°م والتفريغ −20…60°م · IP55 · ${kg} كغم · ${dim} ملم · حتى 16 على التوازي · CAN وRS485 وRS232 مع بلوتوث وواي فاي · ضمان 10 سنوات (أو عدد الدورات أيهما أسبق) · خيارات: تدفئة، مروحة تبريد، موازنة نشطة، شاشة لمس، إطفاء حريق · الورقة لا تذكر شهادات`,
        en:`LFP · 48 V floor battery, ${kwh} kWh (${ah} Ah) · up to 200 A charge/discharge · 8000 cycles at 80% DoD, 0.5C, 25°C · charge 0–60 °C, discharge −20…60 °C · IP55 · ${kg} kg · ${dim} mm · up to 16 in parallel · CAN, RS485, RS232 plus Bluetooth and Wi-Fi · 10-year warranty (or cycle life, whichever first) · options: heating, cooling fan, active balancer, touchscreen, fire protection · no certificates listed on the sheet` },
  specs:{ chem:"LFP", volt:51.2, ah, kwh, maxA:200, cycles:8000, testDoD:80, testC:0.5, ip:"IP55", kg, tmin:-20, tmax:60, comm:["CAN","RS485","RS232","Bluetooth","WiFi"], fire:"optional", parallel:16 } })));
// Felicity Solar — official datasheets (doc.felicitysolar.com)
CONFIG.library.push(
 ...[["FLA48314-PLUS","https://doc.felicitysolar.com/Datasheet/Battery-en/FLA48314-PLUS%20Datasheet%20-%20EN.pdf",314,16,160,300,8000,95,"IP65",121,7,"IEC 62619, UN38.3",0],
     ["FLB48314TG1","https://doc.felicitysolar.com/Datasheet/FLB48100WG1_FLB48100WG1-H_FLB48230WG1_FLB48230WG1-H_FLB48314TG1_FLB48314TG1-H_Datasheet_-_English.pdf",314,16,160,300,8000,95,"IP65",121,10,"IEC 62619, IEC 63056, UN38.3",0],
     ["FLB48314TG1-H","https://doc.felicitysolar.com/Datasheet/FLB48100WG1_FLB48100WG1-H_FLB48230WG1_FLB48230WG1-H_FLB48314TG1_FLB48314TG1-H_Datasheet_-_English.pdf",314,16,160,300,8000,95,"IP65",121,10,"IEC 62619, IEC 63056, UN38.3",-20],
     ["FLA48300TG2","https://doc.felicitysolar.com/Datasheet/Battery-en/FLA48300TG2%20FLA48350TG2%20Datasheet%20-%20EN.pdf",300,15,160,null,6000,95,"IP21",118.5,7,"IEC 62619 (CE-LVD), UN38.3",0],
     ["FLA48350TG2","https://doc.felicitysolar.com/Datasheet/Battery-en/FLA48300TG2%20FLA48350TG2%20Datasheet%20-%20EN.pdf",350,17.5,175,300,8000,95,"IP21",121.5,7,"",0]
 ].map(([m,ds,ah,kwh,maxA,peak,cyc,dod,ip,kg,war,certs,tmin])=>({cat:"battery",brand:"Felicity",model:m,ds,
   note:{ar:`${kwh} كيلوواط ساعة 51.2 فولت، ${cyc} دورة عند 90% DoD، ضمان ${war} سنوات${tmin<0?'، سخّان داخلي للشحن حتى −20°م':''}${certs?'، الشهادات: '+certs:''}`,en:`${kwh} kWh 51.2 V, ${cyc} cycles at 90% DoD, ${war}-year warranty${tmin<0?', built-in heater: charges down to −20 °C':''}${certs?', certs: '+certs:''}`},
   specs:{chem:"LFP",volt:51.2,ah,kwh,dod,contChg:maxA,contDis:maxA,maxA,...(peak?{peakA:peak,peakSec:15}:{}),cycles:cyc,testDoD:90,testC:0.5,ip,kg,tmin:-20,tmax:55,comm:["RS485","CAN"],fire:m.startsWith("FLA48314")||m.startsWith("FLB")||m.startsWith("FLA483")?"aerosol":"none",parallel:m.startsWith("FLA483")&&!m.includes("PLUS")?15:32}})),
 ...[["IVGM5KLP1G1",5,120,2,33.5],["IVGM6KLP1G1",6,135,2,33.5],["IVGM7K6LP1G1",7.6,190,2,33.5],["IVGM8KLP1G1",8,190,2,33.5]].map(([m,kw,bat,mppt,kg])=>({cat:"inverter",brand:"Felicity",model:m,
   ds:"https://doc.felicitysolar.com/Datasheet/Inverter-en/IVGM5KLP1G1%20IVGM6KLP1G1%20IVGM7K6LP1G1%20IVGM8KLP1G1%20Datasheet%20-%20EN.pdf",
   note:{ar:`هايبرد أحادي الطور ${kw} كيلوواط، تيار بطارية ${bat} أمبير، IP65، ضمان 10 سنوات، تحويل أقل من 10 ملي ثانية، حتى 6 على التوازي`,en:`${kw} kW single-phase hybrid, ${bat} A battery, IP65, 10-year warranty, <10 ms switch-over, up to 6 in parallel`},
   specs:{itype:"hybrid",kw,phase:"1",mppt,pvVmax:500,battV:48,eff:97.6,comm:["CAN","RS485","RS232","WiFi"],ip:"IP65",kg}})),
 ...[["IVEM6048-II",6,120,12.5,12],["IVEM8048-II",8,150,23.7,6],["IVEM12048-II",12,240,26.8,6]].map(([m,kw,bat,kg,par])=>({cat:"inverter",brand:"Felicity",model:m,
   ds:"https://doc.felicitysolar.com/Datasheet/Inverter-en/IVEM4024-II%20IVEM6048-II%20IVEM8048-II%20IVEM12048-II%20Datasheet%20-%20EN.pdf",
   note:{ar:`أوف كريد ${kw} كيلوواط 48 فولت، شحن حتى ${bat} أمبير، PV حتى 500 فولت، يعمل بدون بطارية، حتى ${par} على التوازي (مع بطارية)`,en:`${kw} kW 48 V off-grid, up to ${bat} A charging, PV up to 500 V, runs without a battery, up to ${par} in parallel (battery required)`},
   specs:{itype:"offgrid",kw,phase:"1",mppt:kw>6?2:1,pvVmax:500,battV:48,...(kw>6?{eff:94.5}:{}),comm:["RS485","WiFi"],kg}}))
);

// Sako — official 2026 Solar Catalogue 220V (Canton Fair autumn edition); no public datasheet link, src:"catalog"
CONFIG.library.push(
 ...[["E-SUN 4.2K",3.6,24,93.5,120,8.2,null,"RS485"],["E-SUN 6.2K",5.5,48,94,120,8.2,null,"RS485"],["E-SUN 12K",12,48,94,160,15,null,"RS485"],
     ["E-SUN II 5KVA",5,24,93.5,160,7.59,null,"RS485"],["E-SUN II 6.5KVA",6.5,48,94,120,7.92,null,"RS485"],
     ["SUNON-ULTRA 4.2KW",4.2,24,93,140,10.9,null,"RS232,WiFi"],["SUNON-ULTRA 6.2KW",6.2,48,93,120,11.6,null,"RS232,WiFi"],
     ["SUNON V 4.5KVA",4.2,24,93,120,11.9,null,"RS232,RS485,WiFi"],["SUNON V 6.5KVA",6.2,48,93,120,12.6,null,"RS232,RS485,WiFi"],
     ["SUNPOLO-KING 4.2KW",4.2,24,93,120,12,9,"RS232,RS485,WiFi"],["SUNPOLO-KING 6.2KW",6.2,48,93,120,12.3,9,"RS232,RS485,WiFi"],
     ["SUNPOLO-6KW",6,48,94,120,8,6,"RS485"],["SUNPOLO-12KW",12,48,94,160,15,6,"RS485"],["SUNPOLO-14KW",14,48,94,250,18,6,"RS485"]
 ].map(([m,kw,bv,eff,batA,kg,par,comm])=>({cat:"inverter",brand:"Sako",model:m,ds:"",src:"catalog",
   note:{ar:`أوف كريد ${kw} كيلوواط على ${bv} فولت، شحن حتى ${batA} أمبير، ألواح حتى ${m.startsWith("SUNPOLO-KING")?450:500} فولت${par?`، حتى ${par} على التوازي`:'، بدون توازي'}، تحويل 10 ملي ثانية (UPS)`,en:`${kw} kW ${bv} V off-grid, up to ${batA} A charging, PV up to ${m.startsWith("SUNPOLO-KING")?450:500} V${par?`, up to ${par} in parallel`:', no parallel'}, 10 ms transfer (UPS)`},
   specs:{itype:"offgrid",kw,phase:"1",mppt:1,pvVmax:m.startsWith("SUNPOLO-KING")?450:500,battV:bv,batA,eff,comm:comm.split(","),...(m.startsWith("SUNPOLO-KING")?{ip:"IP20"}:{}),kg}})),
 ...[["SUNIN-6KM2-L1P1-ATEU",6,125,2,21.5],["SUNIN-8KM2-L1P1-ATEU",8,190,2,21.5],["SUNIN-10KM3-L1P1-EU",10,220,3,21.5],["SUNIN-12KM3-L1P1-EU",12,250,3,21.5],["SUNIN-16KM3-L1P1-EU",16,275,3,40]
 ].map(([m,kw,batA,mppt,kg])=>({cat:"inverter",brand:"Sako",model:m,ds:"",src:"catalog",alias:`SUNIN ${kw}K`,
   note:{ar:`هايبرد أحادي الطور ${kw} كيلوواط، IP66، تيار بطارية ${batA} أمبير، ضعف القدرة لمدة 15 ثانية، يعمل حتى 60°م ويخفّض فوق 45°م، شهادات IEC 62109 وIEC 61727 وIEC 62116`,en:`${kw} kW single-phase hybrid, IP66, ${batA} A battery, 2× power for 15 s, runs to 60 °C (derates above 45 °C), IEC 62109 / 61727 / 62116`},
   specs:{itype:"hybrid",kw,phase:"1",mppt,pvVmax:500,battV:48,batA,eff:98,comm:["RS485"],ip:"IP66",kg}})),
 ...[["Li-Sun SK-51.2V100Ah",100,5.12,4.61,50,100,150,6000,49.3],["Li-Sun SK-51.2V200Ah",200,10.24,9.22,100,150,150,6000,84],["Li-Sun SK-51.2V320Ah",320,16.38,14.75,160,200,300,8000,115],
     ["Li-Sun SK-51.2V400Ah",400,20.48,18.43,200,300,300,6000,188.5],["Li-Sun SK-51.2V600Ah",600,30.72,27.65,300,300,450,8000,233],["Li-Sun SK-51.2V640Ah",640,32.77,29.49,300,300,450,8000,235.7],
     ["Li-Cube SK-51.2V100Ah",100,5.12,4.61,50,100,150,6000,46],["Li-Cube SK-51.2V200Ah",200,10.24,9.22,100,150,200,6000,83.4],["Li-Cube SK-51.2V314Ah",314,16.08,14.47,150,200,300,6000,111.5]
 ].map(([m,ah,kwh,usable,chg,dis,peak,cyc,kg])=>({cat:"battery",brand:"Sako",model:m,ds:"",src:"catalog",alias:m.split(" ")[1],
   note:{ar:`${kwh} كيلوواط ساعة 51.2 فولت (${m.startsWith("Li-Cube")?"رف/تكديس":"جداري أو أرضي"})، ${cyc} دورة عند 80% DoD و0.2C حتى 60% من السعة (ظرف اختبار سهل)، IP20، UN38.3`,en:`${kwh} kWh 51.2 V (${m.startsWith("Li-Cube")?"rack/stack":"wall or floor"}), ${cyc} cycles at 80% DoD, 0.2C to 60% EOL (lenient test), IP20, UN38.3`},
   specs:{chem:"LFP",volt:51.2,ah,kwh,usable,dod:90,contChg:chg,contDis:dis,maxA:dis,peakA:peak,peakSec:1,cycles:cyc,testDoD:80,testC:0.2,ip:"IP20",kg,tmin:-10,tmax:50,comm:["CAN","RS485"],fire:"none",parallel:15}}))
);

// SRNE SF-Pro series 5~30 kWh (official datasheet V00, includes SF15B-Pro). Cycle test DoD/C-rate not stated on the sheet
CONFIG.library.push(...[["SR-SF05B-Pro",100,5.12,70,100,120,6000,46],["SR-SF10B-Pro",205,10.49,140,200,240,6000,90],["SR-SF15B-Pro",280,14.33,200,200,250,6000,120],
  ["SR-SF16B-Pro",314,16.07,200,200,250,8000,122],["SR-SF20B-Pro",392,20.07,250,250,300,9000,148],["SR-SF30B-Pro",588,30.1,300,300,350,10000,208]]
 .map(([m,ah,kwh,chg,dis,peak,cyc,kg])=>({cat:"battery",brand:"SRNE",model:m,alias:m.replace("SR-","").replace("B-Pro"," Pro"),
  ds:"https://www.srnesolar.com/userfiles/files/2026/09/11/SRNE_SF-Pro%20series_5~30kWh_Solar%20Storage%20Battery_Datasheet_V00(%E5%8C%85%E6%8B%AC15B).pdf",
  note:{ar:`${kwh} كيلوواط ساعة 51.2 فولت، ${cyc} دورة (ظروف الاختبار غير مذكورة)، شحن/تفريغ حتى ${chg}/${dis} أمبير، IEC 62619، إطفاء إيروسول، IP30، ضمان 10 سنوات، تركيب جداري أو أرضي`,en:`${kwh} kWh 51.2 V, ${cyc} cycles (test conditions not stated), charge/discharge up to ${chg}/${dis} A, IEC 62619, aerosol fire suppression, IP30, 10-year warranty, wall or floor mounting`},
  specs:{chem:"LFP",volt:51.2,ah,kwh,contChg:chg,contDis:dis,maxA:Math.max(chg,dis),peakA:peak,peakSec:10,cycles:cyc,ip:"IP30",kg,tmin:-10,tmax:55,comm:["CAN","RS485","WiFi"],cooling:"natural",fire:"aerosol",parallel:32}})));

// SRNE — official catalogues sent by Teba United (SRNE distributor, Egypt), 2026-12:
// "Solar Storage Inverter EU for Residential" V6.2, "Solar Storage System full range" V5.6, "C&I Solar Storage Solution" V08.
// US-voltage models (120/240 V, 277/480 V) and accessories (ATS box, DC busbars) are left out. src:"catalog" = no per-model datasheet link.
(()=>{
 const N=(ar,en)=>({ar,en}),cat={ds:"",src:"catalog"};
 const inv=(m,o,ar,en)=>({cat:"inverter",brand:"SRNE",model:m,...cat,note:N(ar,en),specs:o});
 const bat=(m,o,ar,en,alias)=>({cat:"battery",brand:"SRNE",model:m,...(alias?{alias}:{}),...cat,note:N(ar,en),specs:{chem:"LFP",...o}});
 const L=[];
 // HESP single-phase 230 V hybrid, 48 V
 L.push(inv("HESP4836S100-H",{itype:"hybrid",phase:"1",kw:3.6,mppt:2,pvVmax:500,battV:48,batA:100,comm:["CAN","RS485"],ip:"IP65",kg:20},
  "هجين 3.6 كيلوواط 230 فولت أحادي الطور لبطاريات 48 فولت · شحن هجين 100 أمبير (60 من الشبكة/المولّدة) · ألواح 3600+3600 واط على مدخلين MPPT حتى 500 فولت · ربط شبكة أو بدون بطارية · −25…60°م · حتى 6 على التوازي · IP65 يصلح للخارج · 20 كغم",
  "Hybrid 3.6 kW, 230 V single-phase, 48 V battery · 100 A hybrid charging (60 A grid/generator) · PV 3600+3600 W on 2 MPPT, up to 500 V · on-grid or no-battery modes · −25…60 °C · up to 6 in parallel · IP65 outdoor · 20 kg"));
 L.push(inv("HESP4880SD190-H",{itype:"hybrid",phase:"1",kw:8,mppt:2,pvVmax:600,battV:48,batA:190,comm:["CAN","RS485"],ip:"IP65",kg:33},
  "هجين 8 كيلوواط 230 فولت أحادي الطور لبطاريات 48 فولت · شحن 190 أمبير من الألواح أو الشبكة/المولّدة · ألواح 8000+8000 واط على مدخلين MPPT حتى 600 فولت و32 أمبير لكل مدخل · −25…60°م · حتى 6 على التوازي · IP65 · 33 كغم",
  "Hybrid 8 kW, 230 V single-phase, 48 V battery · 190 A charging from PV or grid/generator · PV 8000+8000 W on 2 MPPT, up to 600 V, 32 A each · −25…60 °C · up to 6 in parallel · IP65 · 33 kg"));
 [["HESP4880S200-H",8.8,5500],["HESP48100S200-H",10,5500],["HESP48120S200-H",12,6600]].forEach(([m,kw,pv])=>L.push(inv(m,{itype:"hybrid",phase:"1",kw,mppt:2,pvVmax:500,battV:48,batA:200,comm:["CAN","RS485"],ip:"IP65",kg:37},
  `هجين ${kw} كيلوواط 230 فولت أحادي الطور لبطاريات 48 فولت · شحن هجين 200 أمبير (120 من الشبكة و60 من المولّدة) · ألواح ${pv}+${pv} واط على مدخلين MPPT حتى 500 فولت · مدخل شبكة ومولّدة مع تبديل ذكي · −25…60°م · حتى 6 على التوازي (72 كيلوواط) · IP65 · 37 كغم`,
  `Hybrid ${kw} kW, 230 V single-phase, 48 V battery · 200 A hybrid charging (120 A grid, 60 A generator) · PV ${pv}+${pv} W on 2 MPPT, up to 500 V · grid and generator inputs · −25…60 °C · up to 6 in parallel (72 kW) · IP65 · 37 kg`)));
 [["HESP4880S240-Pro",8.8,6000],["HESP48100S240-Pro",10,7500],["HESP48120S240-Pro",12,9000]].forEach(([m,kw,pv])=>L.push(inv(m,{itype:"hybrid",phase:"1",kw,mppt:2,pvVmax:550,battV:48,batA:240,comm:["CAN","RS485"],ip:"IP65",kg:37},
  `هجين ${kw} كيلوواط (نسخة Pro) 230 فولت أحادي الطور لبطاريات 48 فولت · شحن 240 أمبير من الشبكة (200 من المولّدة) · ألواح ${pv}+${pv} واط على مدخلين MPPT حتى 550 فولت و32 أمبير لكل مدخل · −25…60°م · حتى 6 على التوازي · IP65 · 37 كغم`,
  `Hybrid ${kw} kW (Pro), 230 V single-phase, 48 V battery · 240 A grid charging (200 A generator) · PV ${pv}+${pv} W on 2 MPPT, up to 550 V, 32 A each · −25…60 °C · up to 6 in parallel · IP65 · 37 kg`)));
 [["HESP48140S300-H",14,300,22400],["HESP48160S340-H",16,340,25600],["HESP48180S380-H",18,380,28800]].forEach(([m,kw,a,pv])=>L.push(inv(m,{itype:"hybrid",phase:"1",kw,mppt:3,pvVmax:600,battV:48,batA:a,comm:["CAN","RS485"],ip:"IP65",kg:64.7},
  `هجين ${kw} كيلوواط 230 فولت أحادي الطور لبطاريات 48 فولت · شحن ${a} أمبير · ثلاثة مداخل MPPT (ألواح حتى ${pv} واط، 600 فولت و42 أمبير لكل مدخل) · ضعف القدرة خارج الشبكة · منفذ مولّدة منفصل · −40…60°م · حتى 9 على التوازي · IP65 · 64.7 كغم`,
  `Hybrid ${kw} kW, 230 V single-phase, 48 V battery · ${a} A charging · 3 MPPT (PV up to ${pv} W, 600 V and 42 A each) · 2× off-grid peak · separate generator port · −40…60 °C · up to 9 in parallel · IP65 · 64.7 kg`)));
 // HESP three-phase 400 V, 48 V battery
 [["HESP4830SH3",3,1,80,"6000"],["HESP4840SH3",4,1,100,"8000"],["HESP4850SH3",5,2,120,"5000+5000"],["HESP4860SH3",6,2,150,"6000+6000"],["HESP4870SH3",7,2,180,"7000+7000"],["HESP4880SHD3",8,2,200,"8000+8000"]].forEach(([m,kw,mp,a,pv])=>L.push(inv(m,{itype:"hybrid",phase:"3",kw,mppt:mp,pvVmax:800,battV:48,batA:a,comm:["CAN","RS485"],ip:"IP65",kg:37.5},
  `هجين ثلاثي الطور ${kw} كيلوواط (400 فولت) لبطاريات 48 فولت · شحن/تفريغ حتى ${a} أمبير · ألواح ${pv} واط على ${mp==1?"مدخل MPPT واحد":"مدخلين MPPT"} حتى 800 فولت · ضعف القدرة خارج الشبكة · ربط شبكة أو بدون بطارية · −25…60°م · حتى 6 على التوازي · IP65 · 37.5 كغم`,
  `Three-phase hybrid ${kw} kW (400 V), 48 V battery · up to ${a} A charge/discharge · PV ${pv} W on ${mp} MPPT, up to 800 V · 2× off-grid peak · on-grid or no-battery modes · −25…60 °C · up to 6 in parallel · IP65 · 37.5 kg`)));
 [["HESP4880SH3",8,180,6000,"5HP"],["HESP48100SH3",10,220,7500,"6HP"],["HESP48120SH3",12,260,9000,"6HP"]].forEach(([m,kw,a,pv,hp])=>L.push(inv(m,{itype:"hybrid",phase:"3",kw,mppt:2,pvVmax:800,battV:48,batA:a,comm:["CAN","RS485"],ip:"IP65",kg:39.2},
  `هجين ثلاثي الطور ${kw} كيلوواط (400 فولت) لبطاريات 48 فولت · شحن هجين ${a} أمبير · ألواح ${pv}+${pv} واط على مدخلين MPPT حتى 800 فولت · ضعف القدرة (يشغّل محرك ${hp}) · −25…60°م · حتى 6 على التوازي · IP65 · 39.2 كغم`,
  `Three-phase hybrid ${kw} kW (400 V), 48 V battery · ${a} A hybrid charging · PV ${pv}+${pv} W on 2 MPPT, up to 800 V · 2× peak (runs a ${hp} motor) · −25…60 °C · up to 6 in parallel · IP65 · 39.2 kg`)));
 [["HESP48160SH3",16,300,8000,"10HP"],["HESP48180SH3",18,330,9000,"11HP"],["HESP48200SH3",20,350,10000,"12HP"]].forEach(([m,kw,a,pv,hp])=>L.push(inv(m,{itype:"hybrid",phase:"3",kw,mppt:3,pvVmax:1000,battV:48,batA:a,comm:["CAN","RS485"],ip:"IP65",kg:59.5},
  `هجين ${kw} كيلوواط لبطاريات 48 فولت (منفذا بطارية) · أحادي 230 فولت أو ثلاثي الطور عند التوازي · شحن ${a} أمبير · ثلاثة مداخل MPPT بـ ${pv} واط لكل منها حتى 1000 فولت · ضعف القدرة (محرك ${hp}) · حمل غير متوازن 150% · ربط AC لمنظومات قديمة · −25…60°م · حتى 9 على التوازي · IP65 · 59.5 كغم`,
  `Hybrid ${kw} kW for 48 V batteries (2 battery ports) · 230 V single-phase or three-phase in parallel · ${a} A charging · 3 MPPT at ${pv} W each, up to 1000 V · 2× peak (${hp} motor) · 150% unbalanced load · AC coupling for existing systems · −25…60 °C · up to 9 in parallel · IP65 · 59.5 kg`)));
 [["HESP80SH3",8,200],["HESP100SH3",10,250],["HESP120SH3",12,300]].forEach(([m,kw,v])=>L.push(inv(m,{itype:"hybrid",phase:"3",kw,mppt:2,pvVmax:1000,battV:v,batA:40,comm:["CAN","RS485"],ip:"IP65"},
  `هجين ثلاثي الطور ${kw} كيلوواط (400 فولت) لبطاريات جهد عالٍ (125–600 فولت، وليس 48 فولت) · شحن 40 أمبير · مدخلان MPPT حتى 1000 فولت (180–850) · ضعف القدرة خارج الشبكة · ربط شبكة أو بدون بطارية · −30…60°م · IP65`,
  `Three-phase hybrid ${kw} kW (400 V) for high-voltage batteries (125–600 V, not 48 V) · 40 A charging · 2 MPPT, up to 1000 V (180–850) · 2× off-grid peak · on-grid or no-battery modes · −30…60 °C · IP65`)));
 // ASP off-grid three-phase
 [["ASP4880SH3",8,180,6000,"5HP"],["ASP48100SH3",10,200,7500,"6HP"],["ASP48120SH3",12,260,9000,"6HP"]].forEach(([m,kw,a,pv,hp])=>L.push(inv(m,{itype:"offgrid",phase:"3",kw,mppt:2,pvVmax:800,battV:48,batA:a,comm:["CAN","RS485"],ip:"IP20",kg:27},
  `منفصل (أوف قريد) ثلاثي الطور ${kw} كيلوواط (400 فولت) لبطاريات 48 فولت · شحن هجين ${a} أمبير · ألواح ${pv}+${pv} واط على مدخلين MPPT حتى 800 فولت · ضعف القدرة (محرك ${hp}) · −15…55°م ويخفّض فوق 45°م · حتى 6 على التوازي · IP20 للداخل فقط · 27 كغم`,
  `Off-grid three-phase ${kw} kW (400 V), 48 V battery · ${a} A hybrid charging · PV ${pv}+${pv} W on 2 MPPT, up to 800 V · 2× peak (${hp} motor) · −15…55 °C, derating above 45 °C · up to 6 in parallel · IP20 indoor only · 27 kg`)));
 [["ASP48160SH3",16,300],["ASP48180SH3",18,360],["ASP48200SH3",20,360]].forEach(([m,kw,a])=>L.push(inv(m,{itype:"offgrid",phase:"3",kw,mppt:2,pvVmax:1000,battV:48,batA:a,comm:["CAN","RS485"],ip:"IP20",kg:50},
  `منفصل (أوف قريد) ثلاثي الطور ${kw} كيلوواط (400 فولت) لبطاريات 48 فولت · شحن ${a} أمبير · ألواح 15000+15000 واط على مدخلين MPPT حتى 1000 فولت و36 أمبير · حمل أحادي حتى 150% · لا يحتاج خط نيوترال · −10…55°م · حتى 6 على التوازي (120 كيلوواط) · IP20 للداخل فقط · 50 كغم`,
  `Off-grid three-phase ${kw} kW (400 V), 48 V battery · ${a} A charging · PV 15000+15000 W on 2 MPPT, up to 1000 V, 36 A · single-phase overload to 150% · no neutral needed · −10…55 °C · up to 6 in parallel (120 kW) · IP20 indoor only · 50 kg`)));
 // ASP single-phase 14-16 kW
 [["ASP48140S300-H",14],["ASP48150S300-H",15],["ASP48160S300-H",16]].forEach(([m,kw])=>L.push(inv(m,{itype:"offgrid",phase:"1",kw,mppt:2,pvVmax:650,battV:48,batA:300,eff:94.3,comm:["CAN","RS485"],ip:"IP20",kg:46.3},
  `منفصل (أوف قريد) ${kw} كيلوواط 230 فولت أحادي الطور لبطاريات 48 فولت · شحن/تفريغ 300 أمبير · ألواح 12000+12000 واط على مدخلين MPPT حتى 650 فولت و36 أمبير · ضعف القدرة 10 ثوانٍ · كفاءة 94.3% · −10…55°م · حتى 6 على التوازي · AFCI وGFCI · IP20 للداخل فقط · 46.3 كغم`,
  `Off-grid ${kw} kW, 230 V single-phase, 48 V battery · 300 A charge/discharge · PV 12000+12000 W on 2 MPPT, up to 650 V, 36 A · 2× for 10 s · 94.3% efficiency · −10…55 °C · up to 6 in parallel · AFCI and GFCI · IP20 indoor only · 46.3 kg`)));
 // HYP / AFP / HFP / HF off-grid single-phase
 L.push(inv("HYP4850S100-H",{itype:"offgrid",phase:"1",kw:5,mppt:1,pvVmax:500,battV:48,batA:100,comm:["CAN","RS485"],ip:"IP20",kg:13},
  "منفصل (أوف قريد) 5 كيلوواط 230 فولت لبطاريات 48 فولت · شحن 100 أمبير (60 من الشبكة/المولّدة) · ألواح 5500 واط على مدخل MPPT حتى 500 فولت · ضعف القدرة (محرك 4HP) · حتى 6 على التوازي (30 كيلوواط) · IP20 للداخل فقط · 13 كغم",
  "Off-grid 5 kW, 230 V, 48 V battery · 100 A charging (60 A grid/generator) · PV 5500 W on 1 MPPT, up to 500 V · 2× peak (4 HP motor) · up to 6 in parallel (30 kW) · IP20 indoor only · 13 kg"));
 L.push({...inv("AFP4850S80-H",{itype:"offgrid",phase:"1",kw:5,mppt:1,pvVmax:500,battV:48,batA:100,comm:["CAN","RS485"],ip:"IP20",kg:8.5},
  "منفصل (أوف قريد) 5 كيلوواط 230 فولت لبطاريات 48 فولت · شحن هجين 100 أمبير (80 من الشبكة/المولّدة) · ألواح حتى 7500 واط و30 أمبير على مدخل MPPT حتى 500 فولت · ضعف القدرة (محرك 4HP) · −10…55°م · حتى 6 على التوازي · IP20 للداخل فقط · 8.5 كغم فقط",
  "Off-grid 5 kW, 230 V, 48 V battery · 100 A hybrid charging (80 A grid/generator) · PV up to 7500 W and 30 A on 1 MPPT, up to 500 V · 2× peak (4 HP motor) · −10…55 °C · up to 6 in parallel · IP20 indoor only · only 8.5 kg"),alias:"AFP4850S100-H"});
 [["HFP4850S80-H",500,80,5500,22],["HFP4850S80-145",145,140,4400,50]].forEach(([m,v,a,pv,ia])=>L.push(inv(m,{itype:"offgrid",phase:"1",kw:5,mppt:1,pvVmax:v,battV:48,batA:a,comm:["CAN","RS485"],ip:"IP20",kg:10.8},
  `منفصل (أوف قريد) 5 كيلوواط 230 فولت لبطاريات 48 فولت · شحن هجين ${a} أمبير · ألواح ${pv} واط على مدخل MPPT حتى ${v} فولت و${ia} أمبير${v==145?" (للمنظومات بألواح قليلة على التوازي)":""} · ضعف القدرة (محرك 4HP) · −10…55°م · حتى 6 على التوازي · IP20 للداخل فقط · 10.8 كغم`,
  `Off-grid 5 kW, 230 V, 48 V battery · ${a} A hybrid charging · PV ${pv} W on 1 MPPT, up to ${v} V and ${ia} A${v==145?" (for low-voltage parallel strings)":""} · 2× peak (4 HP motor) · −10…55 °C · up to 6 in parallel · IP20 indoor only · 10.8 kg`)));
 [["HF4850S80-H",5,48,500,80,5500,"4HP",10.9],["HF2430S80-H",3.3,24,500,80,4000,"2HP",6.9],["HF4830S60-145",3.3,48,145,120,3400,"2HP",6.2],["HF2430S60-100",3,24,108,140,1600,"2HP",6.2],["HF1210S60-108",1,12,108,120,1000,"1HP",5.5],["HF1215S60-108",1.5,12,108,120,1000,"1HP",5.5]].forEach(([m,kw,bv,v,a,pv,hp,kg])=>L.push(inv(m,{itype:"offgrid",phase:"1",kw,mppt:1,pvVmax:v,battV:bv,batA:a,comm:["RS485"],ip:"IP20",kg},
  `منفصل (أوف قريد) ${kw} كيلوواط 230 فولت لبطاريات ${bv} فولت · شحن هجين حتى ${a} أمبير · ألواح ${pv} واط على مدخل MPPT حتى ${v} فولت · ضعف القدرة (محرك ${hp}) · بدون توازي · IP20 للداخل فقط · ${kg} كغم`,
  `Off-grid ${kw} kW, 230 V, ${bv} V battery · up to ${a} A hybrid charging · PV ${pv} W on 1 MPPT, up to ${v} V · 2× peak (${hp} motor) · no parallel · IP20 indoor only · ${kg} kg`)));
 // IESP C&I hybrid 50-60 kW
 [["IESP500SH3",50,"1.6"],["IESP550SH3",55,"1.5"],["IESP600SH3",60,"1.5"]].forEach(([m,kw,pk])=>L.push(inv(m,{itype:"hybrid",phase:"3",kw,mppt:4,pvVmax:1000,batA:160,eff:98.1,comm:["CAN","RS485"],ip:"IP65",kg:98},
  `هجين تجاري ثلاثي الطور ${kw} كيلوواط (400 فولت) لبطاريات جهد عالٍ (150–820 فولت) · شحن/تفريغ 160 أمبير (80+80) · أربعة مداخل MPPT حتى 1000 فولت و40 أمبير لكل مدخل، ألواح حتى 1.5 ضعف · ${pk} ضعف القدرة لمدة 10 ثوانٍ خارج الشبكة · حمل غير متوازن 100% · مدخل مولّدة · كشف القوس الكهربائي · كفاءة 98.1% · −40…60°م · حتى 9 على التوازي · IP65 · 98 كغم · ضمان 5 سنوات`,
  `Commercial three-phase hybrid ${kw} kW (400 V) for high-voltage batteries (150–820 V) · 160 A charge/discharge (80+80) · 4 MPPT up to 1000 V, 40 A each, 1.5× DC oversizing · ${pk}× rated power for 10 s off-grid · 100% unbalanced load · generator input · arc-fault detection · 98.1% efficiency · −40…60 °C · up to 9 in parallel · IP65 · 98 kg · 5-year warranty`)));
 // Batteries — SE 51.2 V
 [["SR-SE05B",100,5.12,100,120,44],["SR-SE10B",205,10.49,200,240,88],["SR-SE15B",280,14.33,200,240,123],["SR-SE15B-Pro",280,14.33,200,240,124],["SR-SE16B-Pro",314,16.07,200,240,128]].forEach(([m,ah,kwh,a,pk,kg])=>L.push(bat(m,{volt:51.2,ah,kwh,contChg:a,contDis:a,maxA:a,peakA:pk,peakSec:3,cycles:6000,testDoD:80,testC:0.5,ip:"IP30",kg,tmin:-10,tmax:45,comm:["CAN","RS485"],cooling:"natural",parallel:16},
  `${kwh} كيلوواط ساعة 51.2 فولت · شحن/تفريغ ${a} أمبير · 6000 دورة عند 80% DoD و0.5C · حتى 16 على التوازي · جداري أو أرضي · متوافقة مع بروتوكولات انفرترات كثيرة · IP30 للداخل · ${kg} كغم · UN38.3`,
  `${kwh} kWh 51.2 V · ${a} A charge/discharge · 6000 cycles at 80% DoD, 0.5C · up to 16 in parallel · wall or floor · works with many inverter protocols · IP30 indoor · ${kg} kg · UN38.3`,m.replace("SR-",""))));
 // EOS
 [["SR-EOS02B-12",12.8,200,2.56,100,120,23,"IP30",6000,45],["SR-EOS02B-24",25.6,100,2.56,100,100,23,"IP30",6000,45],["SR-EOS08B-24",25.6,280,7.16,120,120,65,"IP30",6000,45],["SR-EOS05B-Pro",51.2,100,5.12,100,100,49,"IP65",6000,45],["SR-EOS10B",51.2,200,10.24,150,200,88,"IP65",6000,55]].forEach(([m,v,ah,kwh,c,d,kg,ip,cyc,tx])=>L.push(bat(m,{volt:v,ah,kwh,contChg:c,contDis:d,maxA:Math.max(c,d),cycles:cyc,testDoD:80,testC:0.5,ip,kg,tmin:-10,tmax:tx,comm:["CAN","RS485",...(ip=="IP65"?["WiFi","Bluetooth"]:[])],cooling:"natural",parallel:v==51.2?16:4},
  `${kwh} كيلوواط ساعة ${v} فولت · شحن/تفريغ ${c}/${d} أمبير · ${cyc} دورة عند 80% DoD و0.5C · ${ip=="IP65"?"IP65 يصلح للخارج، واي فاي وبلوتوث":"IP30 للداخل"} · ${kg} كغم`,
  `${kwh} kWh ${v} V · ${c}/${d} A charge/discharge · ${cyc} cycles at 80% DoD, 0.5C · ${ip=="IP65"?"IP65 outdoor, Wi-Fi and Bluetooth":"IP30 indoor"} · ${kg} kg`,m.replace("SR-",""))));
 L.push(bat("SR-EOS15B",{volt:51.2,ah:314,kwh:16.07,contChg:200,contDis:200,maxA:200,peakA:220,peakSec:3,cycles:8000,testDoD:80,testC:0.5,ip:"IP65",kg:114,tmin:-10,tmax:45,comm:["CAN","RS485","WiFi","Bluetooth"],cooling:"natural",parallel:16,certs:["IEC 62619","UN38.3","CE","CB"]},
  "16.07 كيلوواط ساعة 51.2 فولت (314 أمبير ساعة) · شحن/تفريغ 200 أمبير (ذروة 220) · 8000 دورة عند 80% DoD و0.5C · IP65 يصلح للخارج · واي فاي وبلوتوث · قاطع حماية ثانوي · حتى 16 على التوازي · 114 كغم · IEC 62619",
  "16.07 kWh 51.2 V (314 Ah) · 200 A charge/discharge (220 A peak) · 8000 cycles at 80% DoD, 0.5C · IP65 outdoor-rated · Wi-Fi and Bluetooth · secondary breaker · up to 16 in parallel · 114 kg · IEC 62619","EOS15B"));
 L.push(bat("SR-EOC05B-UL",{volt:51.2,ah:100,kwh:5.12,contChg:50,contDis:50,maxA:100,peakA:120,peakSec:3,cycles:6000,testDoD:80,testC:0.2,ip:"IP30",kg:45,tmin:-10,tmax:45,comm:["CAN","RS485"],cooling:"natural",parallel:16,certs:["IEC 62619","UL1973","UN38.3"]},
  "5.12 كيلوواط ساعة 51.2 فولت · عرض 12 سم فقط · جداري أو أرضي أو رف · شحن/تفريغ 50 أمبير وحتى 100 · 6000 دورة عند 80% DoD و0.2C (ظرف اختبار سهل) · IEC 62619 وUL1973 · IP30 · 45 كغم",
  "5.12 kWh 51.2 V · only 12 cm wide · wall, floor or rack · 50 A charge/discharge, up to 100 A · 6000 cycles at 80% DoD, 0.2C (lenient test) · IEC 62619, UL1973 · IP30 · 45 kg","EOC05B"));
 L.push(bat("SR-EOM04B",{volt:12.8,ah:314,kwh:4.01,contChg:150,contDis:150,maxA:200,peakA:250,peakSec:3,cycles:8000,testDoD:80,testC:0.2,ip:"IP30",kg:31,tmin:-10,tmax:55,comm:["CAN","RS485","WiFi","Bluetooth"],cooling:"natural",parallel:16},
  "4.01 كيلوواط ساعة 12.8 فولت (314 أمبير ساعة) لمنظومات 12 فولت والكرفانات · شحن/تفريغ 150 أمبير وحتى 200 · 8000 دورة عند 80% DoD و0.2C · سخّان مدمج · فيوز ذكي · واي فاي وبلوتوث · 31 كغم",
  "4.01 kWh 12.8 V (314 Ah) for 12 V systems and campervans · 150 A charge/discharge, up to 200 A · 8000 cycles at 80% DoD, 0.2C · built-in heater · smart fuse · Wi-Fi and Bluetooth · 31 kg","EOM04B"));
 // Ket high-voltage C&I racks
 [[20,4,204.8,19.5,209],[30,6,307.2,29.2,305.7],[40,8,409.6,38.9,402.4],[50,10,512,48.6,499.1],[60,12,614.4,58.4,595.8]].forEach(([n,q,v,u,kg])=>L.push(bat(`SR-Ket${n}A`,{volt:v,ah:100,kwh:+(v*0.1).toFixed(1),usable:u,dod:95,contChg:50,contDis:50,maxA:100,peakA:120,peakSec:3,cycles:6000,testC:0.5,testEOL:70,ip:"IP20",kg,tmin:-20,tmax:55,comm:["CAN","RS485","WiFi"],cooling:"natural"},
  `بطارية تجارية جهد عالٍ ${v} فولت · ${q} وحدات · ${(v*0.1).toFixed(1)} كيلوواط ساعة (${u} مفيدة) · شحن/تفريغ 50 أمبير (حتى 70/100) · 6000 دورة عند 0.5C ونهاية عمر 70% · ريلي موجب وسالب وقاطع · IP20 للداخل · ${kg} كغم`,
  `Commercial high-voltage battery ${v} V · ${q} modules · ${(v*0.1).toFixed(1)} kWh (${u} usable) · 50 A charge/discharge (up to 70/100 A) · 6000 cycles at 0.5C, 70% end of life · positive and negative relays plus breaker · IP20 indoor · ${kg} kg`,`Ket${n}A`)));
 [[60,6,307.2,63],[70,7,358.4,73.5],[80,8,409.6,84],[90,9,460.8,94.5],[100,10,512,105],[110,11,563.2,115.5],[120,12,614.4,126],[130,13,665.6,136.4]].forEach(([n,q,v,k])=>L.push(bat(`SR-Ket${n}B`,{volt:v,ah:205,kwh:k,dod:90,contChg:100,contDis:100,maxA:200,peakA:220,peakSec:3,cycles:6000,testC:0.5,testEOL:70,ip:"IP20",tmin:-20,tmax:55,comm:["CAN","RS485","WiFi"],cooling:"natural"},
  `بطارية تجارية جهد عالٍ ${v} فولت · ${q} وحدات · ${k} كيلوواط ساعة · شحن/تفريغ 100 أمبير (حتى 150/200) · 6000 دورة عند 0.5C ونهاية عمر 70% · عمق تفريغ موصى 90% · IP20 للداخل`,
  `Commercial high-voltage battery ${v} V · ${q} modules · ${k} kWh · 100 A charge/discharge (up to 150/200 A) · 6000 cycles at 0.5C, 70% end of life · 90% recommended DoD · IP20 indoor`,`Ket${n}B`)));
 [[96,6,307.2,96.5],[112,7,358.4,112.5],[128,8,409.6,128.6],[144,9,460.8,144.7],[166,10,512,160.8],[176,11,563.2,176.5],[192,12,614.4,192.9],[209,13,665.6,209]].forEach(([n,q,v,k])=>L.push(bat(`SR-Ket${n}C`,{volt:v,ah:314,kwh:k,dod:90,contChg:150,contDis:150,maxA:200,peakA:220,peakSec:3,cycles:6000,testC:0.5,testEOL:70,ip:"IP20",tmin:-20,tmax:55,comm:["CAN","RS485","WiFi"],cooling:"natural"},
  `بطارية تجارية جهد عالٍ ${v} فولت بخلايا 314 أمبير ساعة · ${q} وحدات · ${k} كيلوواط ساعة · شحن/تفريغ 150 أمبير (حتى 200) · 6000 دورة عند 0.5C ونهاية عمر 70% · عمق تفريغ موصى 90% · IP20 للداخل`,
  `Commercial high-voltage battery ${v} V with 314 Ah cells · ${q} modules · ${k} kWh · 150 A charge/discharge (up to 200 A) · 6000 cycles at 0.5C, 70% end of life · 90% recommended DoD · IP20 indoor`,`Ket${n}C`)));
 // All-in-one systems (kit)
 const kit=(m,o,ar,en)=>({cat:"kit",brand:"SRNE",model:m,...cat,note:N(ar,en),specs:{panelsN:0,...o}});
 L.push(kit("SR-EOT01S",{kitKw:1.5,invKw:1.5,batKwh:1.28,includes:"انفرتر 1.5 كيلوواط + بطارية ليثيوم 12.8 فولت 1.28 كيلوواط ساعة + شاحن شمسي MPPT 1000 واط"},
  "منظومة محمولة كل شيء في جهاز واحد: 1.5 كيلوواط 230 فولت مع بطارية 1.28 كيلوواط ساعة · ألواح حتى 1000 واط (108 فولت) · شحن من الكهرباء 750 واط · منافذ USB-A/C و12 فولت · تحويل تلقائي ويدوي حتى 5 كيلوواط · IP20 للداخل",
  "Portable all-in-one: 1.5 kW 230 V with a 1.28 kWh battery · PV up to 1000 W (108 V) · 750 W grid charging · USB-A/C and 12 V outputs · auto and manual bypass up to 5 kW · IP20 indoor"));
 L.push(kit("SR-EOT02S",{kitKw:2.5,invKw:2.5,batKwh:2.56,includes:"انفرتر 2.5 كيلوواط + بطارية ليثيوم 25.6 فولت 2.56 كيلوواط ساعة + شاحن شمسي MPPT 1500 واط"},
  "منظومة كل شيء في جهاز واحد: 2.5 كيلوواط 230 فولت مع بطارية 2.56 كيلوواط ساعة · ألواح حتى 1500 واط (108 فولت) · شحن من الكهرباء 1500 واط · منافذ USB-A/C و12 فولت · تحويل يدوي حتى 5 كيلوواط · IP20 للداخل",
  "All-in-one: 2.5 kW 230 V with a 2.56 kWh battery · PV up to 1500 W (108 V) · 1500 W grid charging · USB-A/C and 12 V outputs · manual bypass up to 5 kW · IP20 indoor"));
 L.push(kit("SR-EOT05S",{kitKw:5,invKw:5,batKwh:5.12,includes:"انفرتر 5 كيلوواط + بطارية ليثيوم 51.2 فولت 5.12 كيلوواط ساعة (تتوسع حتى 20.48) + شاحن شمسي MPPT 5500 واط"},
  "منظومة كل شيء في جهاز واحد: 5 كيلوواط 230 فولت مع بطارية 5.12 كيلوواط ساعة · تُضاف حتى 3 بطاريات SR-EOV05B (20.48 كيلوواط ساعة) · ألواح حتى 5500 واط و500 فولت · قاطع مدمج · واي فاي · وحدتان على التوازي · IP20 للداخل",
  "All-in-one: 5 kW 230 V with a 5.12 kWh battery · add up to 3 SR-EOV05B batteries (20.48 kWh) · PV up to 5500 W, 500 V · built-in breaker · Wi-Fi · 2 units in parallel · IP20 indoor"));
 L.push(kit("SR-Box112C-55K",{kitKw:55,invKw:55,batKwh:112.5,includes:"خزانة خارجية: انفرتر هجين 55 كيلوواط ثلاثي الطور + بطاريات LFP 112.5 كيلوواط ساعة (7 وحدات 16.07) + إطفاء FM200"},
  "منظومة تخزين تجارية متكاملة في خزانة خارجية: 55 كيلوواط ثلاثي الطور 400 فولت و112.5 كيلوواط ساعة (358.4 فولت، خلايا 314 أمبير ساعة) · ألواح حتى 75 كيلوواط على 4 مداخل MPPT حتى 1000 فولت · تحمّل 110% مستمر و140% لعشر ثوانٍ · 6000 دورة عند 0.5C ونهاية عمر 70% · إطفاء غاز FM200 ورشاشات ماء · IP55 · مقاومة تآكل C3 · 1800 كغم",
  "Integrated commercial storage in an outdoor cabinet: 55 kW three-phase 400 V and 112.5 kWh (358.4 V, 314 Ah cells) · PV up to 75 kW on 4 MPPT up to 1000 V · 110% continuous, 140% for 10 s · 6000 cycles at 0.5C, 70% end of life · FM200 gas suppression and water sprinklers · IP55 · C3 anti-corrosion · 1800 kg"));
 L.push(kit("SR-Box225C-60K",{kitKw:60,invKw:60,batKwh:225,includes:"خزانة خارجية: انفرتر هجين 60 كيلوواط ثلاثي الطور + بطاريات LFP 225 كيلوواط ساعة + إطفاء إيروسول"},
  "منظومة تخزين تجارية متكاملة في خزانة خارجية: 60 كيلوواط ثلاثي الطور 400 فولت و225 كيلوواط ساعة (716.8 فولت، خلايا 314 أمبير ساعة) · ألواح حتى 120 كيلوواط على 4 مداخل MPPT حتى 1000 فولت · تحمّل 110% مستمر و140% لعشر ثوانٍ · 6000 دورة عند 0.5C ونهاية عمر 70% · إطفاء إيروسول وحسّاس دخان · IP55 · مقاومة تآكل C3 · 2350 كغم",
  "Integrated commercial storage in an outdoor cabinet: 60 kW three-phase 400 V and 225 kWh (716.8 V, 314 Ah cells) · PV up to 120 kW on 4 MPPT up to 1000 V · 110% continuous, 140% for 10 s · 6000 cycles at 0.5C, 70% end of life · aerosol suppression and smoke sensor · IP55 · C3 anti-corrosion · 2350 kg"));
 CONFIG.library.push(...L);
})();

// Deye — official brochures (Inverter Brochure Africa EN 2026-01-07; ESS Brochure Global 2026-10-28), sent by a Deye office in 2026-12.
// Left out: US split-phase models, microinverters, meters/loggers, GB-S/GB-A paired systems and large C&I/utility ESS (BOS, GE-F, MS, WS).
(()=>{
 const DI="https://hqcdn.hqsmartcloud.com/deyeinverter/2026/01/07/%E3%80%90B%E3%80%91InverterBrochure_AfricaEnglish_20260107.pdf",
       DE="https://hqcdn.hqsmartcloud.com/deyeinverter/2026/12/16/rand/541/deye-ess-brochure-global-20261028-2.pdf";
 const L=[],N=(ar,en)=>({ar,en});
 const inv=(m,sp,ar,en)=>L.push({cat:"inverter",brand:"Deye",model:m,ds:DI,note:N(ar,en),specs:{ip:"IP65",comm:["CAN","RS485"],...sp}});
 const bat=(m,sp,ar,en,alias)=>L.push({cat:"battery",brand:"Deye",model:m,...(alias?{alias}:{}),ds:DE,note:N(ar,en),specs:{chem:"LFP",cooling:"natural",...sp}});
 // single-phase on-grid G04
 [[1,1.3],[1.5,2],[2,2.6],[2.2,2.9],[2.5,3.3],[2.7,3.5],[3,3.9],[3.3,4.3],[3.6,4.7],[4,5.2]].forEach(([kw,pv])=>inv(`SUN-${kw}K-G04`,{itype:"ongrid",phase:"1",kw,mppt:1,pvVmax:550,eff:kw<2?97.3:97.5,comm:["RS485","WiFi"]},
  `ربط شبكة أحادي الطور ${kw} كيلوواط · ألواح حتى ${pv} كيلوواط على مدخل MPPT واحد (70–500 فولت، حتى 550) · كفاءة حتى 97.5% · −25…65°م · IP65 · ضمان 5 سنوات`,
  `Single-phase on-grid ${kw} kW · PV up to ${pv} kW on 1 MPPT (70–500 V, max 550 V) · up to 97.5% efficiency · −25…65 °C · IP65 · 5-year warranty`));
 // three-phase on-grid G04 / G03
 [[18,23.4,2,98.5,28.7],[20,26,2,98.5,28.7],[25,32.5,2,98.5,28.7],[30,39,2,98.6,28.7],[33,42.9,2,98.6,28.7],[35,45.5,2,98.6,28.7],[36,46.8,2,98.6,28.7],[40,52,3,98.7,39],[45,58.5,4,98.7,39],[50,65,4,98.7,39]].forEach(([kw,pv,mp,eff,kg])=>inv(`SUN-${kw}K-G04`,{itype:"ongrid",phase:"3",kw,mppt:mp,pvVmax:1100,eff,kg,comm:["RS485","WiFi"]},
  `ربط شبكة ثلاثي الطور ${kw} كيلوواط (400 فولت) · ألواح حتى ${pv} كيلوواط على ${mp} مداخل MPPT (200–1000 فولت، حتى 1100) · كفاءة ${eff}% · −25…60°م · IP65 · ${kg} كغم · ضمان 5 سنوات`,
  `Three-phase on-grid ${kw} kW (400 V) · PV up to ${pv} kW on ${mp} MPPT (200–1000 V, max 1100 V) · ${eff}% efficiency · −25…60 °C · IP65 · ${kg} kg · 5-year warranty`));
 inv("SUN-60K-G04P3-EU-AM4",{itype:"ongrid",phase:"3",kw:60,mppt:4,pvVmax:1100,eff:98.6,kg:53.7,comm:["RS485","WiFi"]},
  "ربط شبكة ثلاثي الطور 60 كيلوواط (400 فولت) · ألواح حتى 90 كيلوواط على 4 مداخل MPPT حتى 1100 فولت · كفاءة 98.6% · −25…60°م · IP65 · 53.7 كغم",
  "Three-phase on-grid 60 kW (400 V) · PV up to 90 kW on 4 MPPT, up to 1100 V · 98.6% efficiency · −25…60 °C · IP65 · 53.7 kg");
 [[70,91,4,98.7],[75,97.5,4,98.7],[80,104,4,98.7],[90,135,6,98.8],[100,150,6,98.8],[110,150,6,98.8]].forEach(([kw,pv,mp,eff])=>inv(`SUN-${kw}K-G03`,{itype:"ongrid",phase:"3",kw,mppt:mp,pvVmax:1000,eff,comm:["RS485","WiFi"]},
  `ربط شبكة تجاري ثلاثي الطور ${kw} كيلوواط (400 فولت) · ألواح حتى ${pv} كيلوواط على ${mp} مداخل MPPT (200–850 فولت، حتى 1000) · كفاءة ${eff}% · −25…60°م · IP65 · ضمان 5 سنوات`,
  `Commercial three-phase on-grid ${kw} kW (400 V) · PV up to ${pv} kW on ${mp} MPPT (200–850 V, max 1000 V) · ${eff}% efficiency · −25…60 °C · IP65 · 5-year warranty`));
 // single-phase off-grid OG02LP1 and LV hybrid SG04LP1
 [["SUN-3K-OG02LP1-24-EU-AM1",3,24,130,4800],["SUN-3K-OG02LP1-EU-AM1",3,48,70,4800],["SUN-3.6K-OG02LP1-EU-AM2",3.6,48,90,5760],["SUN-5K-OG02LP1-EU-AM2",5,48,null,8000],["SUN-6K-OG02LP1-EU-AM2",6,48,null,9600]].forEach(([m,kw,bv,a,pv])=>inv(m,{itype:"offgrid",phase:"1",kw,mppt:kw<3.5?1:2,pvVmax:450,battV:bv,...(a?{batA:a}:{}),eff:97.6,kg:9.3},
  `منفصل (أوف قريد) ${kw} كيلوواط 230 فولت لبطاريات ${bv} فولت (رصاص أو ليثيوم) · شحن ${a?a+" أمبير":"حتى 135 أمبير"} · ألواح حتى ${pv} واط (150–425 فولت، حتى 450) · ضعف القدرة 10 ثوانٍ · يخزّن من المولّدة · حتى 16 على التوازي · IP65 · 9.3 كغم فقط · ضمان 5 سنوات`,
  `Off-grid ${kw} kW, 230 V, ${bv} V battery (lead-acid or lithium) · ${a?a+" A":"up to 135 A"} charging · PV up to ${pv} W (150–425 V, max 450 V) · 2× peak for 10 s · stores generator energy · up to 16 in parallel · IP65 · only 9.3 kg · 5-year warranty`));
 [["SUN-3K-SG04LP1-24-EU-SM1",3,24,140,4800,1,17.6],["SUN-3K-SG04LP1-EU-SM1",3,48,70,4800,1,17.6],["SUN-3.6K-SG04LP1-EU-SM2",3.6,48,90,5760,2,19],["SUN-5K-SG04LP1-EU-SM2",5,48,120,8000,2,19],["SUN-6K-SG04LP1-EU-SM2",6,48,135,9600,2,19]].forEach(([m,kw,bv,a,pv,mp,kg])=>inv(m,{itype:"hybrid",phase:"1",kw,mppt:mp,pvVmax:500,battV:bv,batA:a,eff:97.6,kg},
  `هجين ${kw} كيلوواط 230 فولت لبطاريات ${bv} فولت · شحن/تفريغ ${a} أمبير · ألواح حتى ${pv} واط على ${mp==1?"مدخل MPPT واحد":"مدخلين MPPT"} حتى 500 فولت · ضعف القدرة 10 ثوانٍ خارج الشبكة · مرور 35–40 أمبير من الشبكة للأحمال · IP65 · ${kg} كغم`,
  `Hybrid ${kw} kW, 230 V, ${bv} V battery · ${a} A charge/discharge · PV up to ${pv} W on ${mp} MPPT, up to 500 V · 2× off-grid peak for 10 s · 35–40 A grid pass-through · IP65 · ${kg} kg`));
 // single-phase high-power LV hybrids
 [["SUN-10K-SG02LP1-EU-AM3",10,220,16000,3,35.6],["SUN-12K-SG02LP1-EU-AM3",12,250,19200,3,35.6]].forEach(([m,kw,a,pv,mp,kg])=>inv(m,{itype:"hybrid",phase:"1",kw,mppt:mp,pvVmax:500,battV:48,batA:a,eff:97.6,kg},
  `هجين ${kw} كيلوواط 230 فولت لبطاريات 48 فولت · شحن/تفريغ ${a} أمبير · ألواح حتى ${pv} واط على 3 مداخل MPPT حتى 500 فولت · ضعف القدرة خارج الشبكة · IP65 · ${kg} كغم`,
  `Hybrid ${kw} kW, 230 V, 48 V battery · ${a} A charge/discharge · PV up to ${pv} W on 3 MPPT, up to 500 V · 2× off-grid peak · IP65 · ${kg} kg`));
 [["SUN-14K-SG01LP1-EU",14,250,22400,52],["SUN-16K-SG01LP1-EU",16,290,25600,52],["SUN-12K-SG01LP1-EU-AM3-P",12,220,19200,54.1],["SUN-14K-SG01LP1-EU-AM3-P",14,250,22400,54.1],["SUN-16K-SG01LP1-EU-AM3-P",16,290,25600,54.1],["SUN-18K-SG01LP1-EU-AM3-P",18,380,28800,59.8]].forEach(([m,kw,a,pv,kg])=>inv(m,{itype:"hybrid",phase:"1",kw,mppt:3,pvVmax:500,battV:48,batA:a,eff:97.6,kg},
  `هجين ${kw} كيلوواط 230 فولت لبطاريات 48 فولت (منفذا بطارية) · شحن/تفريغ ${a} أمبير · ألواح حتى ${pv} واط على 3 مداخل MPPT حتى 500 فولت · حتى 16 على التوازي · 6 فترات زمنية للشحن والتفريغ · IP65 · ${kg} كغم · ضمان 5/10 سنوات حسب البلد`,
  `Hybrid ${kw} kW, 230 V, 48 V battery (2 battery inputs) · ${a} A charge/discharge · PV up to ${pv} W on 3 MPPT, up to 500 V · up to 16 in parallel · 6 charge/discharge time slots · IP65 · ${kg} kg · 5/10-year warranty depending on country`));
 // three-phase LV hybrids (48 V)
 [[5,120,7500,1],[6,150,9000,1],[8,190,12000,2],[10,210,15000,2],[12,240,18000,2]].forEach(([kw,a,pv,s])=>inv(`SUN-${kw}K-SG04LP3-EU`,{itype:"hybrid",phase:"3",kw,mppt:2,pvVmax:800,battV:48,batA:a,eff:97.6,kg:38},
  `هجين ثلاثي الطور ${kw} كيلوواط (400 فولت) لبطاريات 48 فولت · شحن/تفريغ ${a} أمبير · ألواح حتى ${pv} واط على مدخلين MPPT حتى 800 فولت · حتى 10 على التوازي · IP65 · 38 كغم`,
  `Three-phase hybrid ${kw} kW (400 V), 48 V battery · ${a} A charge/discharge · PV up to ${pv} W on 2 MPPT, up to 800 V · up to 10 in parallel · IP65 · 38 kg`));
 [[14,260,22400],[15,280,24000],[16,300,25600],[18,330,28800],[20,350,32000]].forEach(([kw,a,pv])=>inv(`SUN-${kw}K-SG05LP3-EU-SM2`,{itype:"hybrid",phase:"3",kw,mppt:2,pvVmax:800,battV:48,batA:a,eff:97.6,kg:51.9},
  `هجين ثلاثي الطور ${kw} كيلوواط (400 فولت) لبطاريات 48 فولت (منفذا بطارية) · شحن/تفريغ ${a} أمبير · ألواح حتى ${pv} واط على مدخلين MPPT حتى 800 فولت · حتى 10 على التوازي · IP65 · 51.9 كغم`,
  `Three-phase hybrid ${kw} kW (400 V), 48 V battery (2 battery inputs) · ${a} A charge/discharge · PV up to ${pv} W on 2 MPPT, up to 800 V · up to 10 in parallel · IP65 · 51.9 kg`));
 // three-phase HV hybrids
 [[5,8000],[6,9600],[8,12800],[10,16000],[12,19200],[15,24000],[20,32000],[25,40000]].forEach(([kw,pv])=>inv(`SUN-${kw}K-SG01HP3-EU-AM2`,{itype:"hybrid",phase:"3",kw,mppt:2,pvVmax:1000,eff:97.6,kg:30.5},
  `هجين ثلاثي الطور ${kw} كيلوواط (400 فولت) لبطاريات جهد عالٍ (وليس 48 فولت) · شحن/تفريغ 30–50 أمبير حسب القدرة · ألواح حتى ${pv} واط على مدخلين MPPT حتى 1000 فولت · حتى 10 على التوازي · IP65 · 30.5 كغم`,
  `Three-phase hybrid ${kw} kW (400 V) for high-voltage batteries (not 48 V) · 30–50 A charge/discharge depending on size · PV up to ${pv} W on 2 MPPT, up to 1000 V · up to 10 in parallel · IP65 · 30.5 kg`));
 [["SUN-25K-SG02HP3-EU-AM3",25],["SUN-29.9K-SG02HP3-EU-AM3",29.9],["SUN-30K-SG02HP3-EU-AM3",30]].forEach(([m,kw])=>inv(m,{itype:"hybrid",phase:"3",kw,mppt:3,battV:400,batA:75,eff:98.5,kg:46},
  `هجين ثلاثي الطور ${kw} كيلوواط (400 فولت) لبطاريات جهد عالٍ 160–700 فولت · شحن/تفريغ 75 أمبير · 3 مداخل MPPT · كفاءة 98.5% · حتى 10 على التوازي · IP65 · 46 كغم`,
  `Three-phase hybrid ${kw} kW (400 V) for 160–700 V high-voltage batteries · 75 A charge/discharge · 3 MPPT · 98.5% efficiency · up to 10 in parallel · IP65 · 46 kg`));
 [["SUN-30K-SG01HP3-EU-BM3",30,48000,3],["SUN-40K-SG01HP3-EU-BM4",40,64000,4],["SUN-50K-SG01HP3-EU-BM4",50,80000,4]].forEach(([m,kw,pv,mp])=>inv(m,{itype:"hybrid",phase:"3",kw,mppt:mp,pvVmax:1000,battV:500,batA:100,eff:97.6,kg:80},
  `هجين تجاري ثلاثي الطور ${kw} كيلوواط لبطاريات جهد عالٍ 160–800 فولت (منفذا بطارية) · شحن/تفريغ 50+50 أمبير · ألواح حتى ${pv/1000} كيلوواط على ${mp} مداخل MPPT حتى 1000 فولت · حتى 10 على التوازي · IP65 · 80 كغم`,
  `Commercial three-phase hybrid ${kw} kW for 160–800 V high-voltage batteries (2 inputs) · 50+50 A charge/discharge · PV up to ${pv/1000} kW on ${mp} MPPT, up to 1000 V · up to 10 in parallel · IP65 · 80 kg`));
 [[60,96],[70,112],[75,120],[80,128]].forEach(([kw,pv])=>inv(`SUN-${kw}K-SG02HP3-EU-EM6`,{itype:"hybrid",phase:"3",kw,mppt:6,pvVmax:1000,batA:160,eff:98.7,kg:105},
  `هجين تجاري ثلاثي الطور ${kw} كيلوواط لبطاريات جهد عالٍ (منفذا بطارية) · شحن/تفريغ 80+80 أمبير · ألواح حتى ${pv} كيلوواط على 6 مداخل MPPT حتى 1000 فولت · كفاءة 98.7% · حتى 10 على التوازي · IP65 · 105 كغم`,
  `Commercial three-phase hybrid ${kw} kW for high-voltage batteries (2 inputs) · 80+80 A charge/discharge · PV up to ${pv} kW on 6 MPPT, up to 1000 V · 98.7% efficiency · up to 10 in parallel · IP65 · 105 kg`));
 // SE-F low-voltage batteries (51.2 V)
 const C3=["UN38.3","CE","CB"];
 [["SE-F5 Plus",100,5.12,100,120,90,6000,41,"IP21",10],["SE-F5 Pro",100,5.12,100,100,100,6000,44,null,10],["SE-F12",235,12.03,230,230,90,6000,84,"IP21",10],["SE-F12 Max",235,12.03,230,230,95,6000,93,"IP65",10],["SE-F16 Max",314,16,160,230,100,8000,118,"IP65",10],
  ["SE-F5 Lite",100,5.12,50,60,80,6000,41,"IP21",5],["SE-F5-A",100,5.12,100,100,80,6000,41,"IP21",5],["SE-F5 Plus-A",100,5.12,100,100,100,6000,41,"IP21",10],["SE-F12 Lite",235,12.03,120,140,95,6000,84,"IP21",10],["SE-F12-A",235,12.03,230,230,100,6000,84,"IP21",10],["SE-F16-A",314,16,160,230,100,8000,109,"IP21",10]]
 .forEach(([m,ah,kwh,c,d,dod,cyc,kg,ip,w])=>bat(m,{volt:51.2,ah,kwh,dod,contChg:c,contDis:d,maxA:Math.max(c,d),cycles:cyc,testEOL:70,...(ip?{ip}:{}),kg,tmin:-20,tmax:55,comm:["CAN","RS485","Bluetooth"],parallel:32,certs:m=="SE-F5 Pro"?[...C3,"VDE 2510-50"]:C3},
  `${kwh} كيلوواط ساعة 51.2 فولت (${ah} أمبير ساعة) · شحن/تفريغ ${c}/${d} أمبير · عمق تفريغ موصى ${dod}% · ${cyc} دورة حتى 70% من السعة · ${ip?ip+" · ":""}حتى 32 على التوازي (64 مع CAN-Bridge) · جداري أو أرضي أو تكديس · ${kg} كغم · ضمان ${w} سنوات · UN38.3 وCE وCB`,
  `${kwh} kWh 51.2 V (${ah} Ah) · ${c}/${d} A charge/discharge · ${dod}% recommended DoD · ${cyc} cycles to 70% EOL · ${ip?ip+" · ":""}up to 32 in parallel (64 with CAN-Bridge) · wall, floor or stack · ${kg} kg · ${w}-year warranty · UN38.3, CE, CB`));
 bat("SE-G5.1 Pro-B",{volt:51.2,ah:100,kwh:5.12,usable:5.12,dod:90,cycles:6000,testDoD:90,testC:0.5,testEOL:70,ip:"IP20",kg:45,tmin:-20,tmax:55,comm:["CAN","RS485"],parallel:64,certs:["IEC 62619","UN38.3","CE","CB","VDE 2510-50","UL1973","UL9540A"]},
  "5.12 كيلوواط ساعة 51.2 فولت لخزائن الرفوف 19 إنش · 6000 دورة عند 90% DoD و0.5C حتى 70% · حتى 64 على التوازي (327 كيلوواط ساعة) · IP20 للداخل · 45 كغم · IEC 62619 وUL1973 · ضمان 5/10 سنوات",
  "5.12 kWh 51.2 V for 19-inch racks · 6000 cycles at 90% DoD, 0.5C to 70% EOL · up to 64 in parallel (327 kWh) · IP20 indoor · 45 kg · IEC 62619, UL1973 · 5/10-year warranty","SE-G5.1 Pro");
 bat("RW-F10.2",{volt:51.2,ah:200,kwh:10.2,usable:10.2,dod:90,maxA:240,peakA:300,peakSec:120,cycles:6000,testDoD:90,testC:0.5,testEOL:70,ip:"IP65",kg:104,tmin:-20,tmax:55,comm:["CAN","RS485"],parallel:32},
  "10.2 كيلوواط ساعة 51.2 فولت جدارية · شحن 1C وتفريغ حتى 1.2C (ذروة 300 أمبير لدقيقتين) · 6000 دورة عند 90% DoD و0.5C حتى 70% · IP65 يصلح للخارج · حتى 32 على التوازي · 104 كغم · ضمان 10 سنوات",
  "10.2 kWh 51.2 V wall-mounted · 1C charge, up to 1.2C discharge (300 A peak for 2 min) · 6000 cycles at 90% DoD, 0.5C to 70% EOL · IP65 outdoor · up to 32 in parallel · 104 kg · 10-year warranty");
 [[1,5.12,4.6,74.5],[2,10.24,9.2,127.5],[3,15.36,13.8,180.5],[4,20.48,18.4,233.5],[5,25.6,23,286.5],[6,30.72,27.6,339.5]].forEach(([n,kwh,u,kg])=>bat(`AI-W${n==1?"5.1":n==2?"10.2":n==3?"15.3":n==4?"20.4":n==5?"25.6":"30.7"}-B`,{volt:51.2,ah:100*n,kwh,usable:u,dod:90,cycles:6000,testDoD:90,testC:0.5,testEOL:70,ip:"IP65",kg,tmin:-20,tmax:55,comm:["CAN","RS485"],certs:["IEC 62619","UN38.3","CE","VDE 2510-50","UL1973","UL9540A"]},
  `${kwh} كيلوواط ساعة (${n} ${n==1?"وحدة":"وحدات"} 5.12 مكدّسة، ${u} مفيدة) 51.2 فولت · 6000 دورة عند 90% DoD و0.5C حتى 70% · سخّان للشحن حتى −20°م · IP65 بعد التكديس · ${kg} كغم · ضمان 10 سنوات · IEC 62619`,
  `${kwh} kWh (${n} stacked 5.12 kWh module${n>1?"s":""}, ${u} usable) 51.2 V · 6000 cycles at 90% DoD, 0.5C to 70% EOL · heater for charging down to −20 °C · IP65 when stacked · ${kg} kg · 10-year warranty · IEC 62619`));
 // GB-L Plus high-voltage stack (5.76 kWh modules)
 [[17,3,171],[23,4,220],[28,5,269],[34,6,318],[40,7,367],[46,8,416],[51,9,465],[57,10,514],[63,11,563],[69,12,612],[74,13,661],[80,14,710]].forEach(([n,q,kg])=>{const v=+(q*57.6).toFixed(1),k=+(q*5.76).toFixed(2);bat(`GB-L${n} Plus`,{volt:v,kwh:k,dod:100,cycles:6000,testDoD:100,testC:0.5,testEOL:70,ip:"IP66",kg,certs:["IEC 62619","IEC 62040","VDE 2510-50","UN38.3"]},
  `بطارية جهد عالٍ ${v} فولت · ${q} وحدات 5.76 كيلوواط ساعة = ${k} كيلوواط ساعة · 6000 دورة عند 100% DoD و0.5C حتى 70% · IP66 · ${kg} كغم · IEC 62619 وVDE 2510-50 · متوفرة أيضاً بنسخ Lite وUltra`,
  `High-voltage battery ${v} V · ${q} × 5.76 kWh modules = ${k} kWh · 6000 cycles at 100% DoD, 0.5C to 70% EOL · IP66 · ${kg} kg · IEC 62619, VDE 2510-50 · also sold as Lite and Ultra versions`)});
 [[8,2,7.2,97],[12,3,10.8,136],[16,4,14.4,175],[20,5,18,214],[24,6,21.6,253]].forEach(([n,q,u,kg])=>{const v=+(q*102.4).toFixed(1),k=+(q*4.096).toFixed(2);bat(`GB-L${n}-Pro`,{volt:v,ah:40,kwh:k,usable:u,cycles:6000,testC:0.5,testEOL:70,ip:"IP65",kg,tmin:-20,tmax:55,certs:["IEC 62619","CE","VDE 2510-50","UN38.3"]},
  `بطارية جهد عالٍ ${v} فولت مكدّسة بلا كابلات · ${q} وحدات 4 كيلوواط ساعة (${u} مفيدة) · 6000 دورة عند 0.5C حتى 70% · تشحن حتى −20°م · IP65 ومقاومة تآكل C2 · ${kg} كغم · ضمان 10 سنوات`,
  `High-voltage cable-free stack ${v} V · ${q} × 4 kWh modules (${u} kWh usable) · 6000 cycles at 0.5C to 70% EOL · charges down to −20 °C · IP65, C2 anti-corrosion · ${kg} kg · 10-year warranty`)});
 // all-in-one wall unit
 L.push({cat:"kit",brand:"Deye",model:"RW-F5.3-1H3",ds:DE,note:N("انفرتر هجين 5 كيلوواط وبطارية ليثيوم 5.3 كيلوواط ساعة في جهاز جداري واحد · شحن/تفريغ 100 أمبير · 6000 دورة عند 0.5C حتى 80% · ضعف القدرة 10 ثوانٍ · حتى 16 على التوازي · IP65 مع تدفئة حتى −20°م · 71 كغم · IEC 62619",
  "5 kW hybrid inverter and 5.3 kWh lithium battery in one wall unit · 100 A charge/discharge · 6000 cycles at 0.5C to 80% EOL · 2× peak for 10 s · up to 16 in parallel · IP65 with heating to −20 °C · 71 kg · IEC 62619"),
  specs:{kitKw:5,invKw:5,batKwh:5.3,panelsN:0,includes:"انفرتر هجين 5 كيلوواط + بطارية ليثيوم 51.2 فولت 5.3 كيلوواط ساعة"}});
 CONFIG.library.push(...L);
})();

// Zetara Power (Shenzhen Zetara Power System) — official spec sheet ZTLB16KA2 V1.0 and TÜV Rheinland CB certificates, sent by Zetara in 2026-12 (hosted in docs/zetara/).
CONFIG.library.push({ cat:"battery", brand:"Zetara", model:"ZTLB16KA2", alias:"ZTLB16KA2 51.2V 314Ah", src:"catalog",
  ds:"https://xferidx.github.io/Shamsiastore/docs/zetara/ZTLB16KA2-Battery-Spec-V1.0.pdf",
  note:{ ar:"ليثيوم LFP بخلايا 314 أمبير-ساعة من صنع Zetara نفسها (LFP71173207-314Ah) · 16 كيلوواط ساعة 51.2 فولت · شحن وتفريغ مستمر حتى 200 أمبير (الشحن الموصى 100 أمبير) · أكثر من 10000 دورة عند 0.5C و80% DoD · عمر تصميمي أكثر من 15 سنة · شحن 0…50°م وتفريغ −20…55°م · BMS من صنع الشركة مع شاشة LCD ‏4.3 إنش واتصال CAN وRS485 (WiFi/بلوتوث اختياري) · أرضية بعجلات · 116 كغم · خلايا الشركة حاصلة على IEC 62619 من TÜV Rheinland (شهادة CB رقم JPTUV-171309)، وأنظمة البطاريات عالية الجهد 314Ah على IEC 62619 (JPTUV-174471)",
        en:"LFP with 314 Ah cells made by Zetara itself (LFP71173207-314Ah) · 16 kWh at 51.2 V · up to 200 A continuous charge and discharge (100 A recommended charge) · over 10,000 cycles at 0.5C and 80% DoD · design life over 15 years · charge 0…50 °C, discharge −20…55 °C · in-house BMS with a 4.3-inch LCD and CAN and RS485 (WiFi/Bluetooth optional) · floor-standing on wheels · 116 kg · Zetara's cells hold IEC 62619 from TÜV Rheinland (CB certificate JPTUV-171309), and its 314Ah high-voltage battery systems hold IEC 62619 (JPTUV-174471)" },
  specs:{ chem:"LFP", cellMaker:["other"], cellModel:"Zetara LFP71173207-314Ah", volt:51.2, ah:314, kwh:16.08, contChg:200, contDis:200, maxA:200, cycles:10000, testDoD:80, testC:0.5, kg:116, tmin:-20, tmax:55, comm:["CAN","RS485"], cooling:"natural" } });
// AlpSolarr (Ligoo) — official product catalogue 2026-08 (Chinese); no per-model datasheet link, src:"catalog"
CONFIG.library.push(
 ...[["PULSE S2 8kW",8,120,160,2,"IP21",15.5,2,"10s@120%, 5s@200%"],["PULSE S2 11kW",11,150,220,2,"IP21",15.5,2,"10s@120%, 5s@200%"],
     ["PULSE S3 4kW",4,80,100,1,"IP66",14.5,5,"10s@150%, 5s@200%"],["PULSE S3 6kW",6,125,135,1,"IP66",14.5,5,"10s@150%, 5s@200%"],
     ["PULSE S4 Lite 6kW",6,125,125,2,"IP66",15.5,5,"10s@150%, 5s@200%"],["PULSE S4 8kW",8,165,165,2,"IP66",15.5,5,"10s@150%, 5s@200%"],
     ["PULSE S4 Pro 10kW",10,165,165,2,"IP66",15.5,5,"10s@150%, 5s@200%"],["PULSE S4 Ultra 12kW",12,200,200,2,"IP66",15.5,5,"10s@150%, 5s@200%"],
     ["PULSE S4 Mini 4kW",4,100,100,1,"IP66",9.8,5,"10s@150%, 5s@200%"],["PULSE S4 Mini Pro 6kW",6,125,125,1,"IP66",9.8,5,"10s@150%, 5s@200%"]
 ].map(([m,kw,chg,dis,mppt,ip,kg,war,ovl])=>({cat:"inverter",brand:"AlpSolarr",model:m,ds:"",src:"catalog",
   note:{ar:`هايبرد أحادي الطور ${kw} كيلوواط 48 فولت، شحن/تفريغ حتى ${chg}/${dis} أمبير، ألواح حتى 500 فولت، ${ip}، تحمّل زائد ${ovl}، ضمان ${war} سنوات${ip=="IP66"?'، يعمل حتى 60°م ويخفّض فوق 45°م':''}، حتى 6 على التوازي`,en:`${kw} kW 48 V single-phase hybrid, ${chg}/${dis} A charge/discharge, PV up to 500 V, ${ip}, overload ${ovl}, ${war}-year warranty${ip=="IP66"?', runs to 60 °C (derates above 45 °C)':''}, up to 6 in parallel`},
   specs:{itype:"hybrid",kw,phase:"1",mppt,pvVmax:500,battV:48,batA:chg,eff:97,comm:["RS485","CAN",...(m.startsWith("PULSE S2")||m.startsWith("PULSE S3")?["RS232"]:[]),"WiFi"],ip,kg}})),
 ...[["ROSA G2 8kW",8,180],["ROSA G2 10kW",10,200],["ROSA G2 12kW",12,230]].map(([m,kw,a])=>({cat:"inverter",brand:"AlpSolarr",model:m,ds:"",src:"catalog",
   note:{ar:`هايبرد أحادي الطور ${kw} كيلوواط 48 فولت، شحن/تفريغ حتى ${a} أمبير، 3 MPPT، ضعف القدرة لمدة 10 ثوانٍ، IP66، يعمل حتى 60°م ويخفّض فوق 45°م، ضمان 5 سنوات (10 اختياري)، VDE-AR-N 4105 وG99 وNRS 097`,en:`${kw} kW 48 V single-phase hybrid, ${a} A charge/discharge, 3 MPPT, 2× power for 10 s, IP66, runs to 60 °C (derates above 45 °C), 5-year warranty (10 optional), VDE-AR-N 4105 / G99 / NRS 097`},
   specs:{itype:"hybrid",kw,phase:"1",mppt:3,pvVmax:500,battV:48,batA:a,eff:97.8,comm:["RS485","CAN","WiFi"],ip:"IP66",kg:39}})),
 ...[["ROSA T2 5kW",5,97.5],["ROSA T2 6kW",6,97.5],["ROSA T2 8kW",8,97.8],["ROSA T2 10kW",10,98],["ROSA T2 12kW",12,98.4]].map(([m,kw,eff])=>({cat:"inverter",brand:"AlpSolarr",model:m,ds:"",src:"catalog",
   note:{ar:`هايبرد ثلاثي الطور ${kw} كيلوواط لبطاريات الجهد العالي (135–800 فولت، 33 أمبير)، ألواح حتى 1000 فولت، بدون مراوح، 1.5× لمدة 10 ثوانٍ، IP66، ضمان 5 سنوات (10 اختياري)، حتى 6 على التوازي`,en:`${kw} kW three-phase hybrid for high-voltage batteries (135–800 V, 33 A), PV up to 1000 V, fanless, 1.5× for 10 s, IP66, 5-year warranty (10 optional), up to 6 in parallel`},
   specs:{itype:"hybrid",kw,phase:"3",mppt:2,pvVmax:1000,battV:400,batA:33,eff,comm:["RS485","CAN","WiFi"],ip:"IP66"}})),
 {cat:"battery",brand:"AlpSolarr",model:"LIVO-Y",ds:"",src:"catalog",
   note:{ar:"5.12 كيلوواط ساعة 51.2 فولت جدارية، 6000 دورة عند 90% DoD حتى 70% من السعة، شحن من 0 إلى 50°م وتفريغ من −15 إلى 55°م، IP65 (داخلي/خارجي)، حتى 16 على التوازي، ضمان 5 سنوات (10 اختياري)، UN38.3",en:"5.12 kWh 51.2 V wall-mounted, 6000 cycles at 90% DoD to 70% EOL, charge 0–50 °C / discharge −15–55 °C, IP65 (indoor/outdoor), up to 16 in parallel, 5-year warranty (10 optional), UN38.3"},
   specs:{chem:"LFP",volt:51.2,ah:100,kwh:5.12,contChg:100,contDis:100,maxA:100,cycles:6000,testDoD:90,ip:"IP65",kg:45,tmin:-15,tmax:55,comm:["CAN","RS485"],cooling:"natural",parallel:16}},
 {cat:"battery",brand:"AlpSolarr",model:"LIVO-16E",ds:"",src:"catalog",
   note:{ar:"16.08 كيلوواط ساعة 51.2 فولت أرضية، 6000 دورة عند 90% DoD و0.5C حتى 80% من السعة، شحن من 0 إلى 60°م وتفريغ من −20 إلى 60°م، IP20 (داخلي)، حتى 16 على التوازي، ضمان 5 سنوات، UN38.3",en:"16.08 kWh 51.2 V floor-standing, 6000 cycles at 90% DoD, 0.5C to 80% EOL, charge 0–60 °C / discharge −20–60 °C, IP20 (indoor), up to 16 in parallel, 5-year warranty, UN38.3"},
   specs:{chem:"LFP",volt:51.2,ah:314,kwh:16.08,contChg:200,contDis:200,maxA:200,cycles:6000,testDoD:90,testC:0.5,ip:"IP20",kg:115,tmin:-20,tmax:60,comm:["CAN","RS485"],cooling:"natural",parallel:16}},
 ...[["CH510K2M001",10.24,204.8,113.2],["CH515K3M001",15.36,307.2,160.7],["CH520K4M001",20.48,409.6,208.2],["CH525K6M001",25.6,512,255.7],["CH530K7M001",30.72,614.4,303.2]]
 .map(([m,kwh,volt,kg])=>({cat:"battery",brand:"AlpSolarr",model:m,alias:`COMO-H5 ${kwh}kWh`,ds:"",src:"catalog",
   note:{ar:`بطارية جهد عالي ${kwh} كيلوواط ساعة (${volt} فولت) لعاكسات ثلاثية الطور مثل ROSA T2، 6000 دورة عند 90% DoD حتى 70% من السعة، سخّان داخلي (شحن حتى −20°م)، وحدة إطفاء داخلية، IP65، IEC 62619، ضمان 5 سنوات (10 اختياري)`,en:`${kwh} kWh high-voltage battery (${volt} V) for three-phase inverters such as ROSA T2, 6000 cycles at 90% DoD to 70% EOL, built-in heater (charges down to −20 °C), built-in fire module, IP65, IEC 62619, 5-year warranty (10 optional)`},
   specs:{chem:"LFP",volt,ah:50,kwh,contChg:50,contDis:50,maxA:50,cycles:6000,testDoD:90,ip:"IP65",kg,tmin:-20,tmax:55,comm:["CAN","RS485"],cooling:"natural",parallel:12}}))
);

// SOFAR — official catalogue V5.5 (2024-09, AU edition). Residential hybrids + on-grid; C&I (25 kW+) left out
CONFIG.library.push(
 ...[["HYD 5KTL-3PH",5,25,98,33],["HYD 6KTL-3PH",6,25,98,33],["HYD 8KTL-3PH",8,25,98,33],["HYD 10KTL-3PH",10,50,98.2,37],["HYD 15KTL-3PH",15,50,98.2,37],["HYD 20KTL-3PH",20,50,98.2,37]]
 .map(([m,kw,a,eff,kg])=>({cat:"inverter",brand:"Sofar",model:m,ds:"https://www.sofarsolar.com/upload/file/20240909/1725865164760042743.pdf",src:"catalog",
   note:{ar:`هايبرد ثلاثي الطور ${kw} كيلوواط لبطاريات الجهد العالي (180–800 فولت، ${a} أمبير${a>25?' على مدخلين':''})، ألواح حتى 1000 فولت، 2 MPPT، ذروة 1.5× لمدة 60 ثانية، يتحمّل أحمال غير متوازنة، تحويل أقل من 10 ملي ثانية، IP65، يعمل من −30 إلى 60°م، كفاءة ${eff}%`,en:`${kw} kW three-phase hybrid for high-voltage batteries (180–800 V, ${a} A${a>25?' over two inputs':''}), PV up to 1000 V, 2 MPPT, 1.5× peak for 60 s, unbalanced loads supported, <10 ms switch-over, IP65, −30 to 60 °C, ${eff}% efficiency`},
   specs:{itype:"hybrid",kw,phase:"3",mppt:2,pvVmax:1000,battV:400,batA:a,eff,comm:["RS485","CAN","WiFi","Bluetooth"],ip:"IP65",kg}})),
 ...[["ESI 5K-S1",5],["ESI 6K-S1",6]].map(([m,kw])=>({cat:"inverter",brand:"Sofar",model:m,ds:"https://www.sofarsolar.com/upload/file/20240909/1725865164760042743.pdf",src:"catalog",
   note:{ar:`نظام تخزين متكامل أحادي الطور ${kw} كيلوواط: وحدة عاكس + 1 إلى 6 وحدات بطارية BTS 5K (5.12–30.72 كيلوواط ساعة، 400 فولت، 20 أمبير)، ألواح حتى 550 فولت، 2 MPPT، ذروة 1.5× لمدة 60 ثانية، تحويل 10 ملي ثانية، IP65، IEC 62619 للبطارية`,en:`${kw} kW single-phase all-in-one ESS: inverter module + 1–6 BTS 5K battery modules (5.12–30.72 kWh, 400 V, 20 A), PV up to 550 V, 2 MPPT, 1.5× peak for 60 s, 10 ms switch-over, IP65, battery IEC 62619`},
   specs:{itype:"hybrid",kw,phase:"1",mppt:2,pvVmax:550,battV:400,batA:20,comm:["RS485","CAN","WiFi"],ip:"IP65",kg:22.5}})),
 ...[["3KTLM-G3",3,2,98.2,9.2],["3.6KTLM-G3",3.68,2,98.2,9.2],["4KTLM-G3",4,2,98.2,9.2],["4.6KTLM-G3",4.6,2,98.2,9.2],["5KTLM-G3-A",5,2,98.4,10],["6KTLM-G3",6,2,98.4,10],
     ["7KTLM-G3",7,3,98.1,17.5],["8KTLM-G3",8,3,98.1,17.5],["9KTLM-G3",9,3,98.1,17.5],["10KTLM-G3",10,3,98.1,18.5],["10.5KTLM-G3",10.5,3,98.1,18.5]]
 .map(([m,kw,mppt,eff,kg])=>({cat:"inverter",brand:"Sofar",model:"SOFAR "+m,alias:m,ds:"https://www.sofarsolar.com/upload/file/20240909/1725865164760042743.pdf",src:"catalog",
   note:{ar:`أون كريد أحادي الطور ${kw} كيلوواط (بدون بطارية)، ${mppt} MPPT، ألواح حتى 600 فولت، كفاءة ${eff}%، IP65، تبريد طبيعي`,en:`${kw} kW single-phase on-grid (no battery), ${mppt} MPPT, PV up to 600 V, ${eff}% efficiency, IP65, natural cooling`},
   specs:{itype:"ongrid",kw,phase:"1",mppt,pvVmax:600,eff,comm:["RS485","WiFi"],ip:"IP65",kg}})),
 ...[["3.3KTLX-G3",3,98.4,17],["4.4KTLX-G3",4,98.4,17],["5KTLX-G3-A",5,98.4,17],["6.6KTLX-G3",6,98.4,17],["8.8KTLX-G3-A",8,98.5,18],["10KTLX-G3-A",10,98.5,18],["11KTLX-G3-A",10,98.5,18],["12KTLX-G3",12,98.5,18],
     ["15KTLX-G3-A",15,98.6,null],["17KTLX-G3",17,98.6,null],["20KTLX-G3-A",20,98.6,null],["22KTLX-G3",22,98.6,null],["24KTLX-G3-A",24,98.6,null]]
 .map(([m,kw,eff,kg])=>({cat:"inverter",brand:"Sofar",model:"SOFAR "+m,alias:m,ds:"https://www.sofarsolar.com/upload/file/20240909/1725865164760042743.pdf",src:"catalog",
   note:{ar:`أون كريد ثلاثي الطور ${kw} كيلوواط (بدون بطارية)، 2 MPPT، ألواح حتى 1100 فولت، كفاءة ${eff}%، IP65`,en:`${kw} kW three-phase on-grid (no battery), 2 MPPT, PV up to 1100 V, ${eff}% efficiency, IP65`},
   specs:{itype:"ongrid",kw,phase:"3",mppt:2,pvVmax:1100,eff,comm:["RS485","WiFi"],ip:"IP65",...(kg?{kg}:{})}}))
);

// SOFAR low-voltage (48 V) range — official datasheets from sofarsolar.com download center (en-INT)
CONFIG.library.push(
 ...[["HYD-3K-LS1-PRO",3,175,75],["HYD-3.6K-LS1-PRO",3.6,175,90],["HYD-4K-LS1-PRO",4,175,100],["HYD-4.6K-LS1-PRO",4.6,175,115],["HYD-5K-LS1-PRO",5,175,125],
     ["HYD-6K-LS1-PRO",6,190,150],["HYD-7K-LS1-PRO",7,190,175],["HYD-7.6K-LS1-PRO",7.6,190,190],["HYD-8K-LS1-PRO",8,190,190]]
 .map(([m,kw,chg,dis])=>({cat:"inverter",brand:"Sofar",model:m,ds:"https://www.sofarsolar.com/upload/file/20260825/1787618291422019291.pdf",
   note:{ar:`هايبرد أحادي الطور ${kw} كيلوواط على بطارية 48 فولت، شحن حتى ${chg} أمبير وتفريغ حتى ${dis} أمبير، 2 MPPT وألواح حتى 500 فولت، ضعف القدرة لمدة 10 ثوانٍ، تحويل 4 ملي ثانية، مخرج حمل ذكي/مولّدة، IP66، يعمل حتى 60°م ويخفّض فوق 50°م`,en:`${kw} kW single-phase hybrid on a 48 V battery, up to ${chg} A charge / ${dis} A discharge, 2 MPPT, PV up to 500 V, 2× power for 10 s, 4 ms switch-over, smart-load/generator port, IP66, runs to 60 °C (derates above 50 °C)`},
   specs:{itype:"hybrid",kw,phase:"1",mppt:2,pvVmax:500,battV:48,batA:chg,eff:97.6,comm:["RS485","CAN","Bluetooth","WiFi"],ip:"IP66",kg:24}})),
 ...[["HYD-10K-LS1",10,210],["HYD-12K-LS1",12,250]].map(([m,kw,a])=>({cat:"inverter",brand:"Sofar",model:m,ds:"https://www.sofarsolar.com/upload/file/20260509/1778291276928095324.pdf",
   note:{ar:`هايبرد أحادي الطور ${kw} كيلوواط على بطارية 48 فولت، شحن/تفريغ حتى ${a} أمبير، 2 MPPT وألواح حتى 550 فولت، ضعف القدرة لمدة 10 ثوانٍ، تحويل 4 ملي ثانية، IP66، يعمل حتى 60°م ويخفّض فوق 45°م`,en:`${kw} kW single-phase hybrid on a 48 V battery, up to ${a} A charge/discharge, 2 MPPT, PV up to 550 V, 2× power for 10 s, 4 ms switch-over, IP66, runs to 60 °C (derates above 45 °C)`},
   specs:{itype:"hybrid",kw,phase:"1",mppt:2,pvVmax:550,battV:48,batA:a,eff:97.6,comm:["RS485","CAN","WiFi"],ip:"IP66",kg:30}})),
 ...[["HYD-5K-LT1",5,240,120],["HYD-6K-LT1",6,240,135],["HYD-6.5K-LT1",6.5,240,145],["HYD-8K-LT1",8,240,190],["HYD-9.9K-LT1-A",9.9,240,205],["HYD-10K-LT1",10,240,210],["HYD-12K-LT1",12,240,240],["HYD-15K-LT1",15,350,300],["HYD-20K-LT1",20,350,350]]
 .map(([m,kw,chg,dis])=>({cat:"inverter",brand:"Sofar",model:m,ds:"https://www.sofarsolar.com/upload/file/20260803/1785747208523002883.pdf",
   note:{ar:`هايبرد ثلاثي الطور ${kw} كيلوواط على بطارية 48 فولت (جهد منخفض)، شحن حتى ${chg} أمبير وتفريغ حتى ${dis} أمبير، 2 MPPT وألواح حتى 1000 فولت، ضعف القدرة لمدة 10 ثوانٍ، تحويل 4 ملي ثانية، IP66، يعمل حتى 60°م ويخفّض فوق 45°م`,en:`${kw} kW three-phase hybrid on a 48 V (low-voltage) battery, up to ${chg} A charge / ${dis} A discharge, 2 MPPT, PV up to 1000 V, 2× power for 10 s, 4 ms switch-over, IP66, runs to 60 °C (derates above 45 °C)`},
   specs:{itype:"hybrid",kw,phase:"3",mppt:2,pvVmax:1000,battV:48,batA:chg,eff:97.6,comm:["RS485","CAN","WiFi"],ip:"IP66",kg:52}})),
 {cat:"battery",brand:"Sofar",model:"SF-5KWH-L1",ds:"https://www.sofarsolar.com/upload/file/20260813/1786608830885005444.pdf",
   note:{ar:"5.12 كيلوواط ساعة 51.2 فولت (رف/جداري/أرضي)، 6000 دورة أو أكثر عند 90% DoD و0.2C، شحن/تفريغ 50 أمبير (تفريغ أقصى 100)، شحن من 0 إلى 55°م وتفريغ من −20 إلى 60°م، IP20، حتى 16 على التوازي",en:"5.12 kWh 51.2 V (rack/wall/floor), ≥6000 cycles at 90% DoD and 0.2C, 50 A charge/discharge (100 A max discharge), charge 0–55 °C / discharge −20–60 °C, IP20, up to 16 in parallel"},
   specs:{chem:"LFP",volt:51.2,ah:100,kwh:5.12,dod:90,contChg:50,contDis:50,maxA:100,cycles:6000,testDoD:90,testC:0.2,ip:"IP20",kg:45,tmin:-20,tmax:60,comm:["CAN","RS485"],cooling:"natural",parallel:16}},
 {cat:"battery",brand:"Sofar",model:"SF-16KWH-L1-PLUS",ds:"https://www.sofarsolar.com/upload/file/20260915/1789438583146054936.pdf",
   note:{ar:"16 كيلوواط ساعة 51.2 فولت (أرضي على عجلات أو جداري)، 8000 دورة عند 90% DoD و0.2C، شحن/تفريغ 150 أمبير (تفريغ أقصى 200)، شحن من 0 إلى 55°م وتفريغ من −20 إلى 60°م، IP65، حتى 16 على التوازي، ضمان 10 سنوات. يوجد إصدار بشاشة LCD",en:"16 kWh 51.2 V (floor on casters or wall), 8000 cycles at 90% DoD and 0.2C, 150 A charge/discharge (200 A max discharge), charge 0–55 °C / discharge −20–60 °C, IP65, up to 16 in parallel, 10-year warranty. Also available with an LCD"},
   specs:{chem:"LFP",volt:51.2,ah:314,kwh:16,dod:90,contChg:150,contDis:150,maxA:200,cycles:8000,testDoD:90,testC:0.2,ip:"IP65",kg:115,tmin:-20,tmax:60,comm:["CAN","RS485"],cooling:"natural",parallel:16}}
);

// Better Energy ELESHELL16K — official datasheet (bettenergy.com)
CONFIG.library.push({cat:"battery",brand:"Better Energy",model:"ELESHELL16K",alias:"ELESHELL-16K",ds:"https://www.bettenergy.com/wp-content/uploads/2024/10/ELESHELL-16K.pdf",
  note:{ar:"16.08 كيلوواط ساعة 51.2 فولت (314 أمبير ساعة)، أكثر من 8000 دورة عند 80% DoD، شحن/تفريغ مستمر 200 أمبير (10.24 كيلوواط)، تعمل من 0 إلى 50°م، IP54، جداري أو أرضي، حتى 16 على التوازي، ضمان 5/10 سنوات، الشهادات: IEC 62619 وUN38.3 وCE-EMC",en:"16.08 kWh 51.2 V (314 Ah), >8000 cycles at 80% DoD, 200 A continuous charge/discharge (10.24 kW), operates 0–50 °C, IP54, wall or floor, up to 16 in parallel, 5/10-year warranty, certs: IEC 62619, UN38.3, CE-EMC"},
  specs:{chem:"LFP",volt:51.2,ah:314,kwh:16.08,contChg:200,contDis:200,maxA:200,cycles:8000,testDoD:80,ip:"IP54",kg:121,tmin:0,tmax:50,comm:["RS232","RS485","CAN"],parallel:16}});

// Jinko Tiger Neo 66HL4M-BDV 625–650 W — official datasheet JKM625-650N-66HL4M-BDV-Z1-EU (jinkosolar.eu)
CONFIG.library.push(...[[625,23.14,49.28,16.14],[630,23.32,49.48,16.20],[635,23.51,49.68,16.26],[640,23.69,49.88,16.32],[645,23.88,50.08,16.38],[650,24.06,50.28,16.44]]
 .map(([w,eff,voc,isc])=>({cat:"panel",brand:"Jinko",model:`JKM${w}N-66HL4M-BDV`,alias:`Tiger Neo ${w}`,ds:"https://jinkosolar.eu/wp-content/uploads/2024/10/JKM625-650N-66HL4M-BDV-Z1-EU.pdf",
  note:{ar:"Tiger Neo لوح N-type TOPCon ثنائي الوجه (زجاج-زجاج 2+2 ملم) · 132 خلية · معامل حرارة −0.29%/°م · 2382×1134×30 ملم · 1500 فولت · يعمل من −40 إلى 70°م · ضمان المنتج 12 سنة والقدرة 30 سنة (≥87.4%) · الموديلات من 625 إلى 650 واط",
        en:"Tiger Neo N-type TOPCon bifacial (2+2 mm glass-glass) · 132 cells · −0.29 %/°C · 2382×1134×30 mm · 1500 V · −40 to 70 °C · 12-year product, 30-year power warranty (≥87.4%) · 625–650 W models"},
  specs:{watt:w,cell:"topcon",voc,isc,eff,ip:"IP68",kg:32.4}})));

// LONGi Hi-MO X10 LR8-66HVD 640–670 W — datasheet LR8-66HVD 640~670M (BGV03 20260127), via cdn.enfsolar.com
CONFIG.library.push(...[[640,23.69,49.52,16.38],[645,23.88,49.62,16.46],[650,24.06,49.72,16.54],[655,24.25,49.82,16.62],[660,24.43,49.92,16.70],[665,24.62,50.02,16.78],[670,24.80,50.12,16.86]]
 .map(([w,eff,voc,isc])=>({cat:"panel",brand:"Longi",model:`LR8-66HVD-${w}M`,alias:`Hi-MO X10 ${w}`,ds:"https://cdn.enfsolar.com/z/pp/2026/4/71uvt57p0ct63xch/lr8-66hvd-1.pdf",
  note:{ar:"لوح N-type بتقنية HPBC 2.0 (خلايا خلفية التلامس BC) ثنائي الوجه (زجاج-زجاج 2+2 ملم، ثنائية الوجه 75±5%) · 132 خلية · معامل حرارة −0.26%/°م · 2382×1134×30 ملم · 1500 فولت · يعمل من −40 إلى 85°م · تحمّل أفضل للتظليل الجزئي · ضمان المنتج 15 سنة والقدرة 30 سنة (88.85%) · الموديلات من 640 إلى 670 واط",
        en:"N-type HPBC 2.0 back-contact (BC) bifacial (2+2 mm glass-glass, 75±5% bifaciality) · 132 cells · −0.26 %/°C · 2382×1134×30 mm · 1500 V · −40 to 85 °C · better partial-shading tolerance · 15-year product, 30-year power warranty (88.85%) · 640–670 W models"},
  specs:{watt:w,cell:"bc",voc,isc,eff,ip:"IP68",kg:32.5}})));

// LONGi Hi-MO X10 Guardian LR8-66HVDF 640–665 W (anti-dust frame) — datasheet LR8-66HVDF 640~665M (BGV01 20250821), via solaris.green
CONFIG.library.push(...[[640,23.69,49.52,16.38],[645,23.88,49.62,16.46],[650,24.06,49.72,16.54],[655,24.25,49.82,16.62],[660,24.43,49.92,16.70],[665,24.62,50.02,16.78]]
 .map(([w,eff,voc,isc])=>({cat:"panel",brand:"Longi",model:`LR8-66HVDF-${w}M`,alias:`Hi-MO X10 Guardian ${w}`,ds:"https://solaris.green/images/uploaded/Longi%20Bifacial%20LR8-66HVDF-655M%C2%A0HiMo%20X10%20Guardian.pdf",
  note:{ar:"Hi-MO X10 Guardian: نفس لوح LR8-66HVD مع إطار مضاد للغبار ببراءة اختراع يقلل تراكم الغبار على اللوح · N-type بتقنية HPBC 2.0 (خلايا خلفية التلامس BC) ثنائي الوجه (زجاج-زجاج 2+2 ملم، ثنائية الوجه 75±5%) · 132 خلية · معامل حرارة −0.26%/°م · 2382×1134×30 ملم · 1500 فولت · يعمل من −40 إلى 85°م · ضمان المنتج 15 سنة والقدرة 30 سنة (88.85%) · الموديلات من 640 إلى 665 واط",
        en:"Hi-MO X10 Guardian: the LR8-66HVD with a patented anti-dust frame that reduces dust build-up · N-type HPBC 2.0 back-contact (BC) bifacial (2+2 mm glass-glass, 75±5% bifaciality) · 132 cells · −0.26 %/°C · 2382×1134×30 mm · 1500 V · −40 to 85 °C · 15-year product, 30-year power warranty (88.85%) · 640–665 W models"},
  specs:{watt:w,cell:"bc",voc,isc,eff,ip:"IP68",kg:33.5}})));

// AIKO Stellar 1N+66 Dual-Glass 635–665 W (AIKO-Axxx-GRH66Dw) — datasheet DSDr 2410 V1.2 (via vicoexport.com); range, warranty and -0.26 %/°C confirmed on aikosolar.com
CONFIG.library.push(...[[635,23.5,49.00,16.41],[640,23.7,49.10,16.48],[645,23.9,49.20,16.55],[650,24.1,49.30,16.62],[655,24.2,49.40,16.69],[660,24.4,49.50,16.76],[665,24.6,49.60,16.83]]
 .map(([w,eff,voc,isc])=>({cat:"panel",brand:"AIKO",model:`AIKO-A${w}-GRH66Dw`,alias:`Stellar 1N+66 ${w}`,ds:"https://www.vicoexport.com/wp-content/uploads/2025/12/Stellar-1NPlus66_AIKO-A-GRH66Dw-635-665W_2382x1134x30mm_DSDr_2410_V1.2_Vico_Expor_Solar_Energy.pdf",
  note:{ar:"Stellar 1N+66 لوح N-type بخلايا ABC (كل التلامسات في الخلف BC) ثنائي الوجه (زجاج-زجاج 2+2 ملم، ثنائية الوجه 70±5%) · 132 خلية · معامل حرارة −0.26%/°م · 2382×1134×30 ملم · 1500 فولت · يعمل من −40 إلى 85°م · مقاومة الحريق Class A · ضمان المنتج 15 سنة والقدرة 30 سنة (88.85%) · الموديلات من 635 إلى 665 واط",
        en:"Stellar 1N+66 N-type ABC all-back-contact (BC) bifacial (2+2 mm glass-glass, 70±5% bifaciality) · 132 cells · −0.26 %/°C · 2382×1134×30 mm · 1500 V · −40 to 85 °C · fire class A · 15-year product, 30-year power warranty (88.85%) · 635–665 W models"},
  specs:{watt:w,cell:"bc",voc,isc,eff,ip:"IP68",kg:33.5}})));

// Google Analytics 4 measurement ID (looks like "G-XXXXXXXXXX"). Leave empty to turn Google Analytics off.
CONFIG.gaId = "G-76H3GGE9BH";
CONFIG.riyada = { ar:"المصدر: متجر طاقة الريادة (riyadaenergy.iq) نقلاً عن ورقة بيانات الشركة", en:"Source: Riyada Energy (riyadaenergy.iq), citing the manufacturer's datasheet" };
CONFIG.library.push(
 { cat:"battery", brand:"Deye", model:"SE-F16-C", ds:"https://prosunenergy.com/wp-content/uploads/2026/04/Deye-SE-F16-Battery-User-Manual.pdf",
   note:{ ar:"ليثيوم LFP · بطارية 48 فولت 16 كيلوواط ساعة بشاشة LCD (≈14.4 مفيدة) · شحن مستمر 160 أمبير وتفريغ 230 أمبير (≈11.8 كيلوواط) وذروة 280 أمبير لمدة 10 ثوانٍ · 6000 دورة حتى 70% · IP21 للداخل فقط · جدارية/أرضية/مكدسة بعجلات اختيارية · حتى 32 على التوازي (64 مع CAN-Box) · ضمان 5 أو 10 سنوات حسب المنطقة وبحد 25 ميغاواط ساعة · UN38.3 وMSDS وCE وCB · "+CONFIG.riyada.ar,
         en:"LFP · 48 V 16 kWh battery with LCD (≈14.4 kWh usable) · 160 A continuous charge, 230 A discharge (≈11.8 kW), 280 A peak for 10 s · 6000 cycles to 70% · IP21 indoor only · wall/floor/stacked, optional wheels · up to 32 in parallel (64 with CAN-Box) · 5 or 10-year warranty by region, capped at 25 MWh · UN38.3, MSDS, CE, CB · "+CONFIG.riyada.en },
   specs:{ chem:"LFP", volt:51.2, ah:314, kwh:16, usable:14.4, contChg:160, contDis:230, maxA:230, peakA:280, peakSec:10, cycles:6000, ip:"IP21", kg:109, tmin:-20, tmax:55, comm:["CAN","RS485","Bluetooth"], cooling:"natural", parallel:32 } },
 { cat:"battery", brand:"Deye", model:"SE-F5", ds:"https://deye.com/wp-content/uploads/2026/09/deye-ess-user-manual-se-f5-euen-v10-_20260128.pdf",
   note:{ ar:"ليثيوم LFP · بطارية 48 فولت 5.12 كيلوواط ساعة جدارية/أرضية/مكدسة · عمق تفريغ 80% · شحن 50 أمبير موصى/100 أقصى وتفريغ 50/120 أمبير، ذروة 120/150 أمبير لمدة 10 ثوانٍ · 6000 دورة حتى 70% · IP21 للداخل فقط · تبريد طبيعي بدون مروحة · حتى 32 على التوازي (64 مع CAN-Box) · ضمان 5 سنوات / 8 ميغاواط ساعة · UN38.3 وMSDS وCE وCB · "+CONFIG.riyada.ar,
         en:"LFP · 48 V 5.12 kWh wall/floor/stacked battery · 80% DoD · charge 50 A recommended / 100 A max, discharge 50 / 120 A, peak 120 / 150 A for 10 s · 6000 cycles to 70% · IP21 indoor only · fanless · up to 32 in parallel (64 with CAN-Box) · 5-year / 8 MWh warranty · UN38.3, MSDS, CE, CB · "+CONFIG.riyada.en },
   specs:{ chem:"LFP", volt:51.2, ah:100, kwh:5.12, dod:80, contChg:50, contDis:50, maxA:120, peakA:150, peakSec:10, cycles:6000, ip:"IP21", kg:41, tmin:-20, tmax:55, comm:["CAN","RS485","Bluetooth"], cooling:"natural", parallel:32 } });
CONFIG.library.push(...[[5,120,8000],[6,135,9600],[8,190,12800],[10,210,16000]].map(([kw,a,pv]) => ({
  cat:"inverter", brand:"Deye", model:`SUN-${kw}K-SG05LP1-EU`, ds:"https://www.deyeinverter.com/deyeinverter/2026/09/12/BDatasheetSUN-36-10K-SG05LP1-EU-AM2-P20260911en.pdf",
  note:{ ar:`هجين أحادي الطور ${kw} كيلوواط لبطاريات 48 فولت (40–60 فولت) · شحن/تفريغ حتى ${a} أمبير · ألواح حتى ${pv} واط · ذروة 200% لمدة 10 ثوانٍ · حرارة تشغيل −40…60°م (تخفيض فوق 45°م) · شاشة لمس ملونة · حتى 16 على التوازي · IP65 · ضمان 5 سنوات (حتى 10 حسب البلد) · `+CONFIG.riyada.ar,
        en:`Single-phase ${kw} kW hybrid for 48 V batteries (40–60 V) · up to ${a} A charge/discharge · up to ${pv} W PV · 200% surge for 10 s · −40…60 °C (derating above 45 °C) · colour touchscreen · up to 16 in parallel · IP65 · 5-year warranty (up to 10 by country) · `+CONFIG.riyada.en },
  specs:{ itype:"hybrid", phase:"1", kw, mppt:2, pvVmax:500, battV:48, eff:97.6, comm:["CAN","RS485","WiFi"], ip:"IP65", kg:24.9 } })));
CONFIG.library.push(...[[3,70,1],[3.6,90,1],[4,95,1],[5,120,2],[6,135,2],[6.6,140,2]].map(([kw,a,mppt]) => ({
  cat:"inverter", brand:"Deye", model:`SUN-${kw}K-OG03LP1-EU`, ds:"https://www.deyeinverter.com/deyeinverter/2026/09/18/BDatasheetSUN-3-88K-OG03LP1-EU-AM220260918en.pdf",
  note:{ ar:`منفصل (أوف-كرد) أحادي الطور ${kw} كيلوواط لبطاريات 48 فولت ليثيوم أو رصاص · شحن/تفريغ حتى ${a} أمبير · ${mppt} MPPT وجهد ألواح 150–425 فولت · ذروة 200% لمدة 10 ثوانٍ · تحويل 4 ملي ثانية · دخل شبكة ومولدة · حتى 16 على التوازي · وزن 8.6 كغم فقط · IP65 · −40…60°م · ضمان 5 سنوات · `+CONFIG.riyada.ar,
        en:`Single-phase ${kw} kW off-grid inverter for 48 V lithium or lead-acid · up to ${a} A charge/discharge · ${mppt} MPPT, 150–425 V PV · 200% surge for 10 s · 4 ms transfer · grid + generator input · up to 16 in parallel · only 8.6 kg · IP65 · −40…60 °C · 5-year warranty · `+CONFIG.riyada.en },
  specs:{ itype:"offgrid", phase:"1", kw, mppt, pvVmax:500, battV:48, eff:97.6, comm:["CAN","RS485","WiFi","Bluetooth"], ip:"IP65", kg:8.6 } })));
CONFIG.library.push(...[[3,75],[3.7,75],[4,75],[5,120],[6,120]].map(([kw,a]) => ({
  cat:"inverter", brand:"Solax", model:`X1-HYB-${kw.toFixed(1)}-LV`, ds:"https://cdn.sanity.io/files/srx4zst0/production/c1a6ab925f34f92f2c3df61d2fe49bc1d999ce91.pdf",
  note:{ ar:`هجين أحادي الطور ${kw} كيلوواط لبطاريات 48 فولت ليثيوم أو رصاص (40–60 فولت) · شحن/تفريغ حتى ${a} أمبير · 2 MPPT وجهد ألواح حتى 550 فولت وتحميل ألواح 200% · ذروة 200% لمدة 10 ثوانٍ · تحويل أقل من 4 ملي ثانية · حتى 3 على التوازي · حرارة −25…60°م (تخفيض فوق 45°م) · IP65 · IEC 62109-1/-2 وIEC 61727 وIEC 62116 · ورقة Solax الرسمية V2.1 من متجر طاقة الريادة`,
        en:`Single-phase ${kw} kW hybrid for 48 V lithium or lead-acid (40–60 V) · up to ${a} A charge/discharge · 2 MPPT, up to 550 V PV, 200% PV oversizing · 200% surge for 10 s · <4 ms switch-over · up to 3 in parallel · −25…60 °C (derating above 45 °C) · IP65 · IEC 62109-1/-2, IEC 61727, IEC 62116 · official Solax sheet V2.1 via Riyada Energy` },
  specs:{ itype:"hybrid", phase:"1", kw, mppt:2, pvVmax:550, battV:48, eff:97.6, comm:["CAN","RS485"], ip:"IP65", kg:a===120?17.3:16.5 } })));
CONFIG.library.push(
 ...[[615,22.0,56.69,13.68],[635,22.72,57.21,13.92]].map(([w,eff,voc,isc]) => ({ cat:"panel", brand:"Jinko", model:`JKM${w}N-78HL4-BDV`, ds:"https://jinkosolarcdn.shwebspace.com/uploads/JKM615-635N-78HL4-BDV-F8-EN.pdf",
   note:{ ar:"Tiger Neo لوح N-type TOPCon ثنائي الوجه (زجاج-زجاج) · 156 خلية · معامل حرارة −0.29%/°م · 2465×1134×30 ملم · 1500 فولت · ضمان المنتج 12 سنة والقدرة 30 سنة (≥87.4%) · الموديلات من 615 إلى 635 واط · "+CONFIG.riyada.ar,
         en:"Tiger Neo N-type TOPCon bifacial (glass-glass) · 156 cells · −0.29 %/°C · 2465×1134×30 mm · 1500 V · 12-year product, 30-year power warranty (≥87.4%) · 615–635 W models · "+CONFIG.riyada.en },
   specs:{ watt:w, cell:"topcon", voc, isc, eff, ip:"IP68", kg:34 } })),
 ...[[640,23.7,53.7,15.13],[670,24.8,54.3,15.6]].map(([w,eff,voc,isc]) => ({ cat:"panel", brand:"Longi", model:`LR7-72HVH-${w}M`, ds:"https://solar-distribution.baywa-re.pl/out/media/LR7-72HVH_Explorer_PL_LR7-72HVH_640-670M_karta.pdf",
   note:{ ar:"Hi-MO X10 لوح بخلايا خلفية التلامس HPBC 2.0 (Back Contact) · 144 نصف خلية · معامل حرارة −0.26%/°م (الأفضل في الحر) · 2382×1134×30 ملم · 1500 فولت · ضمان المنتج 15 سنة والقدرة 30 سنة (≥88.85%) · الموديلات من 640 إلى 670 واط · "+CONFIG.riyada.ar,
         en:"Hi-MO X10 HPBC 2.0 back-contact panel · 144 half-cells · −0.26 %/°C (better in heat) · 2382×1134×30 mm · 1500 V · 15-year product, 30-year power warranty (≥88.85%) · 640–670 W models · "+CONFIG.riyada.en },
   specs:{ watt:w, cell:"bc", voc, isc, eff, ip:"IP68", kg:28.5 } })),
 { cat:"panel", brand:"Philadelphia Solar", model:"PS-MNB144(HCBF)-600W", ds:"https://philadelphia-solar.com/wp-content/uploads/2026/04/Datasheet-PS-MNB144HCBF-580W-600W-.pdf",
   note:{ ar:"Nexus لوح N-type أحادي البلورة ثنائي الوجه · 144 نصف خلية 16BB · معامل حرارة −0.29%/°م · 2278×1134×35 ملم · 1500 فولت · اختبارات الغبار والرمل والملح والأمونيا وPID · IEC 61215/61730 وUL 61215/61730 · ضمان المنتج 12 سنة والقدرة 30 سنة (≥87.4%) · "+CONFIG.riyada.ar,
         en:"Nexus N-type mono bifacial · 144 half-cut cells, 16BB · −0.29 %/°C · 2278×1134×35 mm · 1500 V · dust & sand, salt mist, ammonia and PID tested · IEC 61215/61730, UL 61215/61730 · 12-year product, 30-year power warranty (≥87.4%) · "+CONFIG.riyada.en },
   specs:{ watt:600, voc:52.21, isc:14.26, eff:23.23, ip:"IP68", kg:29 } });
// LVTOPSUN products sold in Iraq by Gulf Link (from the distributor's product photos). Batteries: official LVTOPSUN catalogue
// (July 2025); LVTS-512392 is not in the catalogue, so its values come from the distributor's photo. Inverters: photo values only.
CONFIG.lvtsDs = "https://file.globalso.com/file_manage/3169/20250709/lvtopsun_product_catalog.pdf";
CONFIG.library.push(...[
  ["LVTS-512100-NS", "بطارية 48 فولت رفّية أو جدارية بدون شاشة (مؤشرات LED) · 5.12 كيلوواط ساعة · شحن 50 أمبير وتفريغ 100 أمبير · 6000 دورة عند تفريغ 90% وتيار 0.5C حتى 60% · حرارة −20…60°م · IP20 · حتى 15 على التوازي · ضمان 5 سنوات",
     "48 V rack or wall battery without screen (LED indicators) · 5.12 kWh · 50 A charge, 100 A discharge · 6000 cycles at 90% DoD, 0.5C, to 60% · −20…60 °C · IP20 · up to 15 in parallel · 5-year warranty",
   { volt:51.2, ah:100, kwh:5.12, dod:90, contChg:50, contDis:100, maxA:100, cycles:6000, testDoD:90, testC:0.5, ip:"IP20", kg:47.3, tmin:-20, tmax:60, comm:["CAN","RS485","RS232"], parallel:15 }],
  ["LVTS-512100-G3", "بطارية 48 فولت جدارية/أرضية بشاشة لمس ملونة · 5.12 كيلوواط ساعة · شحن 50 أمبير وتفريغ 100 أمبير (1C) · 6000 دورة عند تفريغ 90% وتيار 0.5C حتى 60% · حرارة −20…60°م · IP20 · حتى 15 على التوازي (76.8 كيلوواط ساعة) · ضمان 5 سنوات · CE وUN38.3",
     "48 V wall/floor battery with colour touchscreen · 5.12 kWh · 50 A charge, 100 A (1C) discharge · 6000 cycles at 90% DoD, 0.5C, to 60% · −20…60 °C · IP20 · up to 15 in parallel (76.8 kWh) · 5-year warranty · CE, UN38.3",
   { volt:51.2, ah:100, kwh:5.12, dod:90, contChg:50, contDis:100, maxA:100, cycles:6000, testDoD:90, testC:0.5, ip:"IP20", kg:47.3, tmin:-20, tmax:60, comm:["CAN","RS485","RS232"], parallel:15 }],
  ["LVTS-512314-G4", "بطارية 48 فولت أرضية بعجلات بخلايا 314 أمبير-ساعة · 16.07 كيلوواط ساعة · IP65 · شحن 150 أمبير وتفريغ 200 أمبير · 8000 دورة عند تفريغ 90% وتيار 0.5C حتى 60% · جهاز إطفاء حريق تلقائي وبلوتوث وواي فاي · حرارة −20…60°م · حتى 63 على التوازي · ضمان 10 سنوات",
     "48 V floor battery on wheels with 314 Ah cells · 16.07 kWh · IP65 · 150 A charge, 200 A discharge · 8000 cycles at 90% DoD, 0.5C, to 60% · automatic fire extinguisher, Bluetooth and Wi-Fi · −20…60 °C · up to 63 in parallel · 10-year warranty",
   { volt:51.2, ah:314, kwh:16.07, dod:90, contChg:150, contDis:200, maxA:200, cycles:8000, testDoD:90, testC:0.5, ip:"IP65", kg:120, tmin:-20, tmax:60, comm:["CAN","RS485","RS232","Bluetooth","WiFi"], fire:"aerosol", parallel:63 }],
  ["LVTS-512628", "بطارية 48 فولت أرضية كبيرة بعجلات · 32 كيلوواط ساعة (628 أمبير-ساعة) · شحن 150 أمبير وتفريغ 200 أمبير (10.24 كيلوواط) · شحن 0…55°م وتفريغ −20…55°م · 8000 دورة عند تفريغ 90% وتيار 0.5C حتى 60% · شاشة لمس ملونة · IP20 · حتى 63 على التوازي · ضمان 5 سنوات · CE وUN38.3",
     "Large 48 V floor battery on wheels · 32 kWh (628 Ah) · 150 A charge, 200 A discharge (10.24 kW) · charge 0…55 °C, discharge −20…55 °C · 8000 cycles at 90% DoD, 0.5C, to 60% · colour touchscreen · IP20 · up to 63 in parallel · 5-year warranty · CE, UN38.3",
   { volt:51.2, ah:628, kwh:32, dod:90, contChg:150, contDis:200, maxA:200, cycles:8000, testDoD:90, testC:0.5, ip:"IP20", kg:240, tmin:-20, tmax:55, comm:["CAN","RS485","RS232"], parallel:63 }],
  ["LVTS-256100", "بطارية 24 فولت جدارية بشاشة LCD · 2.56 كيلوواط ساعة · شحن 50 أمبير وتفريغ 100 أمبير · 6000 دورة عند تفريغ 80% وتيار 0.5C حتى 60% · حرارة −20…60°م · IP20 · حتى 2 على التوالي و4 على التوازي (20.48 كيلوواط ساعة) · ضمان 5 سنوات · CE وUN38.3",
     "24 V wall battery with LCD · 2.56 kWh · 50 A charge, 100 A discharge · 6000 cycles at 80% DoD, 0.5C, to 60% · −20…60 °C · IP20 · up to 2 in series and 4 in parallel (20.48 kWh) · 5-year warranty · CE, UN38.3",
   { volt:25.6, ah:100, kwh:2.56, dod:80, contChg:50, contDis:100, maxA:100, cycles:6000, testDoD:80, testC:0.5, ip:"IP20", kg:26, tmin:-20, tmax:60, parallel:4 }],
  ["LVTS-512392", "بطارية 48 فولت أرضية بعجلات وشاشة LCD · 20 كيلوواط ساعة (392 أمبير-ساعة) · 8000 دورة عند تفريغ 90% · IP20 · حتى 63 على التوازي (1260 كيلوواط ساعة) · ضمان 10 سنوات · غير موجودة في كتالوج LVTOPSUN: الأرقام من صورة الموزّع",
     "48 V floor battery on wheels with LCD · 20 kWh (392 Ah) · 8000 cycles at 90% DoD · IP20 · up to 63 in parallel (1260 kWh) · 10-year warranty · not in the LVTOPSUN catalogue: values from the distributor's photo",
   { volt:51.2, ah:392, kwh:20, dod:90, cycles:8000, testDoD:90, ip:"IP20", parallel:63 }, ""],
].map(([m,ar,en,sp,ds]) => ({ cat:"battery", brand:"LVTOPSUN", model:m, ds:ds===undefined?CONFIG.lvtsDs:ds, src:ds===""?"photo":"sheet",
  note:{ ar:"ليثيوم LFP · "+ar+" · يبيعها في العراق Gulf Link", en:"LFP · "+en+" · sold in Iraq by Gulf Link" }, specs:{ chem:"LFP", cooling:"natural", ...sp } })));
CONFIG.library.push(
 { cat:"inverter", brand:"LVTOPSUN", model:"LVTS-4KW-HYD", ds:"", src:"photo", note:{ ar:"هجين أحادي الطور 4 كيلوواط لبطاريات 24 فولت · موجة جيبية نقية · واي فاي وRS485 وUSB وCAN · IP21 · المواصفات من صورة الموزّع Gulf Link (لا توجد ورقة بيانات)", en:"Single-phase 4 kW hybrid for 24 V batteries · pure sine wave · Wi-Fi, RS485, USB, CAN · IP21 · specs from the Gulf Link distributor photo (no datasheet)" },
   specs:{ itype:"hybrid", phase:"1", kw:4, battV:24, comm:["CAN","RS485","WiFi"], ip:"IP21" } },
 { cat:"inverter", brand:"LVTOPSUN", model:"LVTS-6KW-HYD", ds:"", src:"photo", note:{ ar:"منفصل (أوف-كرد) أحادي الطور 6 كيلوواط لبطاريات 48 فولت · خرج 230 فولت موجة جيبية نقية · قدرة 6000 واط وذروة 12000 VA · ألواح حتى 7800 واط · زمن التحويل 4 ملي ثانية · شحن حتى 120 أمبير (ألواح + شبكة) · حتى 9 على التوازي · واي فاي · IP21 للاستعمال الداخلي · ضمان سنتين · المواصفات من صورة الموزّع Gulf Link (لا توجد ورقة بيانات)", en:"Single-phase 6 kW off-grid inverter for 48 V batteries · 230 V pure sine wave · 6000 W rated, 12000 VA peak · up to 7800 W PV · 4 ms transfer time · up to 120 A charging (PV + grid) · up to 9 in parallel · Wi-Fi · IP21 for indoor use · 2-year warranty · specs from the Gulf Link distributor photo (no datasheet)" },
   specs:{ itype:"offgrid", phase:"1", kw:6, peakKva:12, pvKw:7.8, xfer:4, parallel:9, batA:120, battV:48, comm:["WiFi"], ip:"IP21" } },
 { cat:"inverter", brand:"LVTOPSUN", model:"LVTS-12KW-HYD", ds:"", src:"photo", note:{ ar:"هجين أحادي الطور 12 كيلوواط · واي فاي وRS485 وUSB وCAN · IP20 · جهد البطارية غير مذكور · المواصفات من صورة الموزّع Gulf Link (لا توجد ورقة بيانات)", en:"Single-phase 12 kW hybrid · Wi-Fi, RS485, USB, CAN · IP20 · battery voltage not stated · specs from the Gulf Link distributor photo (no datasheet)" },
   specs:{ itype:"hybrid", phase:"1", kw:12, comm:["CAN","RS485","WiFi"], ip:"IP20" } });
CONFIG.batteryDs = { "Hithium HeroEE 16":"https://img1.wsimg.com/blobby/go/fef60632-03c9-4449-adc0-e1b5aa1ee02b/HeroEE%2016%20kWh%20Datasheet%202026.pdf" };
CONFIG.library.push(...CONFIG.awards.rows.filter(r => !CONFIG.library.some(e => e.cat==="battery" && e.brand===r.brand && String(r.model).split(/\s*\/\s*/).includes(e.model))).map(r => {
  const sp = { chem:"LFP", volt:51.2 };
  if (!/EOS15/.test(r.model)) sp.kwh = 16; else sp.kwh = 15;
  if (r.sLife === "sheet") { if (r.cyc) sp.cycles = r.cyc; if (r.dod) { sp.dod = r.dod; sp.testDoD = r.dod; } if (r.crate) sp.testC = r.crate; }
  if (r.sHeat === "sheet") { const lo = r.op ? r.op[0] : Math.min(r.ch[0], r.dis[0]), hi = r.op ? r.op[1] : Math.max(r.ch[1], r.dis[1]); sp.tmin = lo; sp.tmax = hi; }
  if (r.ip) sp.ip = r.ip;
  const certs = (r.certs || []).join(", ");
  return { cat:"battery", brand:r.brand, model:r.model, ds:CONFIG.batteryDs[r.brand+" "+r.model] || "",
    note:{ ar:`من بيانات جوائز البطاريات${certs?` · الشهادات: ${certs}`:""}${r.note?` · ${r.note.ar}`:""}`, en:`From the Battery Awards data${certs?` · certificates: ${certs}`:""}${r.note?` · ${r.note.en}`:""}` },
    specs: sp };
}));

CONFIG.guide = {
 ar:{
  title:"لا تشتري بطارية قبل أن تفهم هذه الأرقام: دليلك لشهادات ومواصفات البطاريات (Battery Certifications & Specs)",
  intro:"عندما يقول لك البائع «هذي البطارية عليها شهادات»، هل تعرف ماذا يعني ذلك؟ بعض الشهادات تعني أن البطارية اجتازت **اختبارات قاسية** لحماية بيتك من الحريق، وبعضها **مجرد ورقة شحن**. وفرق كبير بين الاثنين.",
  toc:[["certs","الشهادات (Certifications)"],["temp","الحرارة (Temperature)"],["specs","أرقام أخرى (Other specs)"],["ask","أسئلة للبائع (Questions)"]],
  s1:{ h:"كيف تقرأ هذه الأسماء؟", p:"الحروف هي اسم الجهة التي كتبت الامتحان، والرقم هو رقم الامتحان نفسه، مثل رقم الورقة الامتحانية. فـ **IEC** هي اللجنة الكهروتقنية الدولية (International Electrotechnical Commission)، و**UL** مختبرات أمريكية عريقة في اختبار السلامة (safety testing)." },
  s2:{ h:"الامتحانات التي تهمك", items:[
   ["iec62619","**امتحان السلامة الأساسي (core safety test)** لبطاريات الليثيوم الثابتة (stationary lithium batteries). يجبرون البطارية على قصر الدائرة (short circuit) والشحن الزائد (overcharge) والحرارة العالية، ويراقبون هل تنفجر أو تشتعل."],
   ["iec63056","امتحان مفصّل لبطاريات **تخزين الطاقة المنزلية (home energy storage)**، أي التي تُركَّب بقرب أهل البيت."],
   ["ul1973","امتحان سلامة أمريكي للبطاريات الثابتة (stationary batteries)، ويشبه IEC 62619 في الهدف، ويُطلب غالباً في سوق أمريكا الشمالية (North America)، وليس بالضرورة أفضل من IEC."],
   ["ul9540a","**طريقة اختبار حريق (fire test method).** يشعلون خلية (cell) واحدة عمداً ويسجّلون هل ينتقل الحريق إلى بقية الخلايا. نتيجتها بيانات تُستعمل في تقييم السلامة وليست شهادة نجاح مثل الباقي، وهي مرتبطة غالباً بسوق أمريكا الشمالية، فاطلب التقرير."] ] },
  s3:{ h:"شهادات أقل وزناً", p:"**UN38.3** مثل جواز السفر، فهو اختبار للنقل (transport test: ارتفاع واهتزاز وصدمات) وكل بطارية نظامية تحمله، فوجوده لا يعني أنها ممتازة. **CE** علامة أوروبية وغالباً إقرار من الشركة نفسها (self-declaration). **RoHS** يخص المواد الضارة بالبيئة (hazardous substances)، و**MSDS** ورقة معلومات (safety data sheet) وليست شهادة." },
  s4:{ h:"انتبه", p:"كلمة «**التصميم متوافق مع** (design complies with)» أضعف من «**حاصلة على شهادة** (certified)». وبعض الشركات تنشر قائمة شهادات عامة على موقعها دون ذكر الموديل، فاسأل عن **موديلك تحديداً (exact model)**. والـ **QR code** سهل التزوير، فاطلب الشهادة نفسها ومعها **اسم المختبر (lab name)**." },
  s5:{ h:"كيف تعرض أوراق البيانات (datasheets) شهاداتها: ثلاثة أمثلة", note:"عدد الشهادات الأكثر لا يعني بطارية أفضل. الشهادات تختلف حسب السوق (market) وحسب إصدار ورقة البيانات، وبعضها للخلية (cell) وبعضها للبطارية كاملة (pack). مثلاً شهادات UL أمريكية الاتجاه، بينما IEC وCE أوروبية ودولية، وهي ليست بالضرورة أفضل للعراق.", items:[] },
  tableNote:"من أوراق بيانات الشركات المصنّعة (datasheets) المتاحة علناً وقت الكتابة، وقد تتغير حسب الإصدار والسوق. على التاجر إظهار ورقة البيانات وشهادة الموديل نفسه واسم المختبر (lab).",
  more:[
   { id:"temp", icon:"🌡️", h:"الحرارة (Temperature): الرقم الذي يتجاهله أغلب الناس", blocks:[
    {t:"p",x:"ورقة المواصفات (datasheet) فيها **ثلاثة أرقام للحرارة**، وكثير من الناس ينتبه لرقم واحد فقط:"},
    {t:"ul",x:["**حرارة التفريغ أو التشغيل (discharge / operating temperature):** المدى الذي تشتغل فيه البطارية وهي تعطي كهرباء، مثلاً من -20 إلى 55°م.","**حرارة الشحن (charge temperature):** غالباً **أضيق** من التفريغ، مثلاً من 0 إلى 45°م. وهذا **أهم رقم**.","**حرارة التخزين (storage temperature):** وهي مطفأة."]},
    {t:"h3",x:"لماذا حرارة الشحن مهمة؟"},
    {t:"p",x:"شحن بطارية الليثيوم (LFP) وهي **تحت الصفر المئوي** يتلفها بشكل دائم، وقد يضر بسلامتها. لذلك بعض البطاريات فيها **سخان داخلي (internal heater)**، وبعضها يوقف الشحن تلقائياً. إذا ورقة المواصفات تذكر مدى واحداً فقط، اسأل البائع عن حرارة الشحن بالتحديد."},
    {t:"h3",x:"في العراق الحرارة العالية هي الخطر الأكبر"},
    {t:"p",x:"البطارية نفسها تسخن عند الشحن والتفريغ القويين، وإذا وضعتها في غرفة مغلقة أو تحت الشمس أو قرب المولدة تتجاوز الحد بسهولة. وهذا يحصل:"},
    {t:"ul",x:["أولاً يخفّض نظام الحماية (**BMS**: Battery Management System) القدرة (derating)، ثم يفصل البطارية، وغالباً في وقت الذروة.","الحرارة العالية المستمرة **تقصّر عمر البطارية**. القاعدة التقريبية أن كل زيادة 10°م فوق 25°م تسرّع التقادم إلى الضعف تقريباً، وأرقام عدد الدورات (cycle life) في الأوراق تُقاس غالباً عند حوالي 25°م.","في الشمال وبعض مناطق الصحراء، ليالي الشتاء قد تقترب من الصفر أو تنزل تحته، فانتبه لحرارة الشحن إذا ركّبتها خارج البيت."]},
    {t:"tip",x:"**نصيحتنا:** ركّب البطارية في مكان **مظلل وجيد التهوية**، بعيداً عن الشمس والمولدة، واسأل: هل الرقم المكتوب هو حرارة الجو أم حرارة الخلايا (cell temperature)؟ ماذا يحصل إذا تجاوزتها: تخفيض القدرة (derating) أم فصل (shutdown)؟ هل فيها تبريد (cooling) هوائي أو سائل، أو سخان (heater)؟"},
    {t:"p",x:"و**درجة الحماية IP65 لا تعني أن البطارية تتحمل الحرارة.** هذا يخص الغبار والماء فقط."},
    {t:"h3",x:"وماذا لو كانت البطارية تشحن وتفرغ بنفس الوقت؟"},
    {t:"p",x:"الواقع أن البطارية لا تفعل الاثنين في اللحظة نفسها، فلها طرفان فقط، والتيار يمشي باتجاه واحد. في نظام الطاقة الشمسية يرسل الانفرتر (inverter) كهرباء الألواح إلى الأحمال (loads) أولاً، وما يزيد يدخل البطارية، وإذا احتاجت الأحمال أكثر مما تعطيه الألواح تعطي البطارية الفرق."},
    {t:"ul",x:["ألواح 5 كيلوواط وأحمال 3 كيلوواط: البطارية **تشحن (charge)** بـ2 كيلوواط.","ألواح 1 كيلوواط وأحمال 3 كيلوواط: البطارية **تفرغ (discharge)** بـ2 كيلوواط."]},
    {t:"p",x:"ونظام الحماية (BMS) يطبّق حدود الاتجاه الذي يمشي فيه التيار وقتها. فاعتمد على **حرارة الشحن** لأنها الأضيق: عند الظهر في الصيف قد تتجاوز البطارية حدّ الشحن فيُقطع الشحن وتضيع كهرباء الألواح وقت الذروة، وفي صباح الشتاء البارد قد يمنع الشحن حتى تدفأ. وبعض الأوراق تذكر تياراً أقل مسموحاً بالشحن عند البرد، فاسأل عنه."} ] },
   { id:"specs", icon:"📊", h:"بقية الأرقام التي تستحق النظر (Other specs worth checking)", blocks:[
    {t:"h3",x:"1. السعة (capacity): الاسمية (nominal) غير المفيدة (usable)"},
    {t:"p",x:"فكّر في **خزان ماء**. المكتوب عليه 1000 لتر هو **السعة الاسمية (nominal capacity)**، أي الرقم الذي تكتبه الشركة على الورقة. لكن آخر جزء في الخزان لا يخرج من الصنبور، فالماء الذي تستعمله فعلاً أقل، وهذا هو **السعة المفيدة (usable capacity)**."},
    {t:"p",x:"البطارية مثله: بطارية مكتوب عليها **10 kWh** (اسمية)، ونظام الحماية لا يسمح بتفريغ أكثر من 90% منها، وهذه النسبة اسمها **عمق التفريغ (DoD: Depth of Discharge)**. فالمفيد = 10 × 90% = **9 kWh**. والرقم الاسمي يُقاس في المختبر على بطارية جديدة وحرارة حوالي 25°م وتيار هادئ، فقد تعطيك في الواقع أقل قليلاً إذا كانت قديمة أو حارة أو باردة."},
    {t:"tip",x:"**القاعدة:** احسب بيتك على **المفيدة (usable)** دائماً، وليس على الاسمية."},
    {t:"p",x:"وانتبه لوحدة القياس: **الأمبير-ساعة (Ah)** وحدها لا تكفي لأنها لا تذكر الجهد (voltage). قارن بالـ **كيلوواط-ساعة (kWh)** وهي الطاقة الحقيقية: الجهد × الأمبير-ساعة ÷ 1000. فبطارية **100Ah على 51.2 فولت** = **5.12 kWh**، أما **100Ah على 12 فولت** = **1.2 kWh** فقط."},
    {t:"h3",x:"2. عدد الدورات (cycle life): بأي شروط؟"},
    {t:"p",x:"«6000 دورة» بلا شروط كلام بلا قيمة. اسأل: عند أي **عمق تفريغ (DoD)**، وبأي **سرعة شحن (C-rate)**، وعند أي **حرارة (temperature)**، وحتى أي سعة تُعتبر البطارية منتهية (end of life)، غالباً 80%؟"},
    {t:"h3",x:"3. سرعة الشحن والتفريغ (C-rate)"},
    {t:"p",x:"الـ **C-rate** يقول **بأي سرعة** تشحن البطارية أو تفرغها، نسبة إلى حجمها."},
    {t:"ul",x:["**1C**: تفرغ البطارية كلها في **ساعة واحدة**.","**0.5C**: في **ساعتين**.","**2C**: في **نصف ساعة**."]},
    {t:"p",x:"والقدرة (power) = السعة (kWh) × الـ C-rate. فبطارية **10 kWh**: عند 0.5C تعطي **5 kW**، وعند 1C تعطي **10 kW**. وبطارية 100Ah عند 0.5C = 50 أمبير."},
    {t:"tip",x:"**مثال:** بطارية 5 kWh وحِملك 5 kW طوال الوقت. إذا كانت تتحمل 0.5C مستمراً فهي تعطي 2.5 kW فقط، فتحتاج **بطاريتين**. وإذا كانت تتحمل 1C مستمراً تكفيك واحدة."},
    {t:"p",x:"كلما زادت السرعة سخنت البطارية أكثر وقصر عمرها قليلاً، ولهذا تُكتب أرقام الدورات مع شرط مثل «0.5C»."},
    {t:"h3",x:"4. الضمان (warranty): السنوات وحدها لا تكفي"},
    {t:"p",x:"اسأل عن ثلاثة أشياء:"},
    {t:"ul",x:["**كم طاقة إجمالية (total energy throughput)** مشمولة بالضمان؟ كثير من الضمانات تنتهي بالسنوات أو بعدد معين من kWh، أيهما أسبق.","**كم تبقى من السعة (remaining capacity)** في نهاية الضمان (مثلاً 70%)؟","**من ينفذ الضمان هنا في العراق**: التاجر أو الوكيل (agent)، أو الشركة الأم في الخارج؟ واطلب الشروط مكتوبة، لأن بعض الضمانات تُلغى إذا تجاوزت الحرارة حدّها أو إذا لم يركّبها فنّي معتمد."]},
    {t:"h3",x:"5. التيار والقدرة (current & power): المستمر وليس الأعلى فقط"},
    {t:"p",x:"انظر إلى **تيار التفريغ المستمر (continuous discharge current)**، وهو ما تعطيه البطارية طوال الوقت. أما **تيار الذروة (peak current)** فيدوم ثوانٍ فقط، مثل لحظة تشغيل ضاغط المكيف. تأكد أن تيار البطارية المستمر **يكفي الانفرتر (inverter)** الذي ستركّبه."},
    {t:"h3",x:"6. الجهد والتوافق مع الانفرتر (voltage & compatibility)"},
    {t:"p",x:"البطارية 48 فولت (أو 51.2 لليثيوم LFP) تعمل مع انفرتر 48 فولت، أما الجهد العالي (HV: High Voltage) فله انفرترات خاصة. وتأكد من **بروتوكول الاتصال (communication protocol)** مثل CAN أو RS485 ومن أن موديل الانفرتر مدعوم. التوافق «المعلن» من التاجر ليس ضماناً، فاطلب أن يثبته لك."},
    {t:"h3",x:"7. الكفاءة (round-trip efficiency)"},
    {t:"p",x:"كل بطارية تضيع جزءاً من الطاقة عند الشحن والتفريغ. البطاريات الجيدة تعطي غالباً أكثر من 90% من الطاقة التي دخلتها."},
    {t:"h3",x:"8. درجة الحماية IP (Ingress Protection): الغبار مهم في العراق"},
    {t:"p",x:"IP20 للداخل فقط. وIP65 يعني حماية كاملة من الغبار (dust) وحماية من نفثات الماء الخفيفة (water jets). حتى مع IP65، ابقِ البطارية في الظل."} ] },
   { id:"lead", icon:"🔋", h:"بطاريات الجل والرصاص الحمضي (Gel & lead-acid batteries)", blocks:[
    {t:"p",x:"لهذه البطاريات قواعد أخرى: عادةً **تستعمل نصف سعتها فقط** (حوالي 50%) حتى تعيش طويلاً، وعدد دوراتها (cycle life) أقل بكثير من الليثيوم. فاحسب على **الطاقة المفيدة (usable energy)** وليس على السعة المكتوبة."} ] },
   { id:"ask", cls:"askbox", icon:"❓", h:"أسئلة جاهزة تسألها للبائع (Questions to ask the seller)", blocks:[
    {t:"ol",x:["ما هو **موديلي بالتحديد (exact model)**، وأين **ورقة بياناته (datasheet)**؟","ما هي **شهاداته (certifications)**، وهل عندك **نسخة منها مع اسم المختبر (lab name)**؟","ما هو **مدى حرارة الشحن (charge temperature)**، وهل يتغير مع تيار الشحن، وماذا يحصل عند الحرارة العالية؟","كم **الطاقة المفيدة (usable energy)** بالـ kWh، وكم **التيار المستمر (continuous current)** أو الـ C-rate المستمر؟","كم **دورة (cycles)**، وبأي شروط (عمق التفريغ DoD وسرعة الشحن C-rate والحرارة)؟","كم **سنة ضمان (warranty)**، وكم **kWh إجمالية**، وكم **السعة المتبقية** في نهاية الضمان؟","**من ينفذ الضمان في العراق**، وما شروطه؟","هل هو **متوافق مع الانفرتر (inverter)** الذي سأركّبه، وهل تثبت ذلك؟"]} ] }
  ],
  final:{ h:"نصيحتنا الأخيرة", p:"ابحث دائماً عن هذه الأربع، **واطلب نسخة الشهادة (certificate copy) لموديلك:**", items:[
   ["iec62619","امتحان السلامة الأساسي (core safety test): قصر دائرة وشحن زائد وحرارة."],
   ["iec63056","سلامة بطاريات تخزين الطاقة المنزلية (home energy storage)."],
   ["vde2510","معيار ألماني صارم يفحص البطارية كاملة (الخلايا ونظام الإدارة والغلاف) ضد الشحن الزائد والقصر والحريق."],
   ["cb","شهادة CB من مختبر مستقل معروف (مثل TÜV أو SGS أو Intertek) تثبت أن الاختبار جرى فعلاً على هذا الموديل، وليس مجرد إقرار من الشركة."] ] },
  legendH:"كيف نعرض الشهادات في الموقع", glossH:"مصطلحات أخرى قد تراها في صفحات المنتجات"
 },
 en:{
  title:"Don’t Buy a Battery Before You Understand These Numbers: Your Guide to Battery Certifications and Specs",
  intro:"When a seller tells you “this battery has certificates,” do you know what that means? Some certificates mean the battery passed **tough tests** that protect your home from fire. Others are **little more than a shipping paper**. There is a big difference between the two.",
  toc:[["certs","Certifications"],["temp","Temperature"],["specs","Other specs"],["ask","Questions for the seller"]],
  s1:{ h:"How do you read these names?", p:"The letters are the name of the body that wrote the exam, and the number is the number of the exam itself, like the number on an exam paper. **IEC** is the International Electrotechnical Commission, and **UL** is a long-established American laboratory for safety testing." },
  s2:{ h:"The exams that matter", items:[
   ["iec62619","The **core safety exam** for stationary lithium batteries. They force the battery through short circuit, overcharge and high heat, and watch whether it explodes or catches fire."],
   ["iec63056","A detailed exam for **home energy-storage** batteries, the kind installed close to the family."],
   ["ul1973","An American safety exam for stationary batteries, with the same goal as IEC 62619. It is mostly asked for in the North American market and is not automatically better than IEC."],
   ["ul9540a","**A fire test method.** They deliberately ignite a single cell and record whether the fire spreads to the other cells. It produces data used in safety assessment rather than a pass/fail certificate like the others, and is mostly tied to the North American market, so ask for the report."] ] },
  s3:{ h:"Lighter certificates", p:"**UN38.3** is like a passport: it is a transport test (altitude, vibration and shocks), and every legitimate battery carries it, so having it does not mean the battery is excellent. **CE** is a European mark and is often a declaration made by the company itself. **RoHS** concerns materials harmful to the environment, and **MSDS** is an information sheet, not a certificate." },
  s4:{ h:"Watch out", p:"“**Design complies with**” is weaker than “**holds a certificate**.” Some companies publish a general list of certificates on their website without naming the model, so ask about **your exact model**. A **QR code** is easy to fake, so ask for the certificate itself together with the **name of the laboratory**." },
  s5:{ h:"How datasheets list their certificates: three examples", note:"More certificates does not mean a better battery. Certificates differ by market and by datasheet version, and some belong to the cell while others belong to the complete pack. For example, UL certificates are North-American driven, while IEC and CE are European and international, and not automatically better for Iraq.", items:[] },
  tableNote:"From manufacturers’ publicly available datasheets at the time of writing; they may change by version and market. The dealer must show the datasheet, the certificate for the exact model and the lab name.",
  more:[
   { id:"temp", icon:"🌡️", h:"Temperature: The Number Most People Ignore", blocks:[
    {t:"p",x:"The **datasheet** lists **three temperature numbers**, and many people look at only one of them:"},
    {t:"ul",x:["**Discharge / operating temperature:** the range in which the battery works while it is delivering power, for example -20 to 55°C.","**Charge temperature:** usually **narrower** than the discharge range, for example 0 to 45°C. This is the **most important number**.","**Storage temperature:** the range while the battery is switched off."]},
    {t:"h3",x:"Why does charge temperature matter?"},
    {t:"p",x:"Charging a lithium battery (LFP) **below freezing** damages it permanently and can affect its safety. That is why some batteries have an **internal heater** and others stop charging automatically. If the datasheet gives only one range, ask the seller specifically about the charge temperature."},
    {t:"h3",x:"In Iraq, high heat is the biggest danger"},
    {t:"p",x:"The battery itself heats up under strong charging and discharging, and if you put it in a closed room, in the sun or near the generator, it passes its limit easily. When that happens:"},
    {t:"ul",x:["First the protection system (**BMS**, Battery Management System) reduces the power (derating), then it disconnects the battery, often at peak time.","Constant high heat **shortens the battery’s life**. As a rough rule, every 10°C above 25°C makes ageing roughly twice as fast, and the cycle-life numbers on datasheets are usually measured at around 25°C.","In the north and some desert areas, winter nights can approach zero or fall below it, so watch the charge temperature if you install the battery outdoors."]},
    {t:"tip",x:"**Our advice:** install the battery in a **shaded, well-ventilated place**, away from the sun and the generator, and ask: is the printed number the air temperature or the cell temperature? What happens if you exceed it: power reduction (derating) or shutdown? Does it have cooling (air or liquid), or a heater?"},
    {t:"p",x:"And **an IP65 rating does not mean the battery tolerates heat.** It only concerns dust and water."},
    {t:"h3",x:"What if the battery is charging and discharging at the same time?"},
    {t:"p",x:"In reality a battery does not do both at the same instant: it has only two terminals, and current flows in one direction. In a solar system the inverter sends the panels’ power to the loads first, and whatever is left over goes into the battery; if the loads need more than the panels give, the battery supplies the difference."},
    {t:"ul",x:["5 kW of panels and 3 kW of loads: the battery **charges** at 2 kW.","1 kW of panels and 3 kW of loads: the battery **discharges** at 2 kW."]},
    {t:"p",x:"The protection system (BMS) applies the limits of whichever direction the current is flowing at that moment. So rely on the **charge temperature**, because it is the narrower one: at midday in summer the battery may pass its charging limit, so charging is cut and the panels’ power is wasted at peak time, and on a cold winter morning charging may be blocked until the battery warms up. Some datasheets also state a lower allowed charging current in cold weather, so ask about it."} ] },
   { id:"specs", icon:"📊", h:"Other Specs Worth Checking", blocks:[
    {t:"h3",x:"1. Capacity: nominal vs. usable"},
    {t:"p",x:"Think of a **water tank**. The 1000 litres written on it is the **nominal capacity**: the number the company prints on the paper. But the last part of the tank does not come out of the tap, so the water you really use is less. That is the **usable capacity**."},
    {t:"p",x:"A battery works the same way. Take a battery labelled **10 kWh** (nominal) whose protection system does not allow more than 90% of it to be discharged; that percentage is called the **depth of discharge (DoD)**. So the usable energy = 10 × 90% = **9 kWh**. The nominal number is measured in a lab on a new battery at about 25°C with a gentle current, so in real life you may get a little less if the battery is old, hot or cold."},
    {t:"tip",x:"**The rule:** always size your home on the **usable** capacity, never on the nominal one."},
    {t:"p",x:"Also watch the unit: **amp-hours (Ah)** alone are not enough because they do not mention the voltage. Compare in **kilowatt-hours (kWh)**, the real energy: voltage × amp-hours ÷ 1000. A **100Ah battery at 51.2 volts** = **5.12 kWh**, while **100Ah at 12 volts** = only **1.2 kWh**."},
    {t:"h3",x:"2. Cycle life: under what conditions?"},
    {t:"p",x:"“6000 cycles” without conditions means nothing. Ask: at what **depth of discharge (DoD)**, at what **charge rate (C-rate)**, at what **temperature**, and down to what capacity is the battery considered finished (end of life), usually 80%?"},
    {t:"h3",x:"3. Charge and discharge speed (C-rate)"},
    {t:"p",x:"The **C-rate** says **how fast** a battery is charged or discharged, relative to its size."},
    {t:"ul",x:["**1C**: the whole battery is discharged in **one hour**.","**0.5C**: in **two hours**.","**2C**: in **half an hour**."]},
    {t:"p",x:"And power = capacity (kWh) × C-rate. So a **10 kWh** battery delivers **5 kW** at 0.5C and **10 kW** at 1C. A 100Ah battery at 0.5C = 50 amps."},
    {t:"tip",x:"**Example:** a 5 kWh battery and a constant 5 kW load. If the battery can sustain 0.5C continuously it delivers only 2.5 kW, so you need **two batteries**. If it can sustain 1C continuously, one is enough."},
    {t:"p",x:"The faster the speed, the hotter the battery gets and the slightly shorter its life, which is why cycle numbers are written with a condition such as “0.5C”."},
    {t:"h3",x:"4. Warranty: years alone are not enough"},
    {t:"p",x:"Ask about three things:"},
    {t:"ul",x:["**How much total energy (throughput)** is covered by the warranty? Many warranties end at a number of years or a number of kWh, whichever comes first.","**How much capacity remains** at the end of the warranty (for example 70%)?","**Who honours the warranty here in Iraq**: the dealer or the agent, or the parent company abroad? Ask for the terms in writing, because some warranties are void if the temperature limit is exceeded or if the battery was not installed by a qualified technician."]},
    {t:"h3",x:"5. Current and power: continuous, not just the maximum"},
    {t:"p",x:"Look at the **continuous discharge current**, which is what the battery delivers all the time. The **peak current** lasts only seconds, like the moment an air-conditioner compressor starts. Make sure the battery’s continuous current is **enough for the inverter** you will install."},
    {t:"h3",x:"6. Voltage and inverter compatibility"},
    {t:"p",x:"A 48-volt battery (or 51.2 volts for lithium LFP) works with a 48-volt inverter, while high voltage (HV) needs special inverters. Also check the **communication protocol** (CAN or RS485) and that your inverter model is supported. A compatibility “claimed” by the dealer is not a guarantee, so ask him to prove it."},
    {t:"h3",x:"7. Efficiency (round-trip)"},
    {t:"p",x:"Every battery loses some energy when charging and discharging. Good batteries usually give back more than 90% of the energy that went in."},
    {t:"h3",x:"8. IP rating: dust matters in Iraq"},
    {t:"p",x:"IP20 is for indoor use only. IP65 means full protection against dust (important in dust storms) and protection against light water jets. Even with IP65, keep the battery in the shade."} ] },
   { id:"lead", icon:"🔋", h:"Gel and Lead-Acid Batteries", blocks:[
    {t:"p",x:"These batteries follow other rules: they usually **use only half of their capacity** (about 50%) to live long, and their cycle life is far lower than lithium. So calculate on the **usable energy**, not on the printed capacity."} ] },
   { id:"ask", cls:"askbox", icon:"❓", h:"Ready Questions to Ask the Seller", blocks:[
    {t:"ol",x:["What is **my exact model**, and where is its **datasheet**?","What are its **certifications**, and do you have **a copy with the lab’s name**?","What is the **charge temperature range**, does it change with the charging current, and what happens in high heat?","What is the **usable energy** in kWh, and what is the **continuous current** or continuous C-rate?","How many **cycles**, and under what conditions (depth of discharge, C-rate and temperature)?","How many **years of warranty**, how many **total kWh**, and how much **capacity remains** at the end of the warranty?","**Who honours the warranty in Iraq**, and under what terms?","Is it **compatible with the inverter** I will install, and can you prove it?"]} ] }
  ],
  final:{ h:"Our final advice", p:"Always look for these four, **and ask for a copy of the certificate for your model:**", items:[
   ["iec62619","The core safety exam (short circuit, overcharge and heat)."],
   ["iec63056","Safety of home energy-storage batteries."],
   ["vde2510","A strict German standard that tests the whole battery (cells, BMS and enclosure) against overcharge, short circuit and fire."],
   ["cb","A CB certificate from a known independent lab (such as TÜV, SGS or Intertek) proving the tests were actually done on this model, not just a company declaration."] ] },
  legendH:"How certificates are shown on this site", glossH:"Other abbreviations you may see on product pages"
 }
};

/* Returns {e:{field:{ar,en,req?}}, w:{field:{ar,en}}}. Any key in e blocks saving. */
function validate(set, v, peers = []) {
  const L = CONFIG.limits, e = {}, w = {};
  const n = k => parseFloat(v[k]);
  const has = k => v[k] !== "" && v[k] != null && !(Array.isArray(v[k]) && !v[k].length);
  const E = (k, ar, en) => { if (!e[k]) e[k] = { ar, en }; };
  const W = (k, ar, en) => { w[k] = { ar, en }; };
  const ok = k => !e[k] && has(k);
  const tg = k => (v.tags || []).includes(k);
  const inR = (x, rs) => rs.some(([a, b]) => x >= a && x <= b);

  if (!v.tags || !v.tags.length) { E("tags", "اختر نوعاً واحداً على الأقل", "Select at least one type"); e.tags.req = 1; }
  for (const f of CONFIG.fieldsAll(set)) {
    if (f.req && !has(f.k)) { E(f.k, "هذا الحقل إلزامي، يرجى ملؤه لإكمال إضافة المنتج", "This field is required — please fill it to finish adding the product"); e[f.k].req = 1; continue; }
    if (f.type === "num" && has(f.k)) {
      const x = n(f.k);
      if (isNaN(x) || (!f.neg && (f.zero ? x < 0 : x <= 0))) E(f.k, f.zero ? "يجب ألا تكون القيمة سالبة" : "يجب أن تكون القيمة أكبر من صفر", f.zero ? "Value cannot be negative" : "Value must be greater than zero");
      else if (f.max && x > f.max) { const h = x >= 1000 && x / 1000 <= f.max ? [` — هل تقصد ${x / 1000}؟`, ` — did you mean ${x / 1000}?`] : ["", ""]; E(f.k, `القيمة أعلى من الحد الممكن (${f.max})${h[0]}`, `Value is above the possible maximum (${f.max})${h[1]}`); }
    }
  }
  if (v.warranty !== "" && n("warranty") > L.warrantyMax) E("warranty", `الضمان لا يتجاوز ${L.warrantyMax} سنة`, `Warranty cannot exceed ${L.warrantyMax} years`);
  if (has("ip") && !L.ip.includes(v.ip)) E("ip", "درجة IP غير صالحة", "Invalid IP rating");
  if (Array.isArray(v.certs)) for (const c of v.certs) {
    const T = CONFIG.certTags.find(x => x.k === c.k), nm = T ? T.label : c.k;
    if (!c.st) E("certs", `اختر حالة الشهادة «${nm}»`, `Pick a status for “${nm}”`);
  }

  if (set === "battery") {
    const c = v.chem, V = n("volt"), Ah = n("ah"), kwh = n("kwh"), us = n("usable"), mx = n("maxA"), kg = n("kg");
    if (c && ok("volt")) {
      if (c === "LEAD") { if (!L.leadV.includes(V)) E("volt", `الرصاص الحمضي: ${L.leadV.join(" / ")} فولت فقط`, `Lead-acid must be ${L.leadV.join(" / ")} V`); }
      else if (!inR(V, [...L.smallV, L.lowV, L.highV]))
        E("volt", `الجهد لا يطابق أي فئة: 12/24 (مثل 12.8 أو 25.6) أو ${L.lowV.join("–")} (مثل 51.2) أو ${L.highV.join("–")} فولت`, `Voltage fits no class: 12/24 V (e.g. 12.8 or 25.6), ${L.lowV.join("–")} V (e.g. 51.2) or ${L.highV.join("–")} V`);
    }
    if (c && !e.chem) {
      if ((tg("gel") || tg("agm")) && !tg("lifepo4") && c !== "LEAD") E("chem", "الجل وAGM يجب أن تكون رصاص حمضي", "Gel and AGM must be lead-acid");
      if (tg("lifepo4") && !tg("gel") && !tg("agm") && c !== "LFP") E("chem", "ليثيوم LiFePO4 يجب أن تكون الكيمياء LFP", "LiFePO4 must use LFP chemistry");
    }
    const vt = ["v12-24", "v48", "vhv"].filter(tg);
    if (vt.length === 1 && ok("volt")) {
      const r = { "v12-24": [11, 30], v48: [44, 58], vhv: [100, 800] }[vt[0]];
      if (V < r[0] || V > r[1]) E("volt", `الجهد خارج الفئة المختارة (${r[0]}–${r[1]} فولت)`, `Voltage is outside the selected class (${r[0]}–${r[1]} V)`);
    }
    if (ok("volt") && ok("ah") && ok("kwh")) {
      const k = V * Ah / 1000;
      if (Math.abs(kwh - k) / k > L.kwhTol) E("kwh", `kWh يجب أن تساوي V × Ah ÷ 1000 = ${k.toFixed(2)} (±5%)`, `kWh must equal V × Ah ÷ 1000 = ${k.toFixed(2)} (±5%)`);
    }
    if (ok("usable") && ok("kwh") && us > kwh) E("usable", "الطاقة المفيدة أكبر من الإجمالية", "Usable kWh is above total kWh");
    if (ok("usable") && ok("kwh") && ok("dod") && Math.abs(us / kwh * 100 - n("dod")) > 10) W("dod", "عمق التفريغ لا يطابق المفيد/الإجمالي", "DoD does not match usable / total");
    ["contChg", "contDis"].forEach(k => { if (ok(k) && ok("maxA") && n(k) > mx) E(k, "التيار المستمر أعلى من التيار الأقصى", "Continuous current is above max current"); });
    if (ok("maxA") && ok("volt") && ok("kwh") && mx * V / 1000 > kwh * L.maxC)
      E("maxA", `التيار الأقصى × الجهد = ${(mx * V / 1000).toFixed(1)} kW أعلى من ~2C لهذه السعة (ضع تيار الذروة في خانة «تيار الذروة»)`, `Max current × voltage = ${(mx * V / 1000).toFixed(1)} kW is above ~2C for this capacity (put peak current in the “Peak current” field)`);
    if (ok("peakA") && ok("maxA") && n("peakA") < mx) E("peakA", "تيار الذروة أقل من التيار الأقصى", "Peak current is below max current");
    if (ok("cycles") && (!has("testDoD") || !has("testC"))) E(has("testDoD") ? "testC" : "testDoD", "اذكر ظروف اختبار عدد الدورات (DoD و C-rate)", "State the cycle-life test condition (DoD and C-rate)");
    if (has("peakA") && !has("peakSec")) W("peakSec", "اذكر مدة تيار الذروة", "State the peak-current duration");
    if (c && ok("cycles") && n("cycles") > L.cyclesMax[c]) E("cycles", `دورات ${c} لا تتجاوز ${L.cyclesMax[c]}`, `${c} cycles cannot exceed ${L.cyclesMax[c]}`);
    if (c && ok("kg") && ok("kwh")) {
      const r = kg / kwh, [a, b] = L.kgPerKwh[c];
      if (r < a || r > b) E("kg", `الوزن غير منطقي: ${r.toFixed(1)} كغم/kWh (المتوقع ${a}–${b})`, `Weight is implausible: ${r.toFixed(1)} kg/kWh (expected ${a}–${b})`);
    }
    if (ok("tmin") && ok("tmax") && n("tmin") >= n("tmax")) E("tmax", "أعلى حرارة يجب أن تكون أكبر من الأدنى", "Max temperature must be above min temperature");
  }

  if (set === "panel" && ok("watt") && ok("voc") && ok("isc")) {
    const Wp = n("watt"), ff = Wp / (n("voc") * n("isc"));
    if (ff < 0.6 || ff > 0.92) E("watt", `القدرة لا تتناسب مع Voc × Isc (معامل الملء ${ff.toFixed(2)})`, `Power does not fit Voc × Isc (fill factor ${ff.toFixed(2)})`);
    if (tg("cap-res") && !tg("cap-com") && (Wp < 400 || Wp > 580)) W("watt", "القدرة خارج نطاق السكني 400–580 واط", "Power is outside the residential 400–580 W range");
    if (tg("cap-com") && !tg("cap-res") && Wp < 600) W("watt", "التجاري/الزراعي عادةً 600 واط فأكثر", "Commercial/agricultural panels are usually 600 W or more");
  }

  if (set === "inverter") {
    const kw = n("kw");
    if (tg("ph1") && ok("kw") && kw > 25) E("kw", "العاكس أحادي الطور لا يتجاوز ~25 كيلوواط", "Single-phase inverters do not exceed ~25 kW");
    if (tg("ph3") && ok("kw") && kw < 5) W("kw", "ثلاثي الطور عادةً 10 كيلوواط فأكثر", "Three-phase units are usually 10 kW or more");
    if (ok("phase") && ((tg("ph1") && !tg("ph3") && v.phase === "3") || (tg("ph3") && !tg("ph1") && v.phase === "1"))) E("phase", "الطور لا يطابق النوع المختار", "Phase does not match the selected type");
    if (ok("itype") && ((tg("hybrid") && !tg("ongrid") && !tg("offgrid") && v.itype === "ongrid") || (tg("ongrid") && !tg("hybrid") && !tg("offgrid") && v.itype === "offgrid"))) E("itype", "النوع لا يطابق التصنيف المختار", "Type does not match the selected category");
  }

  if (set === "ctrl" && ok("ctype") && ((tg("mppt") && !tg("pwm") && v.ctype === "pwm") || (tg("pwm") && !tg("mppt") && v.ctype === "mppt")))
    E("ctype", "النوع لا يطابق التصنيف المختار", "Type does not match the selected category");

  if (set === "kit") {
    const kk = n("kitKw"), ka = n("kitA"), iv = n("invKw"), pn = n("panelsN"), pw = n("panelW");
    if (ok("kitA") && ok("kitKw")) { const r = ka * 0.22 / kk; if (r < 0.7 || r > 1.4) E("kitA", `الأمبير لا يطابق الحجم (${ka} A ≈ ${(ka * 0.22).toFixed(1)} kW)`, `Amps do not match the package size (${ka} A ≈ ${(ka * 0.22).toFixed(1)} kW)`); }
    if (ok("invKw") && ok("kitKw") && (iv < kk * 0.8 || iv > kk * 1.3)) E("invKw", "قدرة الانفرتر لا تطابق حجم المنظومة", "Inverter size does not match the package size");
    if (pn > 0 && !(pw > 0)) E("panelW", "أدخل قدرة اللوح", "Enter the panel power");
    if (pn > 0 && pw > 0 && ok("invKw") && pn * pw / 1000 < iv * 0.8) W("panelsN", "قدرة الألواح أقل من الانفرتر", "Panel power is below the inverter size");
    const rng = { kit3: [2.5, 4], kit5: [4, 6.5], kit10: [8, 13] };
    for (const k in rng) if (tg(k) && ok("kitKw") && (kk < rng[k][0] || kk > rng[k][1])) W("kitKw", "الحجم لا يطابق الباقة المختارة", "Size does not match the selected package");
  }

  // soft warnings against similar products already in the catalog
  const med = a => { a = a.filter(x => x > 0).sort((x, y) => x - y); return a.length >= 3 ? a[a.length >> 1] : 0; };
  const per = { battery: "kwh", inverter: "kw", panel: "watt", kit: "kitKw" }[set];
  const chk = (k, d) => {
    if (e[k] || !has(k)) return;
    const g = p => d ? p[k] / p[d] : p[k], x = d ? n(k) / n(d) : n(k), m = med(peers.map(g));
    if (m && x > 0 && (x > m * L.peerFactor || x < m / L.peerFactor)) W(k, "قيمة غير معتادة مقارنةً بمنتجات مشابهة — تحقق منها", "Unusual versus similar products — check this value");
  };
  chk("price", per); chk("warranty");
  if (set === "battery") { chk("cycles"); chk("kg", "kwh"); chk("maxA", "kwh"); }
  return { e, w };
}

/* Firestore rules (paste in Firebase console → Firestore → Rules, then Publish). Latest full version:
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function signedIn() { return request.auth != null; }
    function isAdmin() { return signedIn() && request.auth.uid == 'HMSqWwbh6YMoKU6REIyWz6rqO532'; }
    function myDoc() { return get(/databases/$(database)/documents/users/$(request.auth.uid)).data; }
    function isApproved() {
      return signedIn()
        && exists(/databases/$(database)/documents/users/$(request.auth.uid))
        && myDoc().approved == true;
    }
    function isSeller() { return isApproved() && myDoc().role != 'installer'; }
    function changed(keys) {
      return request.resource.data.diff(resource.data).affectedKeys().hasAny(keys);
    }

    match /users/{uid} {
      allow read: if isAdmin()
        || (signedIn() && request.auth.uid == uid)
        || resource.data.approved == true;
      allow create: if isAdmin()
        || (signedIn() && request.auth.uid == uid
            && request.resource.data.approved == false
            && request.resource.data.authorized == false
            && request.resource.data.get('iVer', false) == false
            && request.resource.data.get('iCert', false) == false);
      // Company status (ctype: official agent / authorized distributor) locks once the admin approves the company.
      // An approved company that never set it may set it once; after that only the admin can change it.
      allow update: if isAdmin()
        || (signedIn() && request.auth.uid == uid
            && !changed(['approved', 'authorized', 'role', 'iVer', 'iCert'])
            && (resource.data.approved != true
                || !changed(['ctype'])
                || resource.data.get('ctype', '') == ''));
      allow delete: if isAdmin();
    }

    match /products/{id} {
      allow read: if true;
      allow create: if isAdmin()
        || (isSeller() && request.resource.data.ownerId == request.auth.uid);
      allow update: if isAdmin()
        || (signedIn() && resource.data.ownerId == request.auth.uid
            && !changed(['verified', 'dsOk', 'certOk', 'ownerId']));
      allow delete: if isAdmin()
        || (signedIn() && resource.data.ownerId == request.auth.uid);
    }

    // Full-size work photos of an installer (small copies live in the user doc)
    match /iwork/{uid} {
      allow read: if true;
      allow write: if isAdmin() || (signedIn() && request.auth.uid == uid);
    }

    match /photos/{id} {
      allow read: if true;
      allow create: if isAdmin()
        || (signedIn() && request.resource.data.ownerId == request.auth.uid);
      allow update, delete: if isAdmin()
        || (signedIn() && resource.data.ownerId == request.auth.uid);
    }

    match /certs/{id} {
      allow read: if resource.data.approved == true
        || isAdmin()
        || (signedIn() && resource.data.ownerId == request.auth.uid);
      allow create: if signedIn()
        && request.resource.data.ownerId == request.auth.uid
        && request.resource.data.approved == false;
      allow update: if isAdmin()
        || (signedIn() && resource.data.ownerId == request.auth.uid
            && request.resource.data.approved == false
            && request.resource.data.ownerId == resource.data.ownerId);
      allow delete: if isAdmin()
        || (signedIn() && resource.data.ownerId == request.auth.uid);
    }

    match /stats/{id} {
      allow read: if isAdmin()
        || (signedIn() && resource.data.oid == request.auth.uid);
      allow create, update: if request.resource.data.keys().size() < 12;
    }

    match /news/{id} {
      allow read: if resource.data.status == 'live' || isAdmin();
      allow write: if isAdmin();
    }

    match /reviews/{id} {
      allow read: if true;
      // Comments and replies (a reply has "parent"); "ruid" proves who the logged-in replier is
      allow create: if request.resource.data.keys().hasOnly(['pid','name','text','stars','created','parent','ruid'])
        && request.resource.data.pid is string
        && request.resource.data.name is string && request.resource.data.name.size() <= 40
        && request.resource.data.text is string && request.resource.data.text.size() <= 500
        && request.resource.data.stars is int && request.resource.data.stars >= 0 && request.resource.data.stars <= 5
        && request.resource.data.created == request.time
        && (!('parent' in request.resource.data)
            || (request.resource.data.parent is string && request.resource.data.stars == 0))
        && (!('ruid' in request.resource.data)
            || (signedIn() && request.resource.data.ruid == request.auth.uid));
      allow delete: if isAdmin()
        || (signedIn() && resource.data.get('ruid', '') == request.auth.uid);
    }

    match /hearts/{id} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasOnly(['n']) && request.resource.data.n == 1;
      allow update: if request.resource.data.keys().hasOnly(['n'])
        && (request.resource.data.n == resource.data.n + 1 || request.resource.data.n == resource.data.n - 1)
        && request.resource.data.n >= 0;
      allow delete: if isAdmin();
    }

    match /visits/{d} {
      allow read: if isAdmin();
      allow create, update: if d.matches('20[0-9]{2}-[0-9]{2}-[0-9]{2}')
        && request.resource.data.day == d
        && request.resource.data.keys().hasOnly(['day','s','n','r','m','d','pv','src','pg','h']);
    }
  }
}
*/

// Max battery charge current (A) per inverter, from each official datasheet (Horizon = GoodWe ES-C10 rebrand)
(()=>{const A={
 "Jup-3":70,"Jup-5":120,"Jup-6":140,"Jup-8":190,"Jup-10":210,
 "Mars-5":120,"Mars-6":130,"Mars-8":200,"Mars-10":220,"Mars-12":250,"Mars-14":280,
 "Ven-3":60,"Ven-3.6":75,"Ven-4":85,"Ven-5":110,"Ven-6":135,"Ven-6.6":150,"Eris-5":110,"Eris-6":135,"Eris-6.6":150,
 "CE2430-EU-80-H":80,"CE4830-EU-60-H":80,"CE4850-EU-80-H":80,"CEP4850-EU-80-H":80,"CE4880-EU-180-H":180,"CE48100-EU-200-H":200,
 "IPV-8K48U":160,"IPV-12K48U":210,
 "S6-EH1P3K-L-PLUS":70,"S6-EH1P3.6K-L-PLUS":80,"S6-EH1P5K-L-PLUS":112,"S6-EH1P6K-L-PLUS":135,"S6-EH1P8K-L-PLUS":190,
 "3000-ES-C10":70,"3600-ES-C10":90,"5000-ES-C10":120,"6000-ES-C10":140,"8000-ES-C10":160,"10K-ES-C10":200,"12K-ES-C10":240,
 "MG5RL":120,"MG6RL":135,"MG8RL":190,"MG10RL":220,
 "SUN-5K-SG01LP1":120,"SUN-6K-SG01LP1":135,"SUN-7.6K-SG01LP1":190,"SUN-8K-SG01LP1":190,
 "SUN-5K-SG05LP1-EU":120,"SUN-6K-SG05LP1-EU":135,"SUN-8K-SG05LP1-EU":190,"SUN-10K-SG05LP1-EU":210,
 "SUN-3K-OG03LP1-EU":70,"SUN-3.6K-OG03LP1-EU":90,"SUN-5K-OG03LP1-EU":120,"SUN-6.6K-OG03LP1-EU":140,
 "SPH 4000TL3 BH":25,"SPH 5000TL3 BH":25,"SPH 6000TL3 BH":25,"SPH 7000TL3 BH":25,"SPH 8000TL3 BH":25,"SPH 10000TL3 BH":25,
 "SPM 8000TL-HU":165,"SPM 10000TL-HU":200,
 "ASF4880S180-H":180,"ASF48100S200-H":200,"ASP4880S180-H":180,"ASP48100S200-H":200,"ASP48120S200-Pro":200,
 "HYP4860S100-H":100,"HESP4840S100-H":100,"HESP4846S100-H":100,"HESP4850S100-H":100,"HESP4855S100-H":100,"HESP4860S100-H":100,"AEP4860S135-H":135,
 "X1-Lite-8K-LV":190,"X1-Lite-10K-LV":220,"X1-Lite-12K-LV":250,
 "X1-HYB-3.0-LV":75,"X1-HYB-3.7-LV":75,"X1-HYB-4.0-LV":75,"X1-HYB-5.0-LV":120,"X1-HYB-6.0-LV":120,
 "IVGM5KLP1G1":120,"IVGM6KLP1G1":135,"IVGM7K6LP1G1":190,"IVGM8KLP1G1":190,"IVEM6048-II":120,"IVEM8048-II":150,"IVEM12048-II":240};
 const k=m=>A[m]??A[m.replace(/^(HZ|GW)/,'')]??A[m.replace(/G[12]-LE$/,'')];
 CONFIG.library.forEach(e=>{if(e.cat=="inverter"&&e.specs&&e.specs.batA==null){const v=k(e.model);if(v)e.specs.batA=v}});
})();

/* Official brand logos (folder blogo/). The home page "brands in our database" section counts CONFIG.library live,
   so new models and brands show up there by themselves. A brand with no logo here shows its name instead.
   Add a logo: put the file in blogo/ and add "Brand":"file" below. Brands in brandLogoDark have white logos and get a dark tile. */
CONFIG.brandLogos = {"AIKO":"aiko.svg", "AlpSolarr":"alpsolarr.webp", "BasenGreen":"basengreen.webp", "Better Energy":"better-energy.webp", "Chisage":"chisage.webp", "Deye":"deye.svg", "Zetara":"zetara.webp", "Dyness":"dyness.svg", "EVE":"eve.webp", "Felicity":"felicity.webp", "GoodWe":"goodwe.svg", "Growatt":"growatt.webp", "Hithium":"hithium.svg", "Horizon":"horizon.svg", "Jinko":"jinko.webp", "LVTOPSUN":"lvtopsun.webp", "Livoltek":"livoltek.webp", "Longi":"longi.svg", "Must":"must.webp", "Philadelphia Solar":"philadelphia-solar.webp", "Pylontech":"pylontech.svg", "SRNE":"srne.webp", "Sako":"sako.webp", "Sofar":"sofar.svg", "Solax":"solax.webp", "Solis":"solis.webp", "Sungrow":"sungrow.svg", "iTel":"itel.svg"};
CONFIG.brandLogoDark = ["Philadelphia Solar"];
/* ===== WHAT'S NEW — one entry per update, newest FIRST =====
   Every time an update goes live: add a new entry at the top (ver = web version, e.g. "1.02"),
   and set apk to the newest Android app version name. The header shows whatsNew[0].ver. */
CONFIG.whatsNew = [
 {ver:"1.142", apk:"2", date:"2027-01-01",
  ar:{title:"شوف بيتك الشمسي يتحرك 🏠☀️ وشارك صورته مع أهلك وأصدقائك + كلمة «برعاية» أوضح على الإعلانات + قائمة مرتبة على اللابتوب 💻",
   items:["في الحاسبة، فوق «المنظومة المقترحة»: رسم متحرك لبيتك بعدد الألواح وحجم الانفرتر والبطاريات التي تناسب حملك.",
    "اضغط «نهار» فترى الشمس تشغّل البيت وتشحن البطارية، واضغط «ليل» فترى البطارية تشغّل البيت وقت القطع.",
    "إذا أضفت أجهزتك في «عدّاد بيتك»، يظهر المكيف والتلفزيون والبراد في الرسم حسب ما أضفت.",
    "زر «شارك صورة بيتي» يجهّز صورة فيها منظومتك وأرقامها، تحفظها أو ترسلها عبر واتساب. في تطبيق أندرويد التقط صورة للشاشة.",
    "كلمة «برعاية» على الإعلانات صارت واضحة وكاملة على الهاتف.",
    "على اللابتوب: أزرار القائمة العلوية لا تتداخل مع الشعار أو مع بعضها، حتى لحسابات التجار."]},
  en:{title:"See your solar home move 🏠☀️ and share its picture + a clearer “Sponsored” label on ads + a tidy menu on laptops 💻",
   items:["In the calculator, above the suggested system: a moving drawing of your home with the panels, inverter and batteries that fit your load.",
    "Tap Day to see the sun run the home and charge the battery, or Night to see the battery run it during an outage.",
    "If you add your devices in the House power meter, the AC, TV and fridge appear in the drawing to match.",
    "The Share my house button makes a picture with your system and its numbers, to save or send on WhatsApp. In the Android app, take a screenshot.",
    "The “Sponsored” label on ads is now fully visible on phones.",
    "On laptops, the top menu buttons no longer overlap the logo or each other, including for dealer accounts."]}},
 {ver:"1.134", apk:"2", date:"2027-01-01",
  ar:{title:"دليل المنتجات صار أسهل: أزرار للأقسام والأحجام وشعارات الماركات 📚 + زر مقارنة واضح ⚖️ + انتهت زينة العيد + أرقام أوضح وروابط أسهل للضغط 👆 + عرض أفضل على الهواتف الصغيرة 📱",
   items:["زر «دليل المنتجات والأسعار» في الصفحة الرئيسية يفتح دليل كل الموديلات (أكثر من 700).",
    "أزرار كبيرة للأقسام: الانفرترات، البطاريات، الألواح، المنظومات، شواحن السيارات. اضغط القسم فتظهر أزرار الأحجام (مثل 6–8 kW أو 14–16 kWh).",
    "شعار كل ماركة يظهر على المنتج، واضغط الشعار لترى موديلات تلك الماركة فقط.",
    "الألوان تسهّل البحث: سعة البطارية kWh بالأخضر، قدرة الانفرتر kW بالأصفر، قدرة اللوح W بالأزرق، شواحن السيارات بالبنفسجي.",
    "خانة بحث سريع: اكتب مثلاً «Deye 6» أو «16 kWh».",
    "زر «قارن» ذهبي يظهر أسفل الشاشة عندما تختار منتجات للمقارنة: اضغطه لتفتح المقارنة، أو ✕ لإلغائها.",
    "الشركات الجديدة تظهر حسب تاريخ التسجيل: الأحدث أولاً، في الصفحة الرئيسية ودليل الشركات.",
    "أزلنا زينة العيد والثلج، ورجع الموقع لشكله المعتاد.",
    "كبّرنا الأرقام الصغيرة على المنتجات والماركات، وصارت روابط أسفل الصفحة أسهل للضغط.",
    "اسم الموقع يظهر كاملاً على الهواتف الصغيرة، ونقاط الفنيين صارت أوضح للقراءة."]},
  en:{title:"An easier product guide: buttons for categories and sizes, plus brand logos 📚 + a clear compare button ⚖️ + holiday decorations off + clearer numbers and easier-to-tap links 👆 + better on small phones 📱",
   items:["A «Product & price guide» button on the home page opens the guide to every model (700+).",
    "Big category buttons: inverters, batteries, panels, kits, EV chargers. Tap one to get size buttons (like 6–8 kW or 14–16 kWh).",
    "Each brand’s logo shows on its products; tap a logo to see only that brand.",
    "Colours make it quick: battery kWh in green, inverter kW in yellow, panel W in blue, EV chargers in purple.",
    "A quick search box: type «Deye 6» or «16 kWh», for example.",
    "A gold «Compare» button appears at the bottom when you pick products to compare: tap it to open the comparison, or ✕ to clear.",
    "New companies are listed by sign-up date, newest first, on the home page and in the companies directory.",
    "The holiday decorations and snow are gone; the site is back to its usual look.",
    "Small numbers on products and brands are bigger, and the links at the bottom of the page are easier to tap.",
    "The site name now shows in full on small phones, and installer points are easier to read."]}},
 {ver:"1.12", apk:"2", date:"2026-12-30",
  ar:{title:"المولدة الأهلية أو الطاقة الشمسية؟ احسب متى ترجع فلوسك ⛽☀️",
   items:["قسم جديد في الحاسبة: أدخل أمبير اشتراك المولدة وسعر الأمبير في منطقتك، فنحسب كم تدفع شهرياً وسنوياً، ومتى ترجع فلوس المنظومة، وكم توفر خلال 5 و10 سنوات.",
    "كلفة المنظومة تُحسب تلقائياً من أرخص أسعار التجار المناسبة لبيتك (مع حوالي 10% للتركيب)، أو اكتب سعر العرض الذي وصلك.",
    "زر «شارك النتيجة على واتساب» لترسل الحساب لأهلك وأصدقائك.",
    "أمبيرات البيت في الحاسبة صارت شريطاً مضيئاً تسحبه بإصبعك مع أزرار + و−، بدل كتابة الأرقام.",
    "لوحة الإدارة: الشركات والتجار في قسم، والفنيون في قسم منفصل، وكذلك طلبات الموافقة.",
    "كل صفحة في الموقع صار لها عنوان ووصف خاص (الحاسبة، المنتجات، الشركات، الفنيون، وكل منتج)، فتظهر أوضح في Google وعند مشاركة الرابط.",
    "صور المنتجات صار لها وصف (الماركة والموديل والقسم) يقرأه Google وقارئ الشاشة.",
    "الشركات الجديدة التي أضافت منتجاتها تظهر أولاً في «أهلاً بالشركات الجديدة»."]},
  en:{title:"Neighbourhood generator or solar? See when your money comes back ⛽☀️",
   items:["A new calculator section: enter your generator subscription in amps and your area’s price per amp, and see what you pay a month and a year, when the system pays for itself, and what you save over 5 and 10 years.",
    "The system cost comes automatically from the cheapest matching dealer prices (plus about 10% for installation), or type the quote you received.",
    "A «Share the result on WhatsApp» button to send the numbers to family and friends.",
    "The home amps in the calculator are now a glowing slider you drag with your finger, with + and − buttons, instead of typing numbers.",
    "Admin panel: companies and dealers in one tab, installers in their own tab, and the same for approvals.",
    "Every page now has its own title and description (calculator, products, companies, installers and each product), so it shows better on Google and when a link is shared.",
    "Product photos now carry a description (brand, model and category) for Google and screen readers.",
    "New companies that have added products are shown first in «Welcome to our newest companies»."]}},
 {ver:"1.11", apk:"2", date:"2026-12-30",
  ar:{title:"دليل منتجات يقرأه Google: صفحة لكل موديل وماركة ومدينة 🔎",
   items:["أكثر من 700 صفحة جديدة يقرأها Google: صفحة لكل موديل فيها أسعار التجار وأزرار واتساب والمواصفات، وصفحات للماركات والأقسام والمدن والشركات.",
    "من يبحث في Google عن «سعر انفرتر Deye 6 كيلو» أو «تجار الطاقة الشمسية في البصرة» يمكنه الآن الوصول إلى شمسية مباشرة.",
    "الصفحات تُحدَّث تلقائياً مع لوحة الأسعار، فتبقى الأسعار فيها حديثة.",
    "رابط «دليل المنتجات والأسعار» في أسفل الموقع."]},
  en:{title:"A product guide Google can read: a page for every model, brand and city 🔎",
   items:["More than 700 new pages Google can read: one per model with dealer prices, WhatsApp buttons and specs, plus pages for brands, categories, cities and companies.",
    "People searching Google for «Deye 6 kW inverter price» or «solar dealers in Basra» can now land on Shamsia directly.",
    "The pages are rebuilt automatically with the price board, so their prices stay current.",
    "A «Product & price guide» link at the bottom of the site."]}},
 {ver:"1.10", apk:"2", date:"2026-12-29",
  ar:{title:"صفحة المنتج صارت تعرض أهم 6 مواصفات بأرقام كبيرة وأيقونات ⚡🔋",
   items:["في صفحة كل انفرتر وبطارية ولوح وشاحن سيارات: أهم 6 مواصفات بمربعات كبيرة مع أيقونات، وباقي المواصفات بجدول «مواصفات أخرى» تحتها.",
    "الانفرتر: القدرة الاسمية، قدرة الذروة، أقصى دخل ألواح، زمن التحويل، عدد الأجهزة على التوازي، ودرجة الحماية IP.",
    "البطارية: السعة، الأمبير-ساعة والجهد، أقصى تفريغ، عدد الدورات، الضمان، ودرجة IP.",
    "مواصفات جديدة للانفرترات (قدرة الذروة، أقصى دخل ألواح، زمن التحويل، التوازي) أُخذت من أوراق البيانات لأكثر من 200 موديل، وتظهر أيضاً في المقارنة وعند إضافة منتج.",
    "المواصفات الناقصة في أي منتج تُكمَّل تلقائياً من ورقة البيانات الرسمية لنفس الموديل."]},
  en:{title:"Product pages now show the 6 key specs as big numbers with icons ⚡🔋",
   items:["On every inverter, battery, panel and EV-charger page: the 6 key specs in big tiles with icons, and the rest in an «Other specs» table below.",
    "Inverters: rated power, peak power, max PV input, transfer time, units in parallel and IP rating.",
    "Batteries: capacity, amp-hours and voltage, max discharge, cycles, warranty and IP rating.",
    "New inverter specs (peak power, max PV input, transfer time, parallel) taken from the datasheets of more than 200 models, also shown in Compare and when adding a product.",
    "Specs missing from a product are now filled in automatically from the official datasheet of the same model."]}},
 {ver:"1.09", apk:"2", date:"2026-12-28",
  ar:{title:"روابط الموقع صارت تظهر بصورة ووصف عند مشاركتها على واتساب وفيسبوك 🔗 + أسماء الماركات موحّدة 🏷️ + «سلة الاستفسار» بدل سلة المشتريات 🛒",
   items:["عند مشاركة رابط الموقع على واتساب أو فيسبوك أو تيليغرام تظهر الآن صورة شمسية ووصف قصير بدل رابط فارغ.",
    "أسماء الماركات المكتوبة بطرق مختلفة صارت تظهر باسم واحد (مثل EVE وLVTOPSUN)، فالفلتر وشريط الماركات يجمعان كل منتجاتها معاً.",
    "المنتج الذي يحمل أكثر من ماركة يظهر تحت كل ماركة منها في الفلتر.",
    "السلة صار اسمها «سلة الاستفسار»، مع توضيح أنها ليست دفعاً إلكترونياً: ترسل القائمة للتاجر عبر واتساب وتتفق معه مباشرة.",
    "إصلاح شريط الأعلى بالإنجليزي على الكمبيوتر: اسم الموقع لم يعد يختفي تحت الأزرار."]},
  en:{title:"Site links now show a picture and description when shared on WhatsApp and Facebook 🔗 + unified brand names 🏷️ + the «inquiry basket» 🛒",
   items:["When you share the site link on WhatsApp, Facebook or Telegram, it now shows the Shamsia picture and a short description instead of a bare link.",
    "Brand names written in different ways now show as one name (such as EVE and LVTOPSUN), so the filter and the brand strip group all their products together.",
    "A product that lists several brands now appears under each of them in the filter.",
    "The basket is now called the «inquiry basket», with a note that it is not an online payment: you send the list to the dealer on WhatsApp and agree with them directly.",
    "Fixed the top bar in English on computers: the site name no longer disappears under the buttons."]}},
 {ver:"1.082", apk:"2", date:"2026-12-26",
  ar:{title:"صفحة رئيسية جديدة 🏠 تعرض منتجات أكثر: انفرترات وبطاريات وألواح ومنظومات متكاملة من تجار مختلفين وتتغيّر كل يوم 🔄 + تابعونا على فيسبوك وانستغرام 📣 + تصميم أنظف وأوضح للرئيسية ✨ + تحسين عرض المنتجات على الكمبيوتر والتابلت 🖥️",
   items:[
    "🗂️ أقسام جديدة في الرئيسية بالترتيب: <b>الانفرترات</b> ثم <b>البطاريات</b> ثم <b>الألواح الشمسية</b> ثم <b>المنظومات المتكاملة</b> — 6 بطاقات مختصرة لكل قسم (بطاقتان في كل سطر) مع زر «عرض الكل».",
    "🔄 المنتجات تُختار عشوائياً من <b>تجار مختلفين</b> حتى لا يملأ تاجر واحد القسم، والتشكيلة <b>تتغيّر كل يوم</b>.",
    "🧭 ترتيب جديد للصفحة: جديد السوق، ثم الشركات الجديدة، ثم أقسام المنتجات، ثم الفنيون، ثم الأخبار، ثم دليل الشهادات، ثم كيف يعمل الموقع، ثم التعليقات، ثم الماركات، والرعاة في الأخير.",
    "📣 تابعونا على صفحاتنا: <a href=\"https://www.facebook.com/share/1EYHdMXYiv/\" target=_blank rel=noopener>فيسبوك</a> و<a href=\"https://www.instagram.com/shamsiastore/\" target=_blank rel=noopener>انستغرام</a> — الأزرار في الرئيسية وأسفل كل صفحة.",
    "📲 تطبيق أندرويد متوفر الآن على متجر <b>APKPure</b>، مع رابط تحميل مباشر تحته.",
    "✨ تصميم أنظف للرئيسية: عناوين أوضح بدون زخارف، أيقونات موحّدة لأقسام المنتجات، زر «عرض الكل» بجانب كل عنوان، وأقسام المنتجات والفنيين والماركات تأخذ عرض الصفحة كاملاً لتظهر البطاقات أكبر.",
    "🛠️ إصلاح عنوان قسم الأخبار الذي كان يظهر بترتيب خاطئ.",
    "🖥️ على الكمبيوتر تظهر الآن 6 بطاقات منتجات في السطر بدل بطاقتين كبيرتين، و3 على التابلت، مع تحسين بطاقات الفنيين والشركات الجديدة، وحركة خفيفة للبطاقة عند مرور الماوس."
   ]},
  en:{title:"A new home page 🏠 with more products: inverters, batteries, panels and complete kits from different dealers, changing every day 🔄 + follow us on Facebook and Instagram 📣 + a cleaner, clearer home design ✨ + better product display on computers and tablets 🖥️",
   items:[
    "🗂️ New home sections in this order: <b>inverters</b>, <b>batteries</b>, <b>solar panels</b> and <b>complete kits</b> — 6 compact cards each (two per row) with a “Show all” button.",
    "🔄 Products are picked at random from <b>different dealers</b> so no single merchant fills a section, and the mix <b>changes every day</b>.",
    "🧭 New page order: just in, new companies, the product sections, installers, news, the certificates guide, how the site works, comments, brands, and sponsors last.",
    "📣 Follow our pages on <a href=\"https://www.facebook.com/share/1EYHdMXYiv/\" target=_blank rel=noopener>Facebook</a> and <a href=\"https://www.instagram.com/shamsiastore/\" target=_blank rel=noopener>Instagram</a> — the buttons are on the home page and at the bottom of every page.",
    "📲 The Android app is now on the <b>APKPure</b> store, with a direct download link under it.",
    "✨ A cleaner home design: plainer headings without ornaments, matching icons for the product sections, a “See all” link beside each heading, and the product, installer and brand sections now use the full page width so the cards are bigger.",
    "🛠️ Fixed the news section heading, which showed in the wrong order.",
    "🖥️ Computers now show 6 product cards per row instead of two huge ones, and tablets show 3, with tidier installer and new-company cards and a light lift when the mouse passes over a card."
   ]}},
 {ver:"1.071", apk:"2", date:"2026-12-21",
  ar:{title:"شكراً من القلب لشركة Zetara Power 🔋 على تزويدنا بكتالوجاتها وشهاداتها الرسمية — مصنّع بطاريات ليثيوم بمخزون في بغداد وأربيل وفريق هندسي صيني في العراق 🇮🇶 + بطاريتها تفوز 🏆 بجائزة منشأ الخلايا والمركز الثالث في العمر ضمن جوائز 2026",
   items:[
    "🙏 شكر خاص لشركة <b>Zetara Power</b> على تواصلها معنا وتزويدنا بالمواصفات الرسمية وشهادات الفحص لمنتجاتها — تابعوا <a href=\"https://www.facebook.com/share/1986L5tXba/\" target=_blank rel=noopener>صفحة Zetara Power على فيسبوك</a>.",
    "🏭 Zetara مصنّع لبطاريات الليثيوم لتخزين الطاقة: لديها خطوط إنتاج خاصة بخلايا البطاريات، وتطوّر وتصنّع نظام BMS بنفسها.",
    "🇮🇶 لديها <b>مخزون محلي في بغداد وأربيل</b>، و<b>فريق هندسي صيني مقيم في العراق</b> للدعم الفني وخدمات ما بعد البيع.",
    "🔋 أضفنا بطارية <b>Zetara ZTLB16KA2</b>: ‏16 كيلوواط ساعة 51.2 فولت بخلايا 314 أمبير-ساعة من صنع الشركة، شحن وتفريغ حتى 200 أمبير، وأكثر من 10000 دورة عند 0.5C و80% DoD، مع شاشة LCD واتصال CAN وRS485.",
    "📜 خلايا Zetara حاصلة على <b>IEC 62619</b> من TÜV Rheinland (شهادة CB)، والمواصفات والشهادات متاحة في صفحة المنتج.",
    "🏆 دخلت <b>Zetara ZTLB16KA2</b> <a href=\"#awards\">جوائز البطاريات 2026</a>: <b>فائزة بجائزة منشأ الخلايا</b> (خلايا من صنع الشركة نفسها) و<b>المركز الثالث في عمر البطارية</b> بعد Hithium وAlpSolarr، مع شهادة IEC 62619 في جدول الشهادات."
   ]},
  en:{title:"Heartfelt thanks to Zetara Power 🔋 for its official catalogues and certificates — a lithium battery maker with stock in Baghdad and Erbil and a Chinese engineering team in Iraq 🇮🇶 + its battery wins 🏆 for cell origin and 3rd in battery life in the 2026 awards",
   items:[
    "🙏 Special thanks to <b>Zetara Power</b> for reaching out and sending the official specs and test certificates of its products — follow <a href=\"https://www.facebook.com/share/1986L5tXba/\" target=_blank rel=noopener>Zetara Power on Facebook</a>.",
    "🏭 Zetara makes lithium batteries for energy storage: it runs its own battery-cell production lines and designs and builds its own BMS.",
    "🇮🇶 It has <b>local stock in Baghdad and Erbil</b> and a <b>Chinese engineering team based in Iraq</b> for technical support and after-sales service.",
    "🔋 Added the <b>Zetara ZTLB16KA2</b>: 16 kWh at 51.2 V with the company's own 314 Ah cells, up to 200 A charge and discharge, over 10,000 cycles at 0.5C and 80% DoD, with an LCD screen and CAN and RS485.",
    "📜 Zetara's cells hold <b>IEC 62619</b> from TÜV Rheinland (CB certificate); the specs and certificates are on the product page.",
    "🏆 The <b>Zetara ZTLB16KA2</b> joined the <a href=\"#awards\">2026 battery awards</a>: <b>winner for cell origin</b> (cells made by the company itself) and <b>3rd in battery life</b> after Hithium and AlpSolarr, with IEC 62619 in the certificates table."
   ]}},
 {ver:"1.063", apk:"2", date:"2026-12-20",
  ar:{title:"شكراً من القلب لمكتب «آن» الذي تواصل معنا وزوّدنا بالنشرات الرسمية لشركة Deye 🙏 وأضفنا 110 موديلات Deye جديدة ⚡ والحاسبة صارت تختار عدد البطاريات والانفرترات وتحسب فاتورة الوطنية بالدينار 🔋 وسلة مشتريات جديدة تجمع منتجاتك وترسلها للتجار عبر واتساب 🛒",
   items:[
    "🙏 شكر خاص لمكتب <b>«آن»</b> الذي تواصل معنا وأرسل لنا النشرات الرسمية الكاملة لشركة <b>Deye</b> — تابعوا <a href=\"https://www.facebook.com/share/14xuYcUyv87/\" target=_blank rel=noopener>صفحتهم على فيسبوك</a>.",
    "⚡ أضفنا <b>110 موديلات Deye جديدة</b> إلى مكتبة المنتجات، فصار مجموع Deye في الموقع 126 منتجاً بمواصفات رسمية.",
    "🔌 انفرترات: ربط شبكة أحادي وثلاثي الطور من 1 إلى 110 كيلوواط، وأوف قريد OG02، وهجين 48 فولت أحادي وثلاثي الطور حتى 20 كيلوواط، وهجين جهد عالٍ حتى 80 كيلوواط.",
    "🔋 بطاريات: عائلة SE-F (F5 وF12 وF16 بنسخها Plus وPro وMax وLite)، وSE-G5.1 Pro-B للرفوف، وRW-F10.2، وأبراج AI-W5.1 حتى 30.7 كيلوواط ساعة، وبطاريات الجهد العالي GB-L.",
    "🧩 جهاز RW-F5.3 الذي يجمع انفرتر 5 كيلوواط وبطارية 5.3 كيلوواط ساعة في قطعة جدارية واحدة.",
    "📄 كل موديل مرتبط بالنشرة الرسمية من Deye ويمكن مقارنته مع باقي الماركات من صفحة المقارنة.",
    "🔋 <b>الحاسبة: اختر عدد البطاريات</b> (من 1 إلى 16) وسعة الواحدة، فيتغيّر رسم نسبة الشحن والجدول مباشرة. وتحت المنظومة المقترحة زر «شاهد هذا العدد في الرسم».",
    "📋 جدول المقارنة صار يقارن عددك مع بطارية أقل وبطارية أكثر، وتيار الشحن من الكهرباء صار حتى 600 أمبير للمشاريع الكبيرة.",
    "💡 وجواب سؤال «هل البطاريات تخفّف فاتورة الوطنية؟»: كم تنتج ألواحك شهرياً وكم تغطي من استهلاكك، وكيف تضبط الانفرتر على وضع SBU.",
    "🔗 <b>عدد الانفرترات على التوازي</b>: تيار الشحن صار لكل انفرتر، وانفرتران يجمعان تيار الشحن (مثلاً 2 × 350 = 700 أمبير) حتى تمتلئ البطاريات في ساعات الكهرباء.",
    "🌡️ هل تيار الشحن آمن؟ الحاسبة تقارنه بسعة بطارياتك (0.3C و0.5C) وتنصح بضبط الانفرتر على 80–90% من أقصى تياره في الصيف.",
    "🧾 <b>فاتورة الوطنية بالدينار</b> حسب الشرائح المنزلية أو التجارية: قبل المنظومة، ومع البطاريات فقط، ومع الألواح. وشرح أن 350 أمبير على 48 فولت تساوي حوالي 86 أمبير فقط على 220 فولت.",
    "🛢️ والمولّدة الخاصة لشحن البطاريات لا تستحق غالباً (ديزل وصيانة غالية): الأفضل بطارية إضافية أو انفرتر ثانٍ أو ألواح أكثر.",
    "🛒 <b>سلة المشتريات</b>: أضف المنتجات بزر 🛒 من صفحة المنتجات أو صفحة المنتج أو من نتيجة الحاسبة (بالعدد المقترح)، وغيّر الكمية وشاهد المجموع الكلي بالدينار.",
    "💬 السلة مقسّمة حسب التاجر، ولكل تاجر زر واتساب يرسل له منتجاته مع الأسعار والروابط، وزر لمشاركة السلة كاملة مع أي شخص.",
    "🔧 ملاحظة واضحة: الأسعار للمنتجات فقط، وسعر التركيب متغيّر حسب الفني والمحافظة والسطح والمسافة. السلة محفوظة على جهازك."
   ]},
  en:{title:"Heartfelt thanks to the Ann office (آن) that contacted us with Deye's official brochures 🙏 and 110 new Deye models added ⚡ and the calculator now picks the number of batteries and inverters and works out the grid bill in dinars 🔋 and a new basket that totals your products and sends them to dealers on WhatsApp 🛒",
   items:[
    "🙏 Special thanks to the <b>Ann office (آن)</b> that contacted us and sent Deye's full official brochures — follow <a href=\"https://www.facebook.com/share/14xuYcUyv87/\" target=_blank rel=noopener>their Facebook page</a>.",
    "⚡ <b>110 new Deye models</b> were added to the product library, bringing Deye to 126 products with official specs.",
    "🔌 Inverters: single- and three-phase on-grid from 1 to 110 kW, OG02 off-grid, 48 V single- and three-phase hybrids up to 20 kW, and high-voltage hybrids up to 80 kW.",
    "🔋 Batteries: the SE-F family (F5, F12, F16 in Plus, Pro, Max and Lite versions), SE-G5.1 Pro-B rack modules, RW-F10.2, AI-W5.1 stacks up to 30.7 kWh, and GB-L high-voltage batteries.",
    "🧩 The RW-F5.3 all-in-one: a 5 kW inverter and 5.3 kWh battery in one wall unit.",
    "📄 Every model links to Deye's official brochure and can be compared with other brands on the compare page.",
    "🔋 <b>Calculator: choose the number of batteries</b> (1 to 16) and the size of each, and the charge chart and table update right away. Under the suggested system, a «See this count on the chart» button.",
    "📋 The comparison table now compares your count with one fewer and one more battery, and grid charging current goes up to 600 A for large projects.",
    "💡 And an answer to «Do batteries lower the grid bill?»: how much your panels make per month, what share of your use they cover, and how to set the inverter to SBU mode.",
    "🔗 <b>Number of inverters in parallel</b>: charge current is now per inverter, and two inverters add their charging (e.g. 2 × 350 = 700 A) so the batteries refill during grid hours.",
    "🌡️ Is the charge current safe? The calculator compares it with your battery capacity (0.3C and 0.5C) and advises setting the inverter to 80–90% of its maximum in summer.",
    "🧾 <b>The grid bill in dinars</b> by home or commercial bands: before the system, with batteries only, and with panels. Plus why 350 A at 48 V is only about 86 A at 220 V.",
    "🛢️ And a private generator to charge batteries is rarely worth it (diesel and maintenance are expensive): one more battery, a second inverter or more panels is better.",
    "🛒 <b>Basket</b>: add products with the 🛒 button on the products page, a product page or the calculator result (with the suggested count), change quantities and see the grand total in dinars.",
    "💬 The basket is split by dealer, each with a WhatsApp button that sends them their products with prices and links, plus a button to share the whole basket with anyone.",
    "🔧 A clear note: prices are for the products only, and installation price varies with the installer, province, roof and distance. The basket is saved on your device."
   ]}},
 {ver:"1.051", apk:"2", date:"2026-12-18",
  ar:{title:"قسم جديد لفنيي التركيب مع ترتيب حسب النقاط 🔧 وشكراً من القلب إلى دولة مصر 🇪🇬 لتعاون مكتب Teba United بإرساله الكتالوج الكامل لشركة SRNE ⚡ والموقع صار أسرع ويفتح حتى بدون إنترنت",
   items:[
    "🔧 صفحة جديدة <b>«فنيو التركيب»</b> منفصلة عن دليل الشركات، والفنيون فيها مرتّبون من رقم 1 نزولاً حسب نقاط ملفهم (من 100).",
    "🏅 النقاط تأتي من: الصورة الشخصية، وصور الأعمال المنفّذة، وسنوات الخبرة (1 و3 و5 و7+)، والمحافظات، والمهارات، ونبذة عن الفني، وتوثيق الهوية من الإدارة، وشهادة التدريب، وتقييمات الزبائن.",
    "👤 لكل فني صفحة خاصة فيها صوره وأعماله ومهاراته وحالته (متاح أو مشغول) والشركات التي يعمل معها، ويستطيع الزبائن تقييمه وكتابة رأيهم.",
    "📊 في «حسابي» يرى الفني نقاطه بنداً بنداً وما ينقصه ليرتفع ترتيبه، ويستطيع طلب التوثيق من الإدارة بضغطة زر.",
    "🤝 الشركات تؤكّد الفنيين الذين يعملون معها من حسابها، فيظهر اسم الشركة في ملف الفني.",
    "🏠 في الصفحة الرئيسية: أعلى 4 فنيين نقاطاً مع زر «عرض المزيد»، ويمكن البحث عن فني حسب المحافظة والخبرة والتوثيق.",
    "📤 زر <b>«مشاركة الملف»</b> في صفحة كل فني يرسل ملفه إلى واتساب وفيسبوك وغيرها، مع مجموع نقاطه وترتيبه ورابط صفحته. وصورة الفني أصبحت أكبر وتُفتح بحجم كامل عند الضغط عليها.",
    "👁️ الزبائن يرون مجموع نقاط الفني فقط، وتفاصيل النقاط بنداً بنداً تظهر للفني نفسه في «حسابي».",
    "🤝 نشكر شركة <b>Teba United</b>، الموزع الرسمي لـ SRNE في مصر، على تواصلها معنا وتزويدنا بكتالوجات SRNE الرسمية. <a href=\"https://www.facebook.com/share/19mDCCSbyP/\" target=_blank rel=noopener>صفحة Teba United على فيسبوك</a>",
    "📦 أضفنا <b>86 موديل SRNE جديد</b> من الكتالوجات الرسمية: 48 انفرتر (هجين ومنفصل، أحادي وثلاثي الطور من 1 إلى 60 كيلوواط)، و33 بطارية (من 2.56 كيلوواط ساعة للمنازل حتى 209 كيلوواط ساعة للمشاريع التجارية)، و5 منظومات متكاملة.",
    "⚡ عند فتح الموقع مرة ثانية يظهر خلال أقل من نصف ثانية بدل 3 ثوانٍ، لأن ملفات الموقع والشعارات تُحفظ على جهازك.",
    "📴 بعد أول زيارة يفتح الموقع حتى بدون إنترنت، وتظهر المنتجات والشركات المحفوظة، ثم تتحدّث تلقائياً عند عودة الاتصال.",
    "🔄 التحديثات الجديدة تصلك تلقائياً عند الاتصال بالإنترنت، دون الحاجة لمسح أي بيانات.",
    "🛠️ إذا لم تعمل الصفحة بشكل صحيح يظهر زر «🔄 مسح وإعادة التحميل» في أسفل الشاشة، يمسح النسخة المحفوظة ويحمّل الموقع من جديد."]},
  en:{title:"A new installers section ranked by points 🔧 and heartfelt thanks to Egypt 🇪🇬 and the Teba United office for sending SRNE's full catalogue ⚡ and the site is now faster and opens even without internet",
   items:[
    "🔧 A new <b>Installers</b> page, separate from the companies directory, with installers ranked from number 1 down by their profile points (out of 100).",
    "🏅 Points come from: profile photo, photos of work done, years of experience (1, 3, 5, 7+), provinces, skills, a short bio, ID verified by the admin, a training certificate and customer ratings.",
    "👤 Each installer has a profile page with photos, work, skills, status (available or busy) and the companies they work with, and customers can rate them and leave reviews.",
    "📊 In “My account” installers see their points item by item and what's missing to rank higher, and can ask the admin for verification with one tap.",
    "🤝 Companies confirm the installers who work with them from their own account, and the company name then shows on the installer's profile.",
    "🏠 On the home page: the top 4 installers with a “Show more” button, and installers can be searched by province, experience and verification.",
    "📤 A <b>Share profile</b> button on every installer page sends the profile to WhatsApp, Facebook and other apps, with total points, rank and the profile link. The installer photo is now larger and opens full size when tapped.",
    "👁️ Customers see only an installer's total points; the item-by-item breakdown shows only to the installer in “My account”.",
    "🤝 Thank you to <b>Teba United</b>, the official SRNE distributor in Egypt, for contacting us and sending SRNE's official catalogues. <a href=\"https://www.facebook.com/share/19mDCCSbyP/\" target=_blank rel=noopener>Teba United on Facebook</a>",
    "📦 We added <b>86 new SRNE models</b> from the official catalogues: 48 inverters (hybrid and off-grid, single- and three-phase, 1 to 60 kW), 33 batteries (from 2.56 kWh for homes up to 209 kWh for commercial projects) and 5 all-in-one systems.",
    "⚡ Opening the site again now takes under half a second instead of 3 seconds, because the site's files and logos are kept on your device.",
    "📴 After your first visit the site opens even without internet, showing saved products and companies, and updates by itself when you're back online.",
    "🔄 New updates reach you automatically when you're online, with no need to clear any data.",
    "🛠️ If the page doesn't work properly, a “🔄 Reset & reload” button appears at the bottom of the screen; it clears the saved copy and loads the site fresh."]}},
 {ver:"1.04", apk:"2", date:"2026-12-16",
  ar:{title:"شكراً Livoltek — تشكيلتها الكاملة وقسم جديد لشواحن السيارات الكهربائية",
   items:[
    "🤝 نشكر شركة <b>Livoltek</b> على تواصلها الرسمي معنا وتزويدنا بكتالوجاتها، وعلى تأكيدها <b>ضمان استبدال لمدة 5 سنوات</b>. ستُرسل الشركة شهاداتها ومعلومات الخلايا قريباً وسنحدّث التقييمات فور وصولها.",
    "📦 أضفنا كل منتجات Livoltek المتوفرة: <b>162 موديل</b> من ورقات البيانات الرسمية — 79 انفرتر (ربط شبكة وهجين وoff-grid من 2.5 إلى 125 كيلوواط) و59 بطارية (من 5 كيلوواط ساعة للمنازل حتى 261 كيلوواط ساعة للمصانع).",
    "🚗 قسم جديد: <b>شواحن السيارات الكهربائية</b> — 24 شاحن، منها شواحن منزلية تشحن السيارة من فائض الألواح الشمسية، وشواحن DC سريعة حتى 240 كيلوواط. التجار يقدرون الآن يعرضون شواحن السيارات بمواصفاتها.",
    "🏆 جوائز الانفرترات: احتسبنا ضمان الخمس سنوات لانفرتر <b>Livoltek HP1-8KS2M</b>، فارتفع تقييمه من 78.2 إلى 82.2 نقطة.",
    "🛠️ إضافة منتج: عند اختيار موديلك من القائمة تمتلئ خانتا الماركة والموديل تلقائياً وتُطوى القائمة، بدل أن تبقى القائمة الطويلة مفتوحة.",
    "🏷️ جديد في آخر الصفحة الرئيسية: <b>كل الماركات في قاعدة بياناتنا</b> بشعاراتها الرسمية، مع عدد الانفرترات والبطاريات والألواح والشواحن لكل ماركة. القائمة تتحدّث تلقائياً كلما أضفنا موديلات جديدة، ويظهر تحت كل ماركة وكيلها الرسمي في العراق.",
    "🏅 عند تسجيل الشركة: اختر صفتها <b>وكيل رسمي</b> أو <b>موزع معتمد</b>، ثم اختر الماركات التي تتعاملون بها من القائمة. تظهر الصفة والماركات في دليل الشركات. الماركات تُعدَّل من «حسابي»، أما الصفة فتُقفل بعد موافقة الإدارة. (فنيو التركيب لا يختارون ماركات.)",
    "🛍️ راعٍ جديد: <b>متجر مُمتاز</b> لأجهزة العناية الشخصية والمطبخ، مع التوصيل والدفع بالأقساط. شكراً لدعمكم الموقع."]},
  en:{title:"Thank you Livoltek — its full range and a new EV chargers category",
   items:[
    "🤝 Thanks to <b>Livoltek</b> for contacting us officially, sending its catalogues, and confirming a <b>5-year replacement warranty</b>. The company will send its certificates and cell details soon, and we'll update the ratings as soon as they arrive.",
    "📦 All available Livoltek products added: <b>162 models</b> from the official datasheets — 79 inverters (grid-tied, hybrid and off-grid, 2.5 to 125 kW) and 59 batteries (from 5 kWh for homes up to 261 kWh for factories).",
    "🚗 New category: <b>EV chargers</b> — 24 chargers, including home chargers that charge your car from surplus solar, and DC fast chargers up to 240 kW. Dealers can now list EV chargers with their specs.",
    "🏆 Inverter Awards: the 5-year warranty now counts for the <b>Livoltek HP1-8KS2M</b>, raising its score from 78.2 to 82.2 points.",
    "🛠️ Adding a product: picking your model from the list now fills the brand and model boxes and folds the list away, instead of leaving the long list open.",
    "🏷️ New at the end of the home page: <b>every brand in our database</b> with its official logo and how many inverters, batteries, panels and chargers we have for it. It updates itself whenever we add models, and shows each brand’s official agent in Iraq.",
    "🏅 Company sign-up: choose <b>Official agent</b> or <b>Authorized distributor</b>, then pick the brands you deal in from the list. Both show in the company directory. Brands can be changed in “My account”; the status locks once the admin approves the company. (Installers don’t pick brands.)",
    "🛍️ New sponsor: <b>Momtaz Store</b> for personal care and kitchen gadgets, with delivery and installments. Thank you for supporting the site."]}},
 {ver:"1.03", apk:"2", date:"2026-12-16", img:{ar:"brands-db-ar.webp", en:"brands-db-en.webp"},
  ar:{title:"علامة Livoltek في قاعدة البيانات وفي جوائز 2026",
   items:[
    "🔋 أضفنا علامة <b>Livoltek</b> بمواصفاتها من ورقات البيانات الرسمية: بطاريات HomCellar بسعة 15 و16 كيلوواط ساعة (B2 بشاشة، E1، و E2 المقاومة للماء IP65)، وبطاريات BLF بسعة 5 و7.7 كيلوواط ساعة.",
    "⚡ انفرترات Livoltek الهجينة 48 فولت HP1 من 1.5 إلى 12 كيلوواط، وانفرترات off-grid من نوع GF1 بقدرات 3.5 و4.5 و6.2 كيلوواط.",
    "🏆 دخلت بطارية <b>Livoltek HomCellar-16kWh-E2</b> جوائز بطاريات 16 كيلوواط ساعة، ودخل انفرتر <b>Livoltek HP1-8KS2M</b> جوائز الانفرترات 8 كيلوواط. ورقة البطارية لا تذكر شهادات سلامة، وورقة الانفرتر لا تذكر الضمان ولا عدد الأجهزة على التوازي.",
    "✍️ التجار يقدرون الآن يكتبون الموديل وتمتلئ المواصفات تلقائياً.",
    "📊 قاعدة بياناتنا الآن: <b>357 موديل من 27 ماركة</b> — 252 انفرتر و74 بطارية و31 لوح شمسي، وكلها من ورقات البيانات الرسمية."]},
  en:{title:"Livoltek added to the database and the 2026 Awards",
   items:[
    "🔋 <b>Livoltek</b> added with specs from its official datasheets: HomCellar 15 and 16 kWh batteries (B2 with screen, E1, and the IP65 E2), and BLF 5 and 7.7 kWh batteries.",
    "⚡ Livoltek HP1 48 V hybrid inverters from 1.5 to 12 kW, and GF1 off-grid inverters at 3.5, 4.5 and 6.2 kW.",
    "🏆 The <b>Livoltek HomCellar-16kWh-E2</b> battery joins the 16 kWh battery awards, and the <b>Livoltek HP1-8KS2M</b> joins the 8 kW inverter awards. The battery sheet lists no safety certificates, and the inverter sheet doesn't state the warranty or the number of units in parallel.",
    "✍️ Dealers can now type the model and the specs fill in automatically.",
    "📊 Our database now holds <b>357 models from 27 brands</b>: 252 inverters, 74 batteries and 31 solar panels, all from official datasheets."]}},
 {ver:"1.02", apk:"2", date:"2026-12-16",
  ar:{title:"تصميم جديد لقسم الشركات والتجار",
   items:[
    "🌅 صورة جديدة لقسم «للتجار والشركات» في الصفحة الرئيسية وفي صفحة تسجيل الشركات.",
    "🤝 دعوة أوضح للتجار والفنيين للانضمام — التسجيل مجاني.",
    "📲 أرسلنا التطبيق للمراجعة في متجري APKPure و Uptodown، وسنخبركم عند نشره."]},
  en:{title:"New look for the dealers & companies section",
   items:[
    "🌅 A new photo for the “For dealers & companies” section on the home page and on the company sign-up page.",
    "🤝 A clearer invitation for dealers and installers to join — it’s free.",
    "📲 The app was sent for review on the APKPure and Uptodown stores; we’ll let you know when it’s published."]}},
 {ver:"1.01", apk:"2", date:"2026-12-15",
  ar:{title:"تحديث جديد: إصلاح الدخول + تطبيق أندرويد الإصدار 2 + علامة GoodWe",
   items:[
    "🙏 نعتذر عن الإزعاج: خلال الأيام الماضية لم يكن تسجيل الدخول بحساب Google يعمل من داخل التطبيق. تم إصلاح المشكلة بالكامل في هذا التحديث.",
    "📱 <b>مهم:</b> حدّث تطبيق أندرويد إلى <b>الإصدار 2</b> حتى لو كان مثبتاً عندك. نزّل الملف الجديد وثبّته فوق القديم مباشرة، بدون حذف التطبيق.",
    "✨ الجديد في التطبيق: الدخول بـ Google بضغطة من داخل التطبيق، يفتح حتى بدون إنترنت ويعرض آخر ما شاهدته، زر مشاركة المنتجات، واختصارات للحاسبة والمقارنة والجوائز عند الضغط المطوّل على أيقونة التطبيق.",
    "🔋 أضفنا علامة <b>GoodWe</b> إلى قاعدة البيانات: بطارية Lynx A G4 بسعة 16 كيلوواط ساعة (ودخلت جوائز بطاريات 16 كيلوواط)، وانفرترات ES G2 و ET LV، وتحديث مواصفات ES Uniq.",
    "⚡ أضفنا انفرتر Growatt SPF 6000 ES Plus إلى مكتبة المواصفات.",
    "🏢 أصلحنا مشكلة كانت تمنع الشركات الجديدة من إنشاء حساب.",
    "🆕 هذه صفحة «ما الجديد»: مع كل تحديث قادم سنكتب هنا ملخصاً لما تغيّر في الموقع."]},
  en:{title:"New update: sign-in fix + Android app version 2 + GoodWe brand",
   items:[
    "🙏 Sorry for the trouble: over the past days, Google sign-in did not work inside the app. It is fully fixed in this update.",
    "📱 <b>Important:</b> update the Android app to <b>version 2</b> even if you already have it. Download the new file and install it over the old one, without uninstalling.",
    "✨ New in the app: one-tap Google sign-in inside the app, opens without internet showing what you last viewed, a share button on products, and shortcuts to the Calculator, Compare and Awards when you long-press the app icon.",
    "🔋 <b>GoodWe</b> brand added to the database: the Lynx A G4 16 kWh battery (now in the 16 kWh battery awards), ES G2 and ET LV inverters, and updated ES Uniq specs.",
    "⚡ Growatt SPF 6000 ES Plus inverter added to the datasheet library.",
    "🏢 Fixed a problem that stopped new companies from creating an account.",
    "🆕 This is the What's New page: with every future update we'll write a summary of what changed here."]}}
];
