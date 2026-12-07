import { db } from './db';
import { hashPassword } from './auth';
import { mlService } from './mlService';

const LEGACY_SHARED_IMAGES = [
  '/src/assets/images/crop_cereal_fields_1794893971805.jpg',
  '/src/assets/images/crop_pulse_harvest_1794893972971.jpg',
  '/src/assets/images/crop_orchard_grove_1794893973689.jpg',
  '/src/assets/images/crop_fiber_plantation_1794893971729.jpg',
] as const;

const CROP_SEEDS = [
  ['rice', 'Rice', 'Oryza sativa', 'Cereal', 'Kharif (Monsoon)', 'Clayey / Alluvial', 'High (180-300 mm/mo)', '110-150 days', '60-100 kg/ha', '35-60 kg/ha', '35-45 kg/ha', '20-27 °C', '80-85%', '5.0-7.8', '180-300 mm', '4.5 - 6.5 tons/ha', 'Staple cereal thriving in flooded paddies with warm temperatures and high humidity.', 'Split nitrogen application across basal, tillering, and panicle initiation stages.', '/src/assets/images/crop_cereal_fields_1794893971805.jpg'],
  ['maize', 'Maize', 'Zea mays', 'Cereal', 'Kharif / Rabi', 'Well-drained Loamy', 'Moderate', '90-120 days', '60-100 kg/ha', '35-60 kg/ha', '15-25 kg/ha', '18-27 °C', '55-74%', '5.5-7.0', '60-110 mm', '5.0 - 7.5 tons/ha', 'Versatile grain crop sensitive to waterlogging; prefers fertile, aerated soils.', 'Apply zinc sulfate in deficient soils and top-dress urea at knee-high stage.', '/src/assets/images/crop_maize_1794929763500.jpg'],
  ['chickpea', 'Chickpea', 'Cicer arietinum', 'Pulse', 'Rabi (Winter)', 'Sandy Loam to Clay Loam', 'Low', '95-110 days', '20-60 kg/ha', '55-80 kg/ha', '75-85 kg/ha', '17-21 °C', '14-20%', '6.0-8.8', '65-95 mm', '1.8 - 2.5 tons/ha', 'Nitrogen-fixing winter legume suited to cool, dry climates and residual soil moisture.', 'Inoculate seeds with Rhizobium culture; prioritize basal phosphorus.', '/src/assets/images/crop_chickpea_1794929764028.jpg'],
  ['kidneybeans', 'Kidney Beans', 'Phaseolus vulgaris', 'Pulse', 'Kharif / Spring', 'Well-drained Loam', 'Moderate', '85-110 days', '0-40 kg/ha', '55-80 kg/ha', '15-25 kg/ha', '15-25 °C', '18-25%', '5.5-6.0', '60-150 mm', '1.5 - 2.2 tons/ha', 'Protein-rich pulse requiring mild temperatures and slightly acidic, well-aerated soil.', 'Avoid excess nitrogen which delays pod maturity; supplement phosphorus.', '/src/assets/images/crop_kidneybeans_1794929764099.jpg'],
  ['pigeonpeas', 'Pigeon Peas', 'Cajanus cajan', 'Pulse', 'Kharif', 'Deep Loamy / Black', 'Low to Moderate', '150-180 days', '0-40 kg/ha', '55-80 kg/ha', '15-25 kg/ha', '18-37 °C', '30-70%', '4.5-7.4', '90-200 mm', '1.5 - 2.4 tons/ha', 'Deep-rooted drought-tolerant legume ideal for intercropping and rainfed systems.', 'Apply starter NPK 20:50:20 at sowing along with sulfur.', '/src/assets/images/crop_pigeonpeas_1794929764586.jpg'],
  ['mothbeans', 'Moth Beans', 'Vigna aconitifolia', 'Pulse', 'Kharif (Arid)', 'Sandy / Arid', 'Very Low', '75-90 days', '0-40 kg/ha', '35-60 kg/ha', '15-25 kg/ha', '24-32 °C', '40-65%', '3.5-9.0', '30-75 mm', '0.8 - 1.2 tons/ha', 'Hardy arid-zone legume providing excellent ground cover and erosion control.', 'Requires minimal inputs; apply basal SSP for root nodulation.', '/src/assets/images/crop_mothbeans_1794929765409.jpg'],
  ['mungbean', 'Mung Bean', 'Vigna radiata', 'Pulse', 'Summer / Kharif', 'Loamy / Sandy Loam', 'Low to Moderate', '60-75 days', '0-40 kg/ha', '35-60 kg/ha', '15-25 kg/ha', '27-30 °C', '80-90%', '6.2-7.2', '35-60 mm', '1.0 - 1.5 tons/ha', 'Short-duration green gram ideal for crop rotation to restore soil nitrogen.', 'Foliar spray of 2% DAP at flowering boosts pod setting.', '/src/assets/images/crop_mungbean_1794929765554.jpg'],
  ['blackgram', 'Black Gram', 'Vigna mungo', 'Pulse', 'Kharif / Summer', 'Clay Loam / Black', 'Moderate', '75-90 days', '20-60 kg/ha', '55-80 kg/ha', '15-25 kg/ha', '25-35 °C', '60-70%', '6.5-7.8', '60-75 mm', '1.1 - 1.6 tons/ha', 'Warm-season pulse valued for soil fertility improvement and high market demand.', 'Seed treatment with Rhizobium and phosphorus-solubilizing bacteria.', '/src/assets/images/crop_blackgram_1794929765221.jpg'],
  ['lentil', 'Lentil', 'Lens culinaris', 'Pulse', 'Rabi (Winter)', 'Alluvial / Clay Loam', 'Low', '105-125 days', '0-40 kg/ha', '55-80 kg/ha', '15-25 kg/ha', '18-30 °C', '60-70%', '5.9-7.8', '35-55 mm', '1.2 - 1.8 tons/ha', 'Cool-season legume sensitive to salinity and waterlogging; thrives after rice.', 'Apply 20 kg N and 40 kg P2O5 per hectare at sowing.', '/src/assets/images/crop_lentil_1794929766044.jpg'],
  ['pomegranate', 'Pomegranate', 'Punica granatum', 'Fruit', 'Perennial', 'Deep Loamy / Alluvial', 'Moderate', '150-180 days (harvest)', '0-40 kg/ha', '5-30 kg/ha', '35-45 kg/ha', '18-25 °C', '85-95%', '5.5-7.2', '100-115 mm', '12 - 18 tons/ha', 'High-value orchard fruit adaptable to semi-arid regions with drip irrigation.', 'Rich potassium feeding during fruit development improves color and brix.', '/src/assets/images/crop_pomegranate_1794929765374.jpg'],
  ['banana', 'Banana', 'Musa paradisiaca', 'Fruit', 'Year-round', 'Rich Loamy', 'High', '300-365 days', '80-120 kg/ha', '70-95 kg/ha', '45-55 kg/ha', '25-30 °C', '75-85%', '5.5-6.5', '90-120 mm', '40 - 60 tons/ha', 'Heavy-feeding tropical fruit crop requiring consistent moisture and wind protection.', 'High potash and nitrogen fertigation via drip lines every 15 days.', '/src/assets/images/crop_banana_1794929766340.jpg'],
  ['mango', 'Mango', 'Mangifera indica', 'Fruit', 'Perennial (Summer)', 'Deep Alluvial / Laterite', 'Moderate', 'Perennial', '0-40 kg/ha', '15-40 kg/ha', '25-35 kg/ha', '27-36 °C', '45-55%', '4.5-7.0', '89-101 mm', '10 - 15 tons/ha', 'Tropical orchard tree preferring distinct dry season for flowering.', 'Apply FYM and balanced NPK post-harvest before new flush.', '/src/assets/images/crop_mango_1794929766071.jpg'],
  ['grapes', 'Grapes', 'Vitis vinifera', 'Fruit', 'Perennial', 'Well-drained Sandy Loam', 'Moderate', 'Perennial', '0-40 kg/ha', '120-145 kg/ha', '195-205 kg/ha', '9-42 °C', '80-84%', '5.5-6.5', '65-75 mm', '20 - 30 tons/ha', 'High-potassium vineyard crop requiring precise pruning and canopy management.', 'Heavy potassium and magnesium supplementation during berry ripening.', '/src/assets/images/crop_grapes_1794929766851.jpg'],
  ['watermelon', 'Watermelon', 'Citrullus lanatus', 'Fruit', 'Summer', 'Sandy Loam', 'Moderate', '80-100 days', '80-120 kg/ha', '5-30 kg/ha', '45-55 kg/ha', '24-27 °C', '80-90%', '6.0-7.0', '40-60 mm', '25 - 35 tons/ha', 'Warm-season cucurbit needing warm days, sandy soil, and dry ripening conditions.', 'Reduce irrigation near harvest to maximize fruit sweetness.', '/src/assets/images/crop_watermelon_1794929767372.jpg'],
  ['muskmelon', 'Muskmelon', 'Cucumis melo', 'Fruit', 'Summer', 'Riverbed / Sandy Loam', 'Moderate', '75-90 days', '80-120 kg/ha', '5-30 kg/ha', '45-55 kg/ha', '27-30 °C', '90-95%', '6.0-6.8', '20-30 mm', '15 - 22 tons/ha', 'Sweet melon crop thriving in hot, sunny climates with minimal rainfall.', 'Use plastic mulch and balanced N-K fertigation during vine growth.', '/src/assets/images/crop_muskmelon_1794929768119.jpg'],
  ['apple', 'Apple', 'Malus domestica', 'Fruit', 'Temperate Perennial', 'Deep Loamy', 'Moderate', 'Perennial', '0-40 kg/ha', '120-145 kg/ha', '195-205 kg/ha', '21-24 °C', '90-95%', '5.5-6.5', '100-125 mm', '15 - 25 tons/ha', 'Temperate orchard crop requiring winter chilling hours and well-drained soils.', 'Supplement calcium and boron to prevent bitter pit and corking.', '/src/assets/images/crop_apple_1794929767892.jpg'],
  ['orange', 'Orange', 'Citrus sinensis', 'Fruit', 'Perennial', 'Light Loamy', 'Moderate', 'Perennial', '0-40 kg/ha', '5-30 kg/ha', '5-15 kg/ha', '10-35 °C', '90-95%', '6.0-8.0', '100-120 mm', '18 - 25 tons/ha', 'Subtropical citrus crop sensitive to frost and poorly drained clay subsoils.', 'Micronutrient sprays (Zn, Mn, Fe) prevent citrus chlorosis.', '/src/assets/images/crop_orange_1794929768471.jpg'],
  ['papaya', 'Papaya', 'Carica papaya', 'Fruit', 'Year-round', 'Fertile Sandy Loam', 'Moderate to High', '270-300 days', '31-70 kg/ha', '46-70 kg/ha', '45-55 kg/ha', '23-44 °C', '90-95%', '6.5-7.0', '40-250 mm', '45 - 65 tons/ha', 'Fast-growing tropical fruit requiring zero waterlogging to avoid collar rot.', 'Apply balanced NPK every 2 months plus boron.', '/src/assets/images/crop_papaya_1794929768831.jpg'],
  ['coconut', 'Coconut', 'Cocos nucifera', 'Cash Crop', 'Perennial', 'Coastal Sandy / Alluvial', 'High', 'Perennial', '0-40 kg/ha', '5-30 kg/ha', '25-35 kg/ha', '25-30 °C', '90-100%', '5.5-6.5', '130-225 mm', '80 - 120 nuts/palm/yr', 'Coastal tropical palm flourishing in high humidity and abundant rainfall.', 'Apply organic manure, potash, and common salt in coastal basins.', '/src/assets/images/crop_coconut_1794929769171.jpg'],
  ['cotton', 'Cotton', 'Gossypium hirsutum', 'Fiber', 'Kharif', 'Deep Black Cotton Soil', 'Moderate', '150-180 days', '100-140 kg/ha', '35-60 kg/ha', '15-25 kg/ha', '22-26 °C', '75-85%', '5.8-8.0', '60-100 mm', '2.0 - 3.2 tons/ha', 'Primary natural fiber crop needing sunny boll-opening weather and fertile black soils.', 'Split nitrogen at square formation and flowering; monitor bollworms.', '/src/assets/images/crop_cotton_1794929770194.jpg'],
  ['jute', 'Jute', 'Corchorus olitorius', 'Fiber', 'Kharif', 'New Alluvial', 'High', '120-140 days', '60-100 kg/ha', '35-60 kg/ha', '35-45 kg/ha', '23-27 °C', '70-90%', '6.0-7.5', '150-200 mm', '2.5 - 3.5 tons/ha', 'Eco-friendly bast fiber crop suited to warm, humid river deltas.', 'Apply nitrogen in 2 splits; harvest at small-pod stage for fine fiber.', '/src/assets/images/crop_jute_1794929769739.jpg'],
  ['coffee', 'Coffee', 'Coffea arabica', 'Beverage', 'Perennial (Highland)', 'Rich Forest Loam', 'High', 'Perennial', '80-120 kg/ha', '15-40 kg/ha', '25-35 kg/ha', '23-28 °C', '50-70%', '6.0-7.5', '115-200 mm', '1.0 - 1.8 tons/ha', 'Shade-grown highland plantation crop favoring humic, slightly acidic soils.', 'Maintain organic mulch and apply NPK pre-blossom and post-monsoon.', '/src/assets/images/crop_coffee_1794929769953.jpg'],

  // Indian Cereals & Millets
  ['wheat', 'Wheat', 'Triticum aestivum', 'Cereal', 'Rabi (Winter)', 'Alluvial / Clay Loam', 'Moderate (450-650 mm)', '120-150 days', '100-140 kg/ha', '50-70 kg/ha', '30-50 kg/ha', '12-25 °C', '50-70%', '6.0-7.5', '40-80 mm', '4.0 - 5.8 tons/ha', 'India’s primary Rabi food grain thriving in cool winters and fertile Indo-Gangetic alluvial plains.', 'Apply half N plus full P and K basally; top-dress remaining nitrogen at crown root initiation.', '/src/assets/images/crop_wheat_1794930263694.jpg'],
  ['pearlmillet', 'Pearl Millet (Bajra)', 'Cenchrus americanus', 'Cereal', 'Kharif (Arid)', 'Sandy Loam / Light Loam', 'Low', '75-90 days', '60-80 kg/ha', '30-45 kg/ha', '20-35 kg/ha', '25-35 °C', '40-65%', '6.0-7.8', '35-65 mm', '2.0 - 3.2 tons/ha', 'Climate-resilient dryland millet cultivated across Rajasthan, Gujarat, and Haryana.', 'Apply 50% N at sowing and remaining N 25-30 days after germination with light inter-cultivation.', '/src/assets/images/crop_pearlmillet_1794930263570.jpg'],
  ['sorghum', 'Sorghum (Jowar)', 'Sorghum bicolor', 'Cereal', 'Kharif / Rabi', 'Medium to Deep Black', 'Low to Moderate', '100-120 days', '80-100 kg/ha', '40-50 kg/ha', '30-40 kg/ha', '25-32 °C', '45-70%', '6.0-7.5', '45-90 mm', '2.5 - 4.0 tons/ha', 'Nutritious drought-tolerant millet widely grown across Maharashtra and Karnataka.', 'Split nitrogen between sowing and knee-high stage; supplement zinc on calcareous soils.', '/src/assets/images/crop_sorghum_1794930264359.jpg'],
  ['fingermillet', 'Finger Millet (Ragi)', 'Eleusine coracana', 'Cereal', 'Kharif', 'Red Loam / Lateritic', 'Low to Moderate', '105-125 days', '50-70 kg/ha', '30-40 kg/ha', '25-35 kg/ha', '20-30 °C', '55-75%', '5.0-7.5', '60-110 mm', '2.2 - 3.5 tons/ha', 'Calcium-rich highland and dryland millet staple prominent in Karnataka, Tamil Nadu, and Uttarakhand.', 'Incorporate farmyard manure before transplanting and top-dress urea 30 days post-planting.', '/src/assets/images/crop_fingermillet_1794930264220.jpg'],
  ['barley', 'Barley', 'Hordeum vulgare', 'Cereal', 'Rabi (Winter)', 'Sandy Loam / Saline-Tolerant', 'Low', '110-130 days', '50-70 kg/ha', '25-35 kg/ha', '20-30 kg/ha', '12-22 °C', '45-65%', '6.5-8.5', '25-50 mm', '2.8 - 4.2 tons/ha', 'Hardy winter cereal tolerant of mild soil salinity and moisture stress in northern India.', 'Apply balanced basal NPK; avoid late nitrogen in malting barley varieties.', '/src/assets/images/crop_barley_1794930264714.jpg'],

  // Indian Pulses
  ['fieldpea', 'Field Pea (Matar)', 'Pisum sativum', 'Pulse', 'Rabi (Winter)', 'Well-drained Loam', 'Low to Moderate', '110-130 days', '20-30 kg/ha', '40-60 kg/ha', '20-30 kg/ha', '13-22 °C', '55-75%', '6.0-7.5', '40-65 mm', '1.8 - 2.6 tons/ha', 'Cool-season pulse grown across Uttar Pradesh and Madhya Pradesh for dry split peas and soil enrichment.', 'Treat seed with Rhizobium leguminosarum and apply basal phosphorus and sulfur.', '/src/assets/images/crop_fieldpea_1794930264694.jpg'],
  ['cowpea', 'Cowpea (Lobia)', 'Vigna unguiculata', 'Pulse', 'Kharif / Summer', 'Sandy Loam / Red Loam', 'Low to Moderate', '70-90 days', '15-25 kg/ha', '40-50 kg/ha', '20-30 kg/ha', '24-34 °C', '55-80%', '5.5-7.5', '50-90 mm', '1.2 - 1.8 tons/ha', 'Fast-growing warm-season pulse and vegetable bean suited to mixed cropping and summer rotations.', 'Provide starter nitrogen 20 kg/ha with basal P2O5 to promote early root nodulation.', '/src/assets/images/crop_cowpea_1794930265379.jpg'],
  ['horsegram', 'Horse Gram (Kulthi)', 'Macrotyloma uniflorum', 'Pulse', 'Kharif / Late Kharif', 'Gravelly / Red Loam', 'Very Low', '90-115 days', '15-20 kg/ha', '30-40 kg/ha', '15-25 kg/ha', '22-32 °C', '45-70%', '5.5-7.5', '30-75 mm', '0.8 - 1.3 tons/ha', 'Ultra-hardy rainfed legume thriving on marginal soils across southern and eastern India.', 'Minimal fertilizer needed; basal superphosphate improves pod filling on poor soils.', '/src/assets/images/crop_horsegram_1794930265480.jpg'],

  // Indian Fruits
  ['guava', 'Guava', 'Psidium guajava', 'Fruit', 'Perennial (Monsoon & Winter)', 'Alluvial / Sandy Loam', 'Moderate', 'Perennial', '60-100 kg/ha', '40-60 kg/ha', '50-80 kg/ha', '20-32 °C', '60-85%', '5.5-7.5', '90-150 mm', '20 - 30 tons/ha', 'Hardy tropical and subtropical fruit tree celebrated across Uttar Pradesh, Bihar, and Maharashtra.', 'Apply split NPK in June and September along with foliar zinc and boron sprays.', '/src/assets/images/crop_guava_1794930236309.jpg'],
  ['lychee', 'Lychee', 'Litchi chinensis', 'Fruit', 'Perennial (Summer Harvest)', 'Deep Alluvial Loam', 'Moderate to High', 'Perennial', '60-90 kg/ha', '35-55 kg/ha', '60-90 kg/ha', '20-35 °C', '70-85%', '5.5-6.8', '110-160 mm', '8 - 14 tons/ha', 'Juicy subtropical orchard fruit prized in Muzaffarpur (Bihar), Uttarakhand, and West Bengal.', 'Fertilize post-harvest with FYM, potash, and micronutrients to prevent fruit cracking.', '/src/assets/images/crop_lychee_1794930236871.jpg'],
  ['pineapple', 'Pineapple', 'Ananas comosus', 'Fruit', 'Perennial / Year-round', 'Acidic Sandy Loam / Laterite', 'Moderate to High', '360-450 days', '100-140 kg/ha', '40-60 kg/ha', '100-140 kg/ha', '22-32 °C', '70-90%', '4.5-6.0', '120-200 mm', '35 - 55 tons/ha', 'Tropical bromeliad thriving in humid coastal Kerala, Assam, and Meghalaya hill slopes.', 'Apply high nitrogen and potash in 4 split doses alongside foliar urea at 3 months.', '/src/assets/images/crop_pineapple_1794930237152.jpg'],
  ['jackfruit', 'Jackfruit', 'Artocarpus heterophyllus', 'Fruit', 'Perennial', 'Deep Lateritic / Alluvial', 'Moderate to High', 'Perennial', '50-80 kg/ha', '30-50 kg/ha', '50-75 kg/ha', '22-35 °C', '70-90%', '5.5-7.0', '140-250 mm', '25 - 40 tons/ha', 'World’s largest tree-borne fruit flourishing in Kerala, Karnataka, Assam, and Tripura.', 'Enrich tree basins annually with 25-40 kg compost and balanced pre-monsoon NPK.', '/src/assets/images/crop_jackfruit_1794930237149.jpg'],
  ['sapota', 'Sapota (Chikoo)', 'Manilkara zapota', 'Fruit', 'Perennial', 'Deep Alluvial / Sandy Loam', 'Moderate', 'Perennial', '60-100 kg/ha', '40-60 kg/ha', '60-90 kg/ha', '22-34 °C', '65-85%', '6.0-8.0', '100-180 mm', '15 - 24 tons/ha', 'Sweet evergreen orchard fruit extensively cultivated in coastal Gujarat, Maharashtra, and Karnataka.', 'Apply organic manure and NPK in two splits at monsoon onset and post-monsoon.', '/src/assets/images/crop_sapota_1794930236948.jpg'],
  ['custardapple', 'Custard Apple (Sitaphal)', 'Annona squamosa', 'Fruit', 'Perennial (Post-Monsoon)', 'Light Loamy / Rocky Gravel', 'Low', 'Perennial', '40-60 kg/ha', '25-40 kg/ha', '40-60 kg/ha', '22-36 °C', '50-75%', '6.0-7.8', '60-100 mm', '8 - 14 tons/ha', 'Drought-hardy semi-arid fruit thriving in Maharashtra, Telangana, and Madhya Pradesh.', 'Apply FYM plus balanced NPK at monsoon onset; light irrigation at fruit set boosts size.', '/src/assets/images/crop_custardapple_1794930236995.jpg'],
  ['amla', 'Amla (Indian Gooseberry)', 'Phyllanthus emblica', 'Fruit', 'Perennial (Winter Harvest)', 'Sandy Loam / Alkaline-Tolerant', 'Low to Moderate', 'Perennial', '50-75 kg/ha', '30-45 kg/ha', '50-70 kg/ha', '18-38 °C', '45-75%', '6.0-8.5', '65-110 mm', '15 - 22 tons/ha', 'Resilient vitamin-C-rich orchard tree suited to marginal and sodic lands of Pratapgarh and Rajasthan.', 'Apply compost and NPK in February and September; spray zinc sulfate to curb fruit necrosis.', '/src/assets/images/crop_amla_1794930238271.jpg'],
  ['lemon', 'Lemon (Kagzi Lime)', 'Citrus limon', 'Fruit', 'Perennial (Year-round)', 'Well-drained Loamy', 'Moderate', 'Perennial', '60-90 kg/ha', '35-50 kg/ha', '50-70 kg/ha', '18-35 °C', '60-80%', '5.5-7.5', '75-130 mm', '15 - 22 tons/ha', 'High-demand acid lime grown across Andhra Pradesh, Maharashtra, and Gujarat.', 'Deliver regular micronutrient sprays (Zn, Fe, B) alongside split organic and NPK feeds.', '/src/assets/images/crop_lemon_1794930238030.jpg'],
  ['fig', 'Fig (Anjeer)', 'Ficus carica', 'Fruit', 'Perennial (Summer)', 'Medium Black / Loamy', 'Low to Moderate', 'Perennial', '40-70 kg/ha', '30-45 kg/ha', '50-80 kg/ha', '18-36 °C', '45-70%', '6.0-7.8', '50-85 mm', '10 - 16 tons/ha', 'Nutrient-dense dryland orchard fruit centered around Pune and dry Deccan plateau belts.', 'Apply organic compost after autumn pruning and potassium sulfate during fruit swelling.', '/src/assets/images/crop_fig_1794930238821.jpg'],
  ['strawberry', 'Strawberry', 'Fragaria × ananassa', 'Fruit', 'Rabi / Cool Highland', 'Sandy Loam (Mulched)', 'Moderate', '90-120 days', '70-100 kg/ha', '50-70 kg/ha', '80-110 kg/ha', '15-25 °C', '65-80%', '5.5-6.5', '60-100 mm', '18 - 26 tons/ha', 'High-value berry crop flourishing in Mahabaleshwar (Maharashtra), Himachal Pradesh, and Meghalaya.', 'Use drip fertigation with calcium nitrate and potassium sulfate on plastic-mulched beds.', '/src/assets/images/crop_strawberry_1794930238673.jpg'],
  ['dragonfruit', 'Dragon Fruit', 'Selenicereus undatus', 'Fruit', 'Perennial (Monsoon-Autumn)', 'Sandy Loam / Well-drained', 'Low to Moderate', 'Perennial', '50-80 kg/ha', '40-60 kg/ha', '70-100 kg/ha', '20-36 °C', '55-80%', '5.5-7.0', '60-120 mm', '12 - 20 tons/ha', 'Drought-tolerant climbing cactus fruit rapidly expanding across Gujarat, Maharashtra, and Karnataka.', 'Feed compost around concrete trellis poles every 4 months; boost potash during flowering.', '/src/assets/images/crop_dragonfruit_1794930239043.jpg'],
  ['jamun', 'Jamun (Black Plum)', 'Syzygium cumini', 'Fruit', 'Perennial (Monsoon)', 'Deep Loamy / Alluvial', 'Moderate', 'Perennial', '40-60 kg/ha', '25-40 kg/ha', '40-60 kg/ha', '22-36 °C', '60-85%', '5.5-8.0', '90-160 mm', '14 - 22 tons/ha', 'Indigenous summer-monsoon fruit tree prized for medicinal anthocyanins across northern and southern India.', 'Apply well-rotted FYM and balanced NPK prior to spring bud break.', '/src/assets/images/crop_jamun_1794930239539.jpg'],

  // Indian Vegetables
  ['potato', 'Potato', 'Solanum tuberosum', 'Vegetable', 'Rabi (Winter)', 'Loose Sandy Loam', 'Moderate', '80-110 days', '120-160 kg/ha', '60-80 kg/ha', '100-130 kg/ha', '15-22 °C', '65-80%', '5.2-6.8', '45-85 mm', '25 - 38 tons/ha', 'India’s largest vegetable crop cultivated intensively across Uttar Pradesh, West Bengal, and Bihar.', 'Apply half N and full P/K at planting; earth up ridges and top-dress remaining N at 30 days.', '/src/assets/images/crop_potato_1794930239953.jpg'],
  ['tomato', 'Tomato', 'Solanum lycopersicum', 'Vegetable', 'Kharif / Rabi / Summer', 'Fertile Well-drained Loam', 'Moderate', '95-120 days', '100-140 kg/ha', '60-90 kg/ha', '80-120 kg/ha', '18-28 °C', '60-75%', '6.0-7.0', '50-90 mm', '35 - 55 tons/ha', 'Major culinary solanaceous crop grown year-round across Andhra Pradesh, Madhya Pradesh, and Karnataka.', 'Stagger nitrogen and potassium via drip lines; spray calcium boron to stop blossom-end rot.', '/src/assets/images/crop_tomato_1794930240971.jpg'],
  ['onion', 'Onion', 'Allium cepa', 'Vegetable', 'Rabi / Kharif', 'Friable Loamy / Alluvial', 'Moderate', '100-130 days', '90-120 kg/ha', '45-60 kg/ha', '50-75 kg/ha', '15-28 °C', '55-75%', '6.0-7.2', '40-75 mm', '22 - 35 tons/ha', 'Essential bulb vegetable led by Nashik (Maharashtra), Madhya Pradesh, and Karnataka.', 'Include elemental sulfur (30 kg/ha) for pungency and shelf life; stop irrigation before neck-fall.', '/src/assets/images/crop_onion_1794930240887.jpg'],
  ['brinjal', 'Brinjal (Eggplant)', 'Solanum melongena', 'Vegetable', 'Year-round', 'Clay Loam / Silt Loam', 'Moderate', '110-140 days', '100-130 kg/ha', '50-70 kg/ha', '50-70 kg/ha', '20-32 °C', '60-80%', '5.8-7.0', '60-110 mm', '30 - 45 tons/ha', 'Staple Indian vegetable cultivated widely in West Bengal, Odisha, Gujarat, and Bihar.', 'Incorporate neem cake during bed preparation and split N across flowering and fruiting flushes.', '/src/assets/images/crop_brinjal_1794930240168.jpg'],
  ['okra', 'Okra (Bhindi)', 'Abelmoschus esculentus', 'Vegetable', 'Kharif / Summer', 'Well-drained Sandy Loam', 'Moderate', '60-85 days', '80-110 kg/ha', '45-60 kg/ha', '45-60 kg/ha', '24-34 °C', '65-85%', '6.0-7.2', '60-110 mm', '12 - 18 tons/ha', 'Fast-harvesting warm-season pod vegetable thriving across Gujarat, West Bengal, and Bihar.', 'Apply FYM plus half N basally; top-dress remaining nitrogen 30 days after sowing.', '/src/assets/images/crop_okra_1794930240881.jpg'],
  ['cauliflower', 'Cauliflower', 'Brassica oleracea var. botrytis', 'Vegetable', 'Rabi (Winter)', 'Rich Loamy / Clay Loam', 'Moderate', '85-115 days', '110-150 kg/ha', '60-80 kg/ha', '60-80 kg/ha', '14-22 °C', '65-80%', '6.0-7.0', '45-80 mm', '22 - 32 tons/ha', 'Cool-season cole crop producing compact white curds across Bihar, West Bengal, and Haryana.', 'Supplement boron and molybdenum to prevent hollow stem and whiptail disorders.', '/src/assets/images/crop_cauliflower_1794930241232.jpg'],
  ['cabbage', 'Cabbage', 'Brassica oleracea var. capitata', 'Vegetable', 'Rabi / Cool Season', 'Fertile Clay Loam', 'Moderate', '85-110 days', '110-140 kg/ha', '55-75 kg/ha', '60-80 kg/ha', '14-24 °C', '65-85%', '6.0-7.0', '50-85 mm', '28 - 42 tons/ha', 'High-yielding leafy head vegetable popular across West Bengal, Odisha, and Assam.', 'Split nitrogen at 25 and 45 days post-transplanting to build firm, crisp heads.', '/src/assets/images/crop_cabbage_1794930241817.jpg'],
  ['spinach', 'Spinach (Palak)', 'Spinacia oleracea', 'Vegetable', 'Rabi / Year-round', 'Fertile Alluvial Loam', 'Moderate', '40-55 days', '70-90 kg/ha', '35-45 kg/ha', '35-45 kg/ha', '15-26 °C', '60-80%', '6.0-7.5', '35-65 mm', '12 - 18 tons/ha', 'Fast-maturing iron-rich leafy green harvested in multiple cuts throughout Indian winters.', 'Apply light urea top-dressing immediately after each leaf cutting for rapid regrowth.', '/src/assets/images/crop_spinach_1794930242161.jpg'],
  ['carrot', 'Carrot', 'Daucus carota', 'Vegetable', 'Rabi (Winter)', 'Deep Loose Sandy Loam', 'Moderate', '75-95 days', '60-80 kg/ha', '45-60 kg/ha', '60-80 kg/ha', '15-23 °C', '55-75%', '6.0-7.0', '40-70 mm', '20 - 30 tons/ha', 'Sweet winter root vegetable grown across Haryana, Punjab, Uttar Pradesh, and hill regions.', 'Avoid fresh uncomposted manure which causes forked roots; prioritize potassium for root color.', '/src/assets/images/crop_carrot_1794930242301.jpg'],
  ['radish', 'Radish (Mooli)', 'Raphanus sativus', 'Vegetable', 'Rabi / Year-round', 'Deep Friable Sandy Loam', 'Moderate', '40-55 days', '50-70 kg/ha', '40-50 kg/ha', '45-60 kg/ha', '14-26 °C', '55-75%', '5.8-7.0', '35-65 mm', '18 - 26 tons/ha', 'Quick-maturing crisp root crop widely planted in West Bengal, Haryana, and Bihar.', 'Prepare deep loose ridges and maintain steady moisture to prevent pithiness and cracking.', '/src/assets/images/crop_radish_1794930243003.jpg'],
  ['bittergourd', 'Bitter Gourd (Karela)', 'Momordica charantia', 'Vegetable', 'Kharif / Summer', 'Well-drained Sandy Loam', 'Moderate', '75-95 days', '70-90 kg/ha', '45-60 kg/ha', '45-60 kg/ha', '24-34 °C', '65-85%', '6.0-7.0', '60-110 mm', '14 - 20 tons/ha', 'Trellised medicinal cucurbit valued across Indian households and commercial vegetable markets.', 'Train vines onto bamboo bowers and top-dress NPK during peak flowering.', '/src/assets/images/crop_bittergourd_1794930243484.jpg'],
  ['bottlegourd', 'Bottle Gourd (Lauki)', 'Lagenaria siceraria', 'Vegetable', 'Kharif / Summer', 'Fertile Alluvial / Loam', 'Moderate', '70-90 days', '70-100 kg/ha', '45-60 kg/ha', '45-60 kg/ha', '24-35 °C', '60-85%', '6.0-7.5', '60-110 mm', '22 - 32 tons/ha', 'Vigorous vining gourd cultivated throughout Uttar Pradesh, Bihar, and Telangana.', 'Enrich planting pits with compost and basal SSP; pinch apical tips to boost female flowers.', '/src/assets/images/crop_bottlegourd_1794930243399.jpg'],
  ['pumpkin', 'Pumpkin (Kaddu)', 'Cucurbita moschata', 'Vegetable', 'Kharif / Summer', 'Sandy Loam / Clay Loam', 'Moderate', '95-120 days', '60-80 kg/ha', '45-60 kg/ha', '50-70 kg/ha', '22-32 °C', '60-80%', '6.0-7.2', '60-105 mm', '20 - 30 tons/ha', 'Long-keeping hardy gourd grown across Odisha, Uttar Pradesh, and West Bengal.', 'Apply compost in pits before sowing; mulch vines to keep developing fruits dry and clean.', '/src/assets/images/crop_pumpkin_1794930244047.jpg'],
  ['cucumber', 'Cucumber (Kheera)', 'Cucumis sativus', 'Vegetable', 'Summer / Kharif', 'Well-drained Sandy Loam', 'Moderate', '55-70 days', '70-90 kg/ha', '45-60 kg/ha', '50-70 kg/ha', '22-32 °C', '65-85%', '5.8-7.0', '55-100 mm', '18 - 28 tons/ha', 'Crisp fast-cropping cucurbit grown extensively in riverbed diara lands and polyhouses.', 'Supply balanced N-K fertigation twice weekly once vines begin vining and fruiting.', '/src/assets/images/crop_cucumber_1794930244643.jpg'],
  ['greenpeas', 'Green Peas', 'Pisum sativum', 'Vegetable', 'Rabi (Winter)', 'Well-drained Loamy', 'Moderate', '70-90 days', '25-40 kg/ha', '50-70 kg/ha', '40-50 kg/ha', '12-22 °C', '60-80%', '6.0-7.2', '40-75 mm', '8 - 12 tons/ha (pods)', 'Sweet cool-season vegetable pod harvested across Uttar Pradesh, Punjab, and Himachal Pradesh.', 'Prioritize phosphorus at sowing and inoculate seed with Rhizobium for heavy pod set.', '/src/assets/images/crop_greenpeas_1794930243811.jpg'],
  ['drumstick', 'Drumstick (Moringa)', 'Moringa oleifera', 'Vegetable', 'Perennial / Year-round', 'Sandy Loam / Red Loam', 'Low to Moderate', '180-240 days (annual)', '45-65 kg/ha', '30-45 kg/ha', '40-55 kg/ha', '24-36 °C', '50-80%', '6.0-8.0', '60-120 mm', '35 - 50 tons/ha', 'Nutritious perennial pod tree led by Tamil Nadu, Andhra Pradesh, and Karnataka.', 'Prune main stems at 1m height for branching and feed compost plus potash every 6 months.', '/src/assets/images/crop_drumstick_1794930244247.jpg'],
  ['sweetpotato', 'Sweet Potato', 'Ipomoea batatas', 'Vegetable', 'Kharif / Rabi', 'Light Sandy Loam', 'Low to Moderate', '105-125 days', '50-75 kg/ha', '40-55 kg/ha', '75-100 kg/ha', '21-32 °C', '60-85%', '5.5-6.8', '70-120 mm', '18 - 26 tons/ha', 'Drought-resilient tuberous crop prominent in Odisha, Kerala, and Uttar Pradesh.', 'Emphasize potassium over nitrogen to favor tuber bulking rather than excessive vine foliage.', '/src/assets/images/crop_sweetpotato_1794930244785.jpg'],
  ['beetroot', 'Beetroot', 'Beta vulgaris', 'Vegetable', 'Rabi (Winter)', 'Deep Friable Loam', 'Moderate', '65-85 days', '70-90 kg/ha', '50-65 kg/ha', '65-85 kg/ha', '14-24 °C', '60-80%', '6.2-7.5', '45-80 mm', '18 - 25 tons/ha', 'Vibrant winter root crop rich in betalains grown in cool plains and Nilgiri hills.', 'Supplement boron to avoid internal black heart and maintain even ridge moisture.', '/src/assets/images/crop_beetroot_1794930246015.jpg'],

  // Indian Spices
  ['turmeric', 'Turmeric (Haldi)', 'Curcuma longa', 'Spice', 'Kharif (Long Duration)', 'Well-drained Red / Clay Loam', 'High', '210-270 days', '100-140 kg/ha', '50-70 kg/ha', '100-140 kg/ha', '22-33 °C', '70-85%', '5.5-7.2', '120-200 mm', '20 - 30 tons/ha (fresh)', 'Golden rhizome spice led by Telangana, Maharashtra, Tamil Nadu, and Odisha.', 'Mulch beds heavily with green leaves; split potash and nitrogen at 45, 90, and 120 days.', '/src/assets/images/crop_turmeric_1794930265297.jpg'],
  ['ginger', 'Ginger (Adrak)', 'Zingiber officinale', 'Spice', 'Kharif / Monsoon', 'Humus-rich Sandy Loam', 'High', '210-240 days', '80-110 kg/ha', '45-60 kg/ha', '80-110 kg/ha', '20-32 °C', '75-90%', '5.5-6.8', '150-240 mm', '15 - 24 tons/ha (fresh)', 'Aromatic rhizome spice thriving in Kerala, Karnataka, Meghalaya, and Sikkim.', 'Apply heavy organic compost plus neem cake to suppress rhizome rot; earth up twice.', '/src/assets/images/crop_ginger_1794930266104.jpg'],
  ['garlic', 'Garlic (Lehsun)', 'Allium sativum', 'Spice', 'Rabi (Winter)', 'Fertile Clay Loam / Alluvial', 'Moderate', '135-160 days', '100-125 kg/ha', '50-65 kg/ha', '50-65 kg/ha', '12-24 °C', '55-75%', '6.0-7.5', '35-65 mm', '9 - 14 tons/ha', 'Pungent winter bulb spice heavily produced in Madhya Pradesh, Rajasthan, and Gujarat.', 'Apply sulfur with basal phosphorus; withhold water 15 days before harvest for tight bulbs.', '/src/assets/images/crop_garlic_1794930265673.jpg'],
  ['chili', 'Chili (Mirchi)', 'Capsicum annuum', 'Spice', 'Kharif / Rabi', 'Black Cotton / Loamy', 'Moderate', '140-180 days', '100-130 kg/ha', '50-65 kg/ha', '50-75 kg/ha', '20-34 °C', '60-80%', '6.0-7.5', '65-120 mm', '2.5 - 4.0 tons/ha (dry)', 'Iconic pungent spice led by Guntur (Andhra Pradesh), Telangana, and Karnataka.', 'Top-dress potassium and calcium after each picking flush to preserve pod color and weight.', '/src/assets/images/crop_chili_1794930266082.jpg'],
  ['blackpepper', 'Black Pepper', 'Piper nigrum', 'Spice', 'Perennial (Highland)', 'Humic Forest Laterite', 'High', 'Perennial', '60-90 kg/ha', '30-45 kg/ha', '80-120 kg/ha', '20-32 °C', '75-95%', '5.5-6.5', '180-280 mm', '1.5 - 3.0 tons/ha (dry)', 'King of spices grown on live shade standards across Kerala, Karnataka, and Tamil Nadu.', 'Apply organic mulch and split NPK around vine bases in May and September.', '/src/assets/images/crop_blackpepper_1794930267198.jpg'],
  ['cardamom', 'Cardamom (Elaichi)', 'Elettaria cardamomum', 'Spice', 'Perennial (Shade)', 'Humic Forest Loam', 'High', 'Perennial', '60-85 kg/ha', '45-60 kg/ha', '100-140 kg/ha', '15-26 °C', '75-95%', '5.0-6.5', '180-300 mm', '0.3 - 0.6 tons/ha (dry)', 'Queen of spices flourishing under dappled evergreen shade in Idukki (Kerala) and Sikkim.', 'Maintain thick forest leaf mulch and apply two split NPK doses pre- and post-monsoon.', '/src/assets/images/crop_cardamom_1794930267002.jpg'],
  ['cumin', 'Cumin (Jeera)', 'Cuminum cyminum', 'Spice', 'Rabi (Winter)', 'Well-drained Sandy Loam', 'Low', '105-120 days', '30-45 kg/ha', '20-30 kg/ha', '15-25 kg/ha', '14-26 °C', '35-60%', '6.5-8.0', '15-40 mm', '0.7 - 1.1 tons/ha', 'Warm-aroma seed spice concentrated in the dry winters of Gujarat and Rajasthan.', 'Apply light basal nitrogen and phosphorus; avoid excess humidity or over-irrigation.', '/src/assets/images/crop_cumin_1794930267054.jpg'],
  ['coriander', 'Coriander (Dhania)', 'Coriandrum sativum', 'Spice', 'Rabi / Year-round', 'Loamy / Black Soil', 'Low to Moderate', '95-115 days (seed)', '45-65 kg/ha', '30-45 kg/ha', '25-35 kg/ha', '15-27 °C', '50-75%', '6.0-7.8', '30-60 mm', '1.2 - 1.8 tons/ha (seed)', 'Dual-purpose leaf herb and seed spice majorly cultivated in Rajasthan and Madhya Pradesh.', 'Apply split nitrogen at sowing and 30 days later; ensure good drainage during flowering.', '/src/assets/images/crop_coriander_1794930268234.jpg'],
  ['fenugreek', 'Fenugreek (Methi)', 'Trigonella foenum-graecum', 'Spice', 'Rabi (Winter)', 'Loamy / Clay Loam', 'Low', '90-115 days (seed)', '20-35 kg/ha', '35-50 kg/ha', '20-30 kg/ha', '12-25 °C', '50-70%', '6.0-7.8', '25-55 mm', '1.4 - 2.0 tons/ha (seed)', 'Nitrogen-fixing spice and leafy green heavily produced in Nagaur (Rajasthan) and Gujarat.', 'Inoculate seed with Rhizobium meliloti and supply basal superphosphate for plump pods.', '/src/assets/images/crop_fenugreek_1794930267606.jpg'],
  ['fennel', 'Fennel (Saunf)', 'Foeniculum vulgare', 'Spice', 'Rabi (Winter)', 'Fertile Sandy Loam', 'Moderate', '150-175 days', '75-95 kg/ha', '40-50 kg/ha', '30-40 kg/ha', '14-26 °C', '45-70%', '6.5-8.0', '30-60 mm', '1.6 - 2.4 tons/ha', 'Sweet aromatic umbellifer seed spice centered in Unjha (Gujarat) and Rajasthan.', 'Split nitrogen at transplanting, 45 days, and umbel initiation; avoid water stress at flowering.', '/src/assets/images/crop_fennel_1794930267911.jpg'],
  ['clove', 'Clove (Laung)', 'Syzygium aromaticum', 'Spice', 'Perennial (Humid)', 'Deep Laterite / Forest Loam', 'High', 'Perennial', '60-100 kg/ha', '40-60 kg/ha', '100-140 kg/ha', '20-32 °C', '75-90%', '5.0-6.5', '150-260 mm', '0.5 - 1.2 tons/ha (dry)', 'Aromatic unopened flower-bud spice grown in Nilgiris, Kanyakumari, and Kerala hills.', 'Apply cattle manure and two equal NPK doses at the onset and end of monsoon.', '/src/assets/images/crop_clove_1794930268481.jpg'],
  ['cinnamon', 'Cinnamon (Dalchini)', 'Cinnamomum verum', 'Spice', 'Perennial (Coastal)', 'Sandy Loam / Lateritic', 'High', 'Perennial', '50-80 kg/ha', '35-50 kg/ha', '70-100 kg/ha', '22-33 °C', '75-90%', '5.0-6.5', '160-250 mm', '0.4 - 0.8 tons/ha (quill)', 'Evergreen inner-bark spice cultivated in coastal Kerala and Konkan homegardens.', 'Coppice shoots after monsoon and feed compost with potash to spur tender bark shoots.', '/src/assets/images/crop_cinnamon_1794930268500.jpg'],
  ['saffron', 'Saffron (Kesar)', 'Crocus sativus', 'Spice', 'Rabi / Highland Autumn', 'Well-drained Karewa Silt Loam', 'Low', 'Perennial (Corm)', '40-60 kg/ha', '35-50 kg/ha', '50-70 kg/ha', '5-20 °C', '50-70%', '6.3-7.8', '30-60 mm', '3 - 5 kg/ha (dry)', 'World’s most prized crimson-stigma spice cultivated on Pampore Karewa uplands in Kashmir.', 'Apply well-decomposed compost and basal phosphorus-potash before August corm planting.', '/src/assets/images/crop_saffron_1794930269197.jpg'],
  ['tamarind', 'Tamarind (Imli)', 'Tamarindus indica', 'Spice', 'Perennial (Dryland)', 'Deep Loamy / Red Soil', 'Very Low', 'Perennial', '40-60 kg/ha', '25-40 kg/ha', '40-60 kg/ha', '24-38 °C', '45-75%', '5.5-8.0', '55-120 mm', '12 - 18 tons/ha (pulp)', 'Long-lived drought-tolerant pod tree central to South and Central Indian souring spice trade.', 'Apply 25 kg FYM and balanced NPK per mature tree annually at first monsoon rains.', '/src/assets/images/crop_tamarind_1794930269834.jpg'],

  // Indian Oilseeds
  ['groundnut', 'Groundnut (Peanut)', 'Arachis hypogaea', 'Oilseed', 'Kharif / Rabi', 'Friable Sandy Loam', 'Low to Moderate', '105-125 days', '20-30 kg/ha', '45-60 kg/ha', '35-45 kg/ha', '24-33 °C', '55-75%', '6.0-7.2', '50-95 mm', '1.8 - 2.8 tons/ha', 'Major oilseed legume thriving in Gujarat, Andhra Pradesh, Tamil Nadu, and Rajasthan.', 'Apply gypsum (400 kg/ha) at pegging stage for calcium and sulfur-rich pod filling.', '/src/assets/images/crop_groundnut_1794930270399.jpg'],
  ['soybean', 'Soybean', 'Glycine max', 'Oilseed', 'Kharif', 'Well-drained Black / Loam', 'Moderate', '95-115 days', '20-30 kg/ha', '60-80 kg/ha', '30-45 kg/ha', '22-32 °C', '65-80%', '6.0-7.5', '65-115 mm', '1.8 - 2.6 tons/ha', 'Leading Kharif protein-oilseed crop across Madhya Pradesh, Maharashtra, and Rajasthan.', 'Inoculate seeds with Bradyrhizobium japonicum and supply basal phosphorus and sulfur.', '/src/assets/images/crop_soybean_1794930270445.jpg'],
  ['mustard', 'Indian Mustard (Sarson)', 'Brassica juncea', 'Oilseed', 'Rabi (Winter)', 'Sandy Loam / Alluvial', 'Low', '110-135 days', '70-95 kg/ha', '35-50 kg/ha', '25-35 kg/ha', '12-24 °C', '45-70%', '6.0-7.8', '25-55 mm', '1.6 - 2.3 tons/ha', 'Premier winter oilseed painting Rajasthan, Haryana, and Uttar Pradesh fields bright yellow.', 'Supply sulfur (30-40 kg/ha) alongside split nitrogen to maximize seed oil content.', '/src/assets/images/crop_mustard_1794930271578.jpg'],
  ['sesame', 'Sesame (Til)', 'Sesamum indicum', 'Oilseed', 'Kharif / Summer', 'Well-drained Sandy Loam', 'Low', '80-95 days', '40-55 kg/ha', '25-35 kg/ha', '20-30 kg/ha', '25-35 °C', '50-75%', '5.8-7.5', '40-75 mm', '0.7 - 1.1 tons/ha', 'Ancient drought-tolerant oilseed grown across Gujarat, West Bengal, Madhya Pradesh, and Rajasthan.', 'Ensure zero waterlogging; apply half nitrogen basally and remainder 30 days after sowing.', '/src/assets/images/crop_sesame_1794930270831.jpg'],
  ['sunflower', 'Sunflower', 'Helianthus annuus', 'Oilseed', 'Kharif / Rabi / Summer', 'Deep Loam / Black Soil', 'Moderate', '90-105 days', '60-85 kg/ha', '50-70 kg/ha', '40-55 kg/ha', '20-30 °C', '50-75%', '6.5-8.0', '45-85 mm', '1.6 - 2.4 tons/ha', 'Photo-insensitive edible oilseed prominent across Karnataka, Maharashtra, and Telangana.', 'Include boron spray at ray-floret stage to improve seed setting and oil percentage.', '/src/assets/images/crop_sunflower_1794930271403.jpg'],

  // Indian Cash Crops & Beverages
  ['sugarcane', 'Sugarcane', 'Saccharum officinarum', 'Cash Crop', 'Annual / Year-round', 'Deep Clay Loam / Alluvial', 'High', '300-365 days', '180-250 kg/ha', '70-90 kg/ha', '90-120 kg/ha', '24-35 °C', '65-85%', '6.0-7.8', '110-180 mm', '80 - 115 tons/ha', 'Major sugar and ethanol crop centered in Uttar Pradesh, Maharashtra, and Karnataka.', 'Split heavy nitrogen across 3 tillering stages and earth up rows before monsoon winds.', '/src/assets/images/crop_sugarcane_1794930270833.jpg'],
  ['tea', 'Tea', 'Camellia sinensis', 'Beverage', 'Perennial (Highland)', 'Acidic Forest Loam', 'High', 'Perennial', '120-160 kg/ha', '35-50 kg/ha', '80-110 kg/ha', '16-28 °C', '75-95%', '4.5-5.5', '180-300 mm', '2.0 - 3.0 tons/ha (made)', 'Shade-nurtured evergreen bush cultivated in Assam, Darjeeling, Nilgiris, and Munnar.', 'Apply ammonium sulfate and potash in 4 foliar/soil splits while keeping soil pH acidic.', '/src/assets/images/crop_tea_1794930271445.jpg'],
  ['arecanut', 'Arecanut (Supari)', 'Areca catechu', 'Cash Crop', 'Perennial (Humid)', 'Deep Laterite / Alluvial', 'High', 'Perennial', '80-110 kg/ha', '35-50 kg/ha', '110-140 kg/ha', '22-34 °C', '75-95%', '5.5-7.0', '160-260 mm', '2.2 - 3.4 tons/ha (chali)', 'Tall slender palm central to Malnad & coastal Karnataka, Kerala, and Assam plantations.', 'Apply 12 kg green leaf/compost per palm plus split NPK at pre- and post-monsoon.', '/src/assets/images/crop_arecanut_1794930271682.jpg'],
  ['cashew', 'Cashew', 'Anacardium occidentale', 'Cash Crop', 'Perennial (Coastal)', 'Coastal Sandy / Laterite', 'Low to Moderate', 'Perennial', '50-80 kg/ha', '25-40 kg/ha', '40-60 kg/ha', '24-36 °C', '65-85%', '5.0-7.0', '100-200 mm', '1.2 - 2.0 tons/ha (raw nut)', 'Export-grade tropical nut tree flourishing along Goa, Maharashtra, Kerala, Andhra, and Odisha coasts.', 'Feed compost and NPK around the drip line post-monsoon; clear undergrowth before flowering.', '/src/assets/images/crop_cashew_1794930272960.jpg'],
] as const;

const GUIDANCE_SEEDS = [
  [
    'Soil Sampling & NPK Testing Best Practices',
    'Soil Health',
    'All Seasons',
    'Accurate composite soil sampling prevents over-fertilization and maximizes ML prediction reliability.',
    [
      'Collect 10–15 soil cores in a zig-zag pattern across the plot at 15 cm root-zone depth.',
      'Avoid sampling within 30 days of fertilizer application or immediately after heavy rainfall.',
      'Air-dry and mix cores into one clean composite sample for lab NPK and pH analysis.',
      'Enter measured lab values directly into the FieldMind recommendation engine.',
    ],
  ],
  [
    'Kharif Monsoon Water & Drainage Management',
    'Irrigation',
    'Kharif',
    'Balancing paddy water retention against root-zone aeration for upland cereals and pulses.',
    [
      'Construct peripheral field bunds and shallow drainage channels prior to monsoon onset.',
      'Maintain 2–5 cm standing water in paddy fields rather than continuous deep flooding.',
      'Use raised-bed planting for maize, cotton, and pulses to prevent collar rot.',
    ],
  ],
  [
    'Integrated Nutrient Management (INM)',
    'Fertilization',
    'All Seasons',
    'Combining organic compost, biofertilizers, and split mineral NPK for sustained yield.',
    [
      'Incorporate 5–8 tons/ha of decomposed farmyard manure two weeks before sowing.',
      'Inoculate legume seeds (chickpea, lentil, mungbean) with Rhizobium culture.',
      'Split nitrogen top-dressing across vegetative and flowering stages to minimize leaching.',
    ],
  ],
  [
    'Soil pH Correction for Acidic & Alkaline Plots',
    'Soil Remediation',
    'Pre-Sowing',
    'Restoring the 6.0–7.5 pH availability window for phosphorus and micronutrients.',
    [
      'Apply agricultural lime (CaCO3) 4 weeks before sowing when soil pH drops below 5.5.',
      'Apply gypsum (CaSO4) and organic mulch to reclaim sodic/alkaline soils above pH 8.2.',
      'Retest composite pH after initial irrigation before planting pH-sensitive crops.',
    ],
  ],
  [
    'Precision Drip & Fertigation Scheduling',
    'Irrigation',
    'Perennial & Fruit',
    'Delivering water-soluble nutrients directly to orchard and high-value vegetable root zones.',
    [
      'Schedule fertigation in weekly or bi-weekly cycles aligned with fruit set and bulking.',
      'Flush drip laterals monthly to prevent mineral precipitation and emitter clogging.',
      'Taper irrigation 10–14 days prior to watermelon or grape harvest to raise brix levels.',
    ],
  ],
  [
    'Pulse-Cereal Crop Rotation Blueprint',
    'Soil Health',
    'Rabi / Summer',
    'Breaking pest cycles and replenishing biological nitrogen after heavy-feeding cereals.',
    [
      'Follow rice or maize harvests with short-duration mungbean, lentil, or chickpea.',
      'Retain crop residues as surface mulch to conserve residual soil moisture.',
      'Reduce starter nitrogen by 20–25 kg/ha in the subsequent cereal cycle.',
    ],
  ],
] as const;

export function seedDatabase(): void {
  // 1. Users
  const existingAdmin = db.prepare('SELECT id FROM users WHERE email = ?').get('admin@fieldmind.ag') as { id: number } | undefined;
  let adminId = existingAdmin?.id;
  if (!adminId) {
    const res = db
      .prepare(
        `INSERT INTO users (full_name, email, password_hash, role, phone, location, farm_size_acres, is_active)
         VALUES (?, ?, ?, 'admin', ?, ?, ?, 1)`,
      )
      .run('Dr. Elena Vance', 'admin@fieldmind.ag', hashPassword('Admin@123'), '+1-555-0101', 'Agronomy Operations HQ', null);
    adminId = Number(res.lastInsertRowid);
  }

  const existingFarmer = db.prepare('SELECT id FROM users WHERE email = ?').get('farmer@fieldmind.ag') as { id: number } | undefined;
  let farmerId = existingFarmer?.id;
  if (!farmerId) {
    const res = db
      .prepare(
        `INSERT INTO users (full_name, email, password_hash, role, phone, location, farm_size_acres, is_active)
         VALUES (?, ?, ?, 'farmer', ?, ?, ?, 1)`,
      )
      .run('Marcus Green', 'farmer@fieldmind.ag', hashPassword('Farmer@123'), '+1-555-0188', 'Central Valley, CA', 42.5);
    farmerId = Number(res.lastInsertRowid);
  }

  // 2. Crops (insert new crops and upgrade legacy shared category photos to crop-specific photos)
  const insertCrop = db.prepare(`
    INSERT OR IGNORE INTO crops (
      slug, name, scientific_name, category, season, soil_type, water_requirement,
      growth_duration_days, optimal_n, optimal_p, optimal_k, optimal_temp,
      optimal_humidity, optimal_ph, optimal_rainfall, expected_yield,
      description, fertilizer_tips, image_url
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const legacyList = LEGACY_SHARED_IMAGES.map(() => '?').join(', ');
  const syncCropImage = db.prepare(
    `UPDATE crops SET image_url = ? WHERE slug = ? AND (image_url IS NULL OR image_url = '' OR image_url IN (${legacyList}))`,
  );
  for (const row of CROP_SEEDS) {
    insertCrop.run(...row);
    syncCropImage.run(row[18], row[0], ...LEGACY_SHARED_IMAGES);
  }

  // 3. Farming Guidance
  const guidanceCount = (db.prepare('SELECT COUNT(*) as c FROM farming_guidance').get() as { c: number }).c;
  if (guidanceCount === 0) {
    const insertGuide = db.prepare(
      'INSERT INTO farming_guidance (title, category, season, summary, steps) VALUES (?, ?, ?, ?, ?)',
    );
    for (const [title, cat, season, summary, steps] of GUIDANCE_SEEDS) {
      insertGuide.run(title, cat, season, summary, JSON.stringify(steps));
    }
  }

  // 4. System Settings
  const defaultSettings: [string, string, string][] = [
    ['site_name', 'FieldMind', 'Platform display name'],
    ['allow_registration', 'true', 'Allow new farmer account registrations'],
    ['confidence_threshold', '0.50', 'Advisory minimum confidence warning threshold'],
    ['maintenance_mode', 'false', 'Enable maintenance banner for non-admin sessions'],
  ];
  const insertSetting = db.prepare(
    'INSERT OR IGNORE INTO system_settings (key, value, description) VALUES (?, ?, ?)',
  );
  for (const [k, v, desc] of defaultSettings) {
    insertSetting.run(k, v, desc);
  }

  // 5. Initial real-ML sample recommendation records (so Farmer History & Admin Analytics start with genuine ML outputs)
  const recCount = (db.prepare('SELECT COUNT(*) as c FROM recommendation_records').get() as { c: number }).c;
  if (recCount === 0) {
    const sampleInputs = [
      { nitrogen: 82, phosphorus: 46, potassium: 41, temperature: 23.8, humidity: 82.0, ph: 6.4, rainfall: 232, soil_note: 'South Paddy Block A' },
      { nitrogen: 115, phosphorus: 45, potassium: 21, temperature: 24.2, humidity: 79.5, ph: 6.9, rainfall: 82, soil_note: 'West Black-Soil Plot' },
      { nitrogen: 38, phosphorus: 67, potassium: 79, temperature: 19.0, humidity: 17.5, ph: 7.2, rainfall: 78, soil_note: 'Winter Rabi Terrace' },
    ];
    const insertParam = db.prepare(`
      INSERT INTO recommendation_parameters (nitrogen, phosphorus, potassium, temperature, humidity, ph, rainfall, soil_note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const insertRec = db.prepare(`
      INSERT INTO recommendation_records (user_id, parameter_id, predicted_crop, confidence, top_predictions, model_version)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const inp of sampleInputs) {
      const pred = mlService.predict(inp);
      const pRes = insertParam.run(
        inp.nitrogen,
        inp.phosphorus,
        inp.potassium,
        inp.temperature,
        inp.humidity,
        inp.ph,
        inp.rainfall,
        inp.soil_note,
      );
      insertRec.run(
        farmerId,
        Number(pRes.lastInsertRowid),
        pred.predicted_crop,
        pred.confidence,
        JSON.stringify(pred.top_predictions),
        pred.model_version,
      );
    }
  }

  // 6. Initial Activity Log
  const actCount = (db.prepare('SELECT COUNT(*) as c FROM user_activities').get() as { c: number }).c;
  if (actCount === 0) {
    db.prepare('INSERT INTO user_activities (user_id, action, details) VALUES (?, ?, ?)').run(
      adminId,
      'SYSTEM_INIT',
      `Database migrated, seeded with ${CROP_SEEDS.length} Indian crops, 6 guidance modules, and trained Random Forest artifacts.`,
    );
  }
}
