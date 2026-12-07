export type { Language } from './languages';
import type { Language } from './languages';

export type LocalizedCropName = {
  en: string;
  te: string;
  hi: string;
} & Partial<Record<Language, string>>;

export const CROP_NAMES_I18N: Record<string, LocalizedCropName> = {
  rice: { en: 'Rice', te: 'వరి (ధాన్యం)', hi: 'चावल (धान)' },
  maize: { en: 'Maize', te: 'మొక్కజొన్న', hi: 'मक्का' },
  chickpea: { en: 'Chickpea', te: 'శనగలు', hi: 'चना' },
  kidneybeans: { en: 'Kidney Beans', te: 'రాజ్మా (ఎర్ర చిక్కుడు)', hi: 'राजमा' },
  pigeonpeas: { en: 'Pigeon Peas', te: 'కందులు', hi: 'अरहर (तूर दाल)' },
  mothbeans: { en: 'Moth Beans', te: 'బొబ్బర్లు / మోత్ బీన్స్', hi: 'मोठ दाल' },
  mungbean: { en: 'Mung Bean', te: 'పెసలు', hi: 'मूंग' },
  blackgram: { en: 'Black Gram', te: 'మినుములు', hi: 'उड़द' },
  lentil: { en: 'Lentil', te: 'ఎర్ర కందిపప్పు (మసూర్)', hi: 'मसूर दाल' },
  pomegranate: { en: 'Pomegranate', te: 'దానిమ్మ', hi: 'अनार' },
  banana: { en: 'Banana', te: 'అరటి', hi: 'केला' },
  mango: { en: 'Mango', te: 'మామిడి', hi: 'आम' },
  grapes: { en: 'Grapes', te: 'ద్రాక్ష', hi: 'अंगूर' },
  watermelon: { en: 'Watermelon', te: 'పుచ్చకాయ', hi: 'तरबूज' },
  muskmelon: { en: 'Muskmelon', te: 'కర్బూజ', hi: 'खरबूजा' },
  apple: { en: 'Apple', te: 'ఆపిల్', hi: 'सेब' },
  orange: { en: 'Orange', te: 'నారింజ', hi: 'संतरा' },
  papaya: { en: 'Papaya', te: 'బొప్పాయి', hi: 'पपीता' },
  coconut: { en: 'Coconut', te: 'కొబ్బరి', hi: 'नारियल' },
  cotton: { en: 'Cotton', te: 'పత్తి', hi: 'कपास' },
  jute: { en: 'Jute', te: 'జనపనార', hi: 'जूट (पटसन)' },
  coffee: { en: 'Coffee', te: 'కాఫీ', hi: 'कॉफी' },
  wheat: { en: 'Wheat', te: 'గోధుమలు', hi: 'गेहूं' },
  pearlmillet: { en: 'Pearl Millet (Bajra)', te: 'సజ్జలు', hi: 'बाजरा' },
  sorghum: { en: 'Sorghum (Jowar)', te: 'జొన్నలు', hi: 'ज्वार' },
  fingermillet: { en: 'Finger Millet (Ragi)', te: 'రాగులు', hi: 'रागी (मडुआ)' },
  barley: { en: 'Barley', te: 'బార్లీ (యవలు)', hi: 'जौ' },
  fieldpea: { en: 'Field Pea (Matar)', te: 'బఠానీలు', hi: 'मटर' },
  cowpea: { en: 'Cowpea (Lobia)', te: 'అలసందలు', hi: 'लोबिया' },
  horsegram: { en: 'Horse Gram (Kulthi)', te: 'ఉలవలు', hi: 'कुलथी' },
  guava: { en: 'Guava', te: 'జామ', hi: 'अमरूद' },
  lychee: { en: 'Lychee', te: 'లిచీ', hi: 'लीची' },
  pineapple: { en: 'Pineapple', te: 'అనాసపండు', hi: 'अनानास' },
  jackfruit: { en: 'Jackfruit', te: 'పనస', hi: 'कटहल' },
  sapota: { en: 'Sapota (Chikoo)', te: 'సపోటా', hi: 'चीकू' },
  custardapple: { en: 'Custard Apple (Sitaphal)', te: 'సీతాఫలం', hi: 'सीताफल (शरीफा)' },
  amla: { en: 'Amla (Indian Gooseberry)', te: 'ఉసిరికాయ', hi: 'आंवला' },
  lemon: { en: 'Lemon (Kagzi Lime)', te: 'నిమ్మకాయ', hi: 'नींबू' },
  fig: { en: 'Fig (Anjeer)', te: 'అంజీర్', hi: 'अंजीर' },
  strawberry: { en: 'Strawberry', te: 'స్ట్రాబెర్రీ', hi: 'स्ट्रॉबेरी' },
  dragonfruit: { en: 'Dragon Fruit', te: 'డ్రాగన్ ఫ్రూట్', hi: 'ड्रैगन फ्रूट' },
  jamun: { en: 'Jamun (Black Plum)', te: 'నేరేడు పండు', hi: 'जामुन' },
  potato: { en: 'Potato', te: 'బంగాళాదుంప (ఆలుగడ్డ)', hi: 'आलू' },
  tomato: { en: 'Tomato', te: 'టమాటా', hi: 'टमाटर' },
  onion: { en: 'Onion', te: 'ఉల్లిపాయ', hi: 'प्याज' },
  brinjal: { en: 'Brinjal (Eggplant)', te: 'వంకాయ', hi: 'बैंगन' },
  okra: { en: 'Okra (Bhindi)', te: 'బెండకాయ', hi: 'भिंडी' },
  cauliflower: { en: 'Cauliflower', te: 'కాలీఫ్లవర్ (పూల గోబీ)', hi: 'फूलगोभी' },
  cabbage: { en: 'Cabbage', te: 'క్యాబేజీ', hi: 'पत्तागोभी' },
  spinach: { en: 'Spinach (Palak)', te: 'పాలకూర', hi: 'पालक' },
  carrot: { en: 'Carrot', te: 'క్యారెట్', hi: 'गाजर' },
  radish: { en: 'Radish (Mooli)', te: 'ముల్లంగి', hi: 'मूली' },
  bittergourd: { en: 'Bitter Gourd (Karela)', te: 'కాకరకాయ', hi: 'करेला' },
  bottlegourd: { en: 'Bottle Gourd (Lauki)', te: 'సొరకాయ', hi: 'लौकी' },
  pumpkin: { en: 'Pumpkin (Kaddu)', te: 'గుమ్మడికాయ', hi: 'कद्दू' },
  cucumber: { en: 'Cucumber (Kheera)', te: 'దోసకాయ', hi: 'खीरा' },
  greenpeas: { en: 'Green Peas', te: 'పచ్చి బఠానీలు', hi: 'हरी मटर' },
  drumstick: { en: 'Drumstick (Moringa)', te: 'మునగకాయ', hi: 'सहजन' },
  sweetpotato: { en: 'Sweet Potato', te: 'చిలగడదుంప', hi: 'शकरकंद' },
  beetroot: { en: 'Beetroot', te: 'బీట్‌రూట్', hi: 'चुकंदर' },
  turmeric: { en: 'Turmeric (Haldi)', te: 'పసుపు', hi: 'हल्दी' },
  ginger: { en: 'Ginger (Adrak)', te: 'అల్లం', hi: 'अदरक' },
  garlic: { en: 'Garlic (Lehsun)', te: 'వెల్లుల్లి', hi: 'लहसुन' },
  chili: { en: 'Chili (Mirchi)', te: 'మిరపకాయ', hi: 'मिर्च' },
  blackpepper: { en: 'Black Pepper', te: 'మిరియాలు', hi: 'काली मिर्च' },
  cardamom: { en: 'Cardamom (Elaichi)', te: 'యాలకులు', hi: 'इलायची' },
  cumin: { en: 'Cumin (Jeera)', te: 'జీలకర్ర', hi: 'जीरा' },
  coriander: { en: 'Coriander (Dhania)', te: 'కొత్తిమీర / ధనియాలు', hi: 'धनिया' },
  fenugreek: { en: 'Fenugreek (Methi)', te: 'మెంతులు', hi: 'मेथी' },
  fennel: { en: 'Fennel (Saunf)', te: 'సోంపు', hi: 'सौंफ' },
  clove: { en: 'Clove (Laung)', te: 'లవంగాలు', hi: 'लौंग' },
  cinnamon: { en: 'Cinnamon (Dalchini)', te: 'దాల్చిన చెక్క', hi: 'दालचीनी' },
  saffron: { en: 'Saffron (Kesar)', te: 'కుంకుమపువ్వు', hi: 'केसर' },
  tamarind: { en: 'Tamarind (Imli)', te: 'చింతపండు', hi: 'इमली' },
  groundnut: { en: 'Groundnut (Peanut)', te: 'వేరుశెనగ', hi: 'मूंगफली' },
  soybean: { en: 'Soybean', te: 'సోయాబీన్', hi: 'सोयाबीन' },
  mustard: { en: 'Indian Mustard (Sarson)', te: 'ఆవాలు', hi: 'सरसों' },
  sesame: { en: 'Sesame (Til)', te: 'నువ్వులు', hi: 'तिल' },
  sunflower: { en: 'Sunflower', te: 'పొద్దుతిరుగుడు', hi: 'सूरजमुखी' },
  sugarcane: { en: 'Sugarcane', te: 'చెరకు', hi: 'गन्ना' },
  tea: { en: 'Tea', te: 'తేయాకు (టీ)', hi: 'चाय' },
  arecanut: { en: 'Arecanut (Supari)', te: 'పోకచెక్క (వక్క)', hi: 'सुपारी' },
  cashew: { en: 'Cashew', te: 'జీడిపప్పు', hi: 'काजू' },
};

const NAME_TO_KEY: Record<string, string> = Object.fromEntries(
  Object.entries(CROP_NAMES_I18N).flatMap(([slug, names]) => [
    [slug.toLowerCase(), slug],
    [names.en.toLowerCase(), slug],
  ]),
);

export function getLocalizedCropName(nameOrSlug: string, lang: Language): string {
  if (!nameOrSlug) return '';
  if (lang === 'en') {
    const key = NAME_TO_KEY[nameOrSlug.trim().toLowerCase()];
    return key ? CROP_NAMES_I18N[key].en : nameOrSlug;
  }
  const normalized = nameOrSlug.trim().toLowerCase();
  const compact = normalized.replace(/[^a-z]/g, '');
  const key = NAME_TO_KEY[normalized] || NAME_TO_KEY[compact];
  if (key && CROP_NAMES_I18N[key]) {
    return CROP_NAMES_I18N[key][lang] ?? CROP_NAMES_I18N[key].en;
  }
  return nameOrSlug;
}

export const CATEGORY_LABELS: Record<string, Partial<Record<Language, string>> & { en: string; te: string; hi: string }> = {
  All: { en: 'All', te: 'అన్నీ', hi: 'सभी', ta: 'அனைத்தும்', kn: 'ಎಲ್ಲಾ', ml: 'എല്ലാം', mr: 'सर्व', gu: 'બધા', bn: 'সব', pa: 'ਸਾਰੇ', or: 'ସବୁ', as: 'সকলো', ur: 'تمام', ne: 'सबै' },
  Fruit: { en: 'Fruit', te: 'పండ్లు', hi: 'फल', ta: 'பழம்', kn: 'ಹಣ್ಣು', ml: 'പഴം', mr: 'फळ', gu: 'ફળ', bn: 'ফল', pa: 'ਫਲ', or: 'ଫଳ', as: 'ফল', ur: 'پھل', ne: 'फलफूल' },
  Vegetable: { en: 'Vegetable', te: 'కూరగాయలు', hi: 'सब्जियां', ta: 'காய்கறி', kn: 'ತರಕಾರಿ', ml: 'പച്ചക്കറി', mr: 'भाजी', gu: 'શાકભાજી', bn: 'সবজি', pa: 'ਸਬਜ਼ੀ', or: 'ପନିପରିବା', as: 'পাচলি', ur: 'سبزی', ne: 'तरकारी' },
  Spice: { en: 'Spice', te: 'సుగంధ ద్రవ్యాలు', hi: 'मसाले', ta: 'மசாலா', kn: 'ಮಸಾಲೆ', ml: 'സുഗന്ധവ്യഞ്ജനം', mr: 'मसाले', gu: 'મસાલા', bn: 'মসলা', pa: 'ਮਸਾਲੇ', or: 'ମସଲା', as: 'মছলা', ur: 'مصالحے', ne: 'मसला' },
  Cereal: { en: 'Cereal', te: 'ధాన్యాలు', hi: 'अनाज', ta: 'தானியம்', kn: 'ಧಾನ್ಯ', ml: 'ധാന്യം', mr: 'धान्य', gu: 'અનાજ', bn: 'শস্য', pa: 'ਅਨਾਜ', or: 'ଶସ୍ୟ', as: 'শস্য', ur: 'اناج', ne: 'अन्न' },
  Pulse: { en: 'Pulse', te: 'పప్పుధాన్యాలు', hi: 'दालें', ta: 'பருப்பு', kn: 'ಬೇಳೆ', ml: 'പയർവർഗ്ഗം', mr: 'कडधान्य', gu: 'કઠોળ', bn: 'ডাল', pa: 'ਦਾਲਾਂ', or: 'ଡାଲି', as: 'দাইল', ur: 'دالیں', ne: 'दाल' },
  Oilseed: { en: 'Oilseed', te: 'నూనె గింజలు', hi: 'तिलहन', ta: 'எண்ணெய் வித்து', kn: 'ಎಣ್ಣೆ ಕಾಳು', ml: 'എണ്ണക്കുരു', mr: 'तेलबिया', gu: 'તેલીબિયાં', bn: 'তৈলবীজ', pa: 'ਤੇਲ ਬੀਜ', or: 'ତୈଳବୀଜ', as: 'তেলবীজ', ur: 'تیل کے بیج', ne: 'तेलहन' },
  Fiber: { en: 'Fiber', te: 'నార పంటలు', hi: 'रेशेदार फसलें', ta: 'நார் பயிர்', kn: 'ನಾರು ಬೆಳೆ', ml: 'നാരുവിള', mr: 'धागा पीक', gu: 'રેસા પાક', bn: 'আঁশ ফসল', pa: 'ਰੇਸ਼ੇਦਾਰ ਫ਼ਸਲ', or: 'ତନ୍ତୁ ଫସଲ', as: 'আঁহ শস্য', ur: 'ریشہ دار فصل', ne: 'रेसा बाली' },
  'Cash Crop': { en: 'Cash Crop', te: 'వాణిజ్య పంటలు', hi: 'नकदी फसलें', ta: 'பணப்பயிர்', kn: 'ವಾಣಿಜ್ಯ ಬೆಳೆ', ml: 'നാണ്യവിള', mr: 'नगदी पीक', gu: 'રોકડિયો પાક', bn: 'অর্থকরী ফসল', pa: 'ਨਕਦੀ ਫ਼ਸਲ', or: 'ଅର୍ଥକରୀ ଫସଲ', as: 'অর্থকৰী শস্য', ur: 'نقدی فصل', ne: 'नगदे बाली' },
  Beverage: { en: 'Beverage', te: 'పానీయ పంటలు', hi: 'पेय फसलें', ta: 'பானப் பயிர்', kn: 'ಪಾನೀಯ ಬೆಳೆ', ml: 'പാനീയ വിള', mr: 'पेय पीक', gu: 'પીણાં પાક', bn: 'পানীয় ফসল', pa: 'ਪੀਣ ਵਾਲੀ ਫ਼ਸਲ', or: 'ପାନୀୟ ଫସଲ', as: 'পানীয় শস্য', ur: 'مشروب فصل', ne: 'पेय बाली' },
  'Soil Health': { en: 'Soil Health', te: 'నేల ఆరోగ్యం', hi: 'मिट्टी का स्वास्थ्य' },
  Irrigation: { en: 'Irrigation', te: 'నీటి పారుదల', hi: 'सिंचाई' },
  Fertilization: { en: 'Fertilization', te: 'ఎరువుల నిర్వహణ', hi: 'उर्वरक प्रबंधन' },
  'Soil Remediation': { en: 'Soil Remediation', te: 'నేల పునరుద్ధరణ', hi: 'मिट्टी सुधार' },
};

export function getLocalizedCategory(cat: string, lang: Language): string {
  return CATEGORY_LABELS[cat]?.[lang] ?? CATEGORY_LABELS[cat]?.en ?? cat;
}

export const SEASON_LABELS: Record<string, Partial<Record<Language, string>> & { en: string; te: string; hi: string }> = {
  All: { en: 'All Seasons', te: 'అన్ని కాలాలు', hi: 'सभी मौसम', ta: 'அனைத்து பருவங்கள்', kn: 'ಎಲ್ಲಾ ಋತುಗಳು', ml: 'എല്ലാ സീസണുകളും', mr: 'सर्व हंगाम', gu: 'બધી ઋતુઓ', bn: 'সব ঋতু', pa: 'ਸਾਰੇ ਮੌਸਮ', or: 'ସବୁ ଋତୁ', as: 'সকলো বতৰ', ur: 'تمام موسم', ne: 'सबै मौसम' },
  'All Seasons': { en: 'All Seasons', te: 'అన్ని కాలాలు', hi: 'सभी मौसम', ta: 'அனைத்து பருவங்கள்', kn: 'ಎಲ್ಲಾ ಋತುಗಳು', ml: 'എല്ലാ സീസണുകളും', mr: 'सर्व हंगाम', gu: 'બધી ઋતુઓ', bn: 'সব ঋতু', pa: 'ਸਾਰੇ ਮੌਸਮ', or: 'ସବୁ ଋତୁ', as: 'সকলো বতৰ', ur: 'تمام موسم', ne: 'सबै मौसम' },
  Kharif: { en: 'Kharif Season', te: 'ఖరీఫ్ (వర్షాకాలం)', hi: 'खरीफ (मानसून)', ta: 'கரீப் (மழைக்காலம்)', kn: 'ಖಾರಿಫ್ (ಮಳೆಗಾಲ)', ml: 'ഖരീഫ് (മഴക്കാലം)', mr: 'खरीप (पावसाळा)', gu: 'ખરીફ (ચોમાસું)', bn: 'খরিফ (বর্ষা)', pa: 'ਸਾਉਣੀ (ਖ਼ਰੀਫ਼)', or: 'ଖରିଫ୍ (ବର୍ଷା)', as: 'খাৰিফ (বাৰিষা)', ur: 'خریف (مانسون)', ne: 'वर्षे बाली' },
  Rabi: { en: 'Rabi Season', te: 'రబీ (శీతాకాలం)', hi: 'रबी (सर्दी)', ta: 'ரபி (குளிர்காலம்)', kn: 'ರಬಿ (ಚಳಿಗಾಲ)', ml: 'റബി (ശൈത്യകാലം)', mr: 'रब्बी (हिवाळा)', gu: 'રવી (શિયાળો)', bn: 'রবি (শীত)', pa: 'ਹਾੜ੍ਹੀ (ਰਬੀ)', or: 'ରବି (ଶୀତ)', as: 'ৰবি (শীত)', ur: 'ربیع (سردی)', ne: 'हिउँदे बाली' },
  Summer: { en: 'Summer Season', te: 'వేసవి కాలం', hi: 'गर्मी (जायद)', ta: 'கோடைக்காலம்', kn: 'ಬೇಸಿಗೆ ಕಾಲ', ml: 'വേനൽക്കാലം', mr: 'उन्हाळी हंगाम', gu: 'ઉનાળુ', bn: 'গ্রীষ্ম (জায়দ)', pa: 'ਗਰਮੀ (ਜ਼ਾਇਦ)', or: 'ଗ୍ରୀଷ୍ମ', as: 'গ্ৰীষ্ম', ur: 'گرمی (زائد)', ne: 'गर्मी मौसम' },
  Perennial: { en: 'Perennial', te: 'బహువార్షిక పంట', hi: 'बारहमासी', ta: 'பல்லாண்டு பயிர்', kn: 'ಬಹುವಾರ್ಷಿಕ', ml: 'ദീർഘകാല വിള', mr: 'बहुवार्षिक', gu: 'બારમાસી', bn: 'বহুবর্ষজীবী', pa: 'ਸਦਾਬਹਾਰ', or: 'ବହୁବର୍ଷୀୟ', as: 'বহুবর্ষজীৱী', ur: 'بارہماسی', ne: 'बहुवर्षीय' },
  'Year-round': { en: 'Year-round', te: 'సంవత్సరం పొడవునా', hi: 'साल भर', ta: 'ஆண்டு முழுவதும்', kn: 'ವರ್ಷಪೂರ್ತಿ', ml: 'വർഷം മുഴുവൻ', mr: 'वर्षभर', gu: 'બારેમાસ', bn: 'সারা বছর', pa: 'ਸਾਰਾ ਸਾਲ', or: 'ସାରା ବର୍ଷ', as: 'বছৰজুৰি', ur: 'سال بھر', ne: 'वर्षभरि' },
  'Pre-Sowing': { en: 'Pre-Sowing', te: 'విత్తే ముందు', hi: 'बुवाई से पहले' },
  'Perennial & Fruit': { en: 'Perennial & Fruit', te: 'తోటలు & పండ్లు', hi: 'बागवानी और फल' },
  'Rabi / Summer': { en: 'Rabi / Summer', te: 'రబీ / వేసవి', hi: 'रबी / गर्मी' },
};

export function getLocalizedSeason(season: string, lang: Language): string {
  if (SEASON_LABELS[season]?.[lang]) return SEASON_LABELS[season][lang]!;
  if (lang === 'en') return season;
  if (season.toLowerCase().includes('kharif')) return SEASON_LABELS.Kharif[lang] ?? season;
  if (season.toLowerCase().includes('rabi')) return SEASON_LABELS.Rabi[lang] ?? season;
  if (season.toLowerCase().includes('summer') || season.toLowerCase().includes('zaid')) return SEASON_LABELS.Summer[lang] ?? season;
  if (season.toLowerCase().includes('perennial')) return SEASON_LABELS.Perennial[lang] ?? season;
  if (season.toLowerCase().includes('year-round')) return SEASON_LABELS['Year-round'][lang] ?? season;
  return season;
}

export interface GuidanceTranslation {
  title: string;
  summary: string;
  steps: string[];
}

export const GUIDANCE_I18N: Record<string, Record<'te' | 'hi', GuidanceTranslation>> = {
  'Soil Sampling & NPK Testing Best Practices': {
    te: {
      title: 'మట్టి నమూనా సేకరణ & పరీక్ష విధానం',
      summary: 'సరైన మట్టి పరీక్ష వల్ల అనవసరపు ఎరువుల ఖర్చు తగ్గుతుంది మరియు మంచి పంట సలహా లభిస్తుంది.',
      steps: [
        'పొలంలో 10–15 చోట్ల జిగ్-జాగ్ విధానంలో 15 సెం.మీ లోతు నుండి మట్టిని సేకరించండి.',
        'ఎరువులు వేసిన 30 రోజులలోపు లేదా భారీ వర్షం తర్వాత వెంటనే మట్టిని తీయవద్దు.',
        'సేకరించిన మట్టిని నీడలో ఆరబెట్టి బాగా కలిపి పరీక్ష కేంద్రానికి పంపండి.',
        'ల్యాబ్ రిపోర్టులో వచ్చిన N, P, K మరియు pH విలువలను ఇక్కడ నమోదు చేయండి.',
      ],
    },
    hi: {
      title: 'मिट्टी का नमूना लेने और जांच करने का सही तरीका',
      summary: 'सही मिट्टी जांच से खाद पर फालतू खर्च बचता है और सबसे सही फसल सलाह मिलती है।',
      steps: [
        'खेत में 10–15 जगहों से टेढ़े-मेढ़े (ज़िग-ज़ैग) तरीके से 15 सेमी गहराई से मिट्टी लें।',
        'खाद डालने के 30 दिनों के अंदर या तेज बारिश के तुरंत बाद मिट्टी का नमूना न लें।',
        'सभी नमूनों को छांव में सुखाकर आपस में मिलाएं और जांच केंद्र भेजें।',
        'जांच रिपोर्ट में आए N, P, K और pH नंबर यहां फॉर्म में भरें।',
      ],
    },
  },
  'Kharif Monsoon Water & Drainage Management': {
    te: {
      title: 'వర్షాకాలం (ఖరీఫ్) నీరు & మురుగునీటి నిర్వహణ',
      summary: 'వరి పొలంలో నీరు నిల్వ ఉంచుతూనే, ఇతర పంటల వేర్లు కుళ్ళకుండా నీటిని బయటకు పంపే పద్ధతి.',
      steps: [
        'వర్షాకాలానికి ముందే పొలం చుట్టూ గట్లు మరియు చిన్న మురుగునీటి కాలువలు వేయండి.',
        'వరి పొలంలో లోతుగా కాకుండా 2–5 సెం.మీ నీరు మాత్రమే ఉండేలా చూడండి.',
        'మొక్కజొన్న, పత్తి, పప్పుధాన్యాలను ఎత్తు బెడ్ల మీద నాటడం వల్ల వేరు కుళ్ళు రాదు.',
      ],
    },
    hi: {
      title: 'खरीफ (मानसून) में पानी और जल-निकासी प्रबंधन',
      summary: 'धान में सही पानी बनाए रखते हुए मक्का और दलहन की जड़ों को सड़ने से बचाने के उपाय।',
      steps: [
        'मानसून आने से पहले खेत के चारों ओर मेड़ और हल्की जल-निकासी नालियां बना लें।',
        'धान के खेत में बहुत गहरा पानी न भरें, 2–5 सेमी पानी ही रखें।',
        'मक्का, कपास और दालों को उठी हुई क्यारियों (मेड़) पर बोएं ताकि जड़ें न सड़ें।',
      ],
    },
  },
  'Integrated Nutrient Management (INM)': {
    te: {
      title: 'సమగ్ర పోషక యాజమాన్యం (సేంద్రియ + రసాయన ఎరువులు)',
      summary: 'పశువుల ఎరువు, జీవ ఎరువులు మరియు తగినంత యూరియా/డీఏపీ కలిపి వాడితే దిగుబడి పెరుగుతుంది.',
      steps: [
        'విత్తడానికి 2 వారాల ముందు హెక్టారుకు 5–8 టన్నుల పశువుల ఎరువు వేయండి.',
        'శనగ, పెసర, మినుము విత్తనాలకు విత్తే ముందు రైజోబియం కల్చర్ పట్టించండి.',
        'యూరియా (నత్రజని) ఒకేసారి కాకుండా 2–3 విడతలుగా వేస్తే పంటకు బాగా అందుతుంది.',
      ],
    },
    hi: {
      title: 'एकीकृत पोषक तत्व प्रबंधन (देसी खाद + रासायनिक खाद)',
      summary: 'गोबर की खाद, जैविक खाद और संतुलित यूरिया/डीएपी के सही उपयोग से अधिक उपज पाएं।',
      steps: [
        'बुवाई से 2 सप्ताह पहले प्रति हेक्टेयर 5–8 टन सड़ी हुई गोबर की खाद मिट्टी में मिलाएं।',
        'चना, मूंग और मसूर के बीजों को बुवाई से पहले राइजोबियम से उपचारित करें।',
        'यूरिया (नाइट्रोजन) एक बार में न डालें, बल्कि 2–3 बार में बांटकर दें।',
      ],
    },
  },
  'Soil pH Correction for Acidic & Alkaline Plots': {
    te: {
      title: 'ఆమ్ల మరియు క్షార (చౌడు) నేలల pH సరిదిద్దడం',
      summary: 'నేల pH 6.0–7.5 మధ్య ఉంటే మొక్కలు పోషకాలను సులభంగా తీసుకుంటాయి.',
      steps: [
        'నేల pH 5.5 కంటే తక్కువ (ఆమ్ల నేల) ఉంటే విత్తే 4 వారాల ముందు వ్యవసాయ సున్నం వేయండి.',
        'నేల pH 8.2 కంటే ఎక్కువ (చౌడు నేల) ఉంటే జిప్సం మరియు పచ్చి రొట్ట ఎరువు వేయండి.',
        'నీరు పెట్టిన తర్వాత విత్తనాలు వేసే ముందు మరోసారి pH పరీక్ష చేయండి.',
      ],
    },
    hi: {
      title: 'अम्लीय और क्षारीय (ऊसर) मिट्टी का pH सुधार',
      summary: 'मिट्टी का pH 6.0 से 7.5 के बीच रहने से पौधों को सभी पोषक तत्व आसानी से मिलते हैं।',
      steps: [
        'यदि मिट्टी का pH 5.5 से कम है तो बुवाई से 4 सप्ताह पहले कृषि चूना मिलाएं।',
        'यदि pH 8.2 से ज्यादा है तो जिप्सम और जैविक खाद डालकर मिट्टी सुधारें।',
        'पहली सिंचाई के बाद बुवाई से पहले मिट्टी का pH दोबारा जांचें।',
      ],
    },
  },
  'Precision Drip & Fertigation Scheduling': {
    te: {
      title: 'బిందు సేద్యం (డ్రిప్) & నీటితో ఎరువులు అందించడం',
      summary: 'పండ్ల తోటలు మరియు కూరగాయల వేర్ల దగ్గరే నీరు, ఎరువులు తక్కువ ఖర్చుతో అందించే విధానం.',
      steps: [
        'పూత మరియు కాయ పెరిగే దశలో వారానికి ఒకసారి డ్రిప్ ద్వారా ద్రవ ఎరువులు ఇవ్వండి.',
        'పైపులు మూసుకుపోకుండా నెలకు ఒకసారి డ్రిప్ లైన్లను శుభ్రం (ఫ్లష్) చేయండి.',
        'పుచ్చకాయ లేదా ద్రాక్ష కోతకు 10–14 రోజుల ముందు నీరు తగ్గిస్తే తీపి పెరుగుతుంది.',
      ],
    },
    hi: {
      title: 'टपक सिंचाई (ड्रिप) और घुलनशील खाद का समय-सारिणी',
      summary: 'फलों के बाग और सब्जियों की जड़ों तक सीधे पानी और खाद पहुंचाकर बचत व मुनाफा बढ़ाएं।',
      steps: [
        'फूल और फल बनने के समय हर सप्ताह या दो सप्ताह में ड्रिप से घुलनशील खाद दें।',
        'ड्रिप पाइप जाम होने से बचाने के लिए महीने में एक बार पानी से साफ (फ्लश) करें।',
        'तरबूज या अंगूर की तुड़ाई से 10–14 दिन पहले सिंचाई कम करें ताकि मिठास बढ़े।',
      ],
    },
  },
  'Pulse-Cereal Crop Rotation Blueprint': {
    te: {
      title: 'పప్పుధాన్యాలు - ధాన్యాల పంట మార్పిడి ప్రణాళిక',
      summary: 'వరి లేదా మొక్కజొన్న తర్వాత పెసర, శనగ వేయడం వల్ల నేల సారం పెరిగి పురుగులు తగ్గుతాయి.',
      steps: [
        'వరి లేదా మొక్కజొన్న కోత తర్వాత స్వల్పకాలిక పెసర, మినుము లేదా శనగ సాగు చేయండి.',
        'పంట అవశేషాలను పొలంలోనే మల్చ్‌గా ఉంచితే నేలలో తేమ నిలుస్తుంది.',
        'తదుపరి పంటలో హెక్టారుకు 20–25 కిలోల యూరియాను తగ్గించి వేయవచ్చు.',
      ],
    },
    hi: {
      title: 'दलहन और अनाज फसल चक्र योजना',
      summary: 'धान या मक्का के बाद मूंग या चना उगाने से मिट्टी की ताकत बढ़ती है और कीट कम लगते हैं।',
      steps: [
        'धान या मक्का की कटाई के बाद कम समय वाली मूंग, मसूर या चना की फसल लें।',
        'फसल के अवशेष खेत में ही बिछा दें ताकि मिट्टी में नमी बनी रहे।',
        'अगली अनाज फसल में प्रति हेक्टेयर 20–25 किलो यूरिया कम डालें।',
      ],
    },
  },
};
