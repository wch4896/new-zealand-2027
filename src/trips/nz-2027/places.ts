import type { Menu, Place, RegionId } from '../types';
import { placeContent } from './content';
import { images } from './images';
import { intros } from './intros';

type Extra = Partial<Pick<Place, 'menu' | 'summary' | 'weatherUrl'>>;

function place(
  id: string,
  kind: Place['kind'],
  name: string,
  nameEn: string,
  region: RegionId,
  lat: number,
  lng: number,
  mapsQuery: string,
  extra: Extra = {},
): Place {
  return { id, kind, name, nameEn, region, lat, lng, mapsQuery, ...extra };
}

const food = (id: string, name: string, nameEn: string, region: RegionId, lat: number, lng: number, mustTry: string[], extra: Partial<Menu> = {}) =>
  place(id, 'food', name, nameEn, region, lat, lng, nameEn, { menu: { mustTry, ...extra } });

const list: Place[] = [
  // ---- Christchurch ----
  place('chc-airport', 'transport', '基督城國際機場', 'Christchurch International Airport', 'chc', -43.4895, 172.5323, 'Christchurch Airport'),
  place('go-rentals', 'transport', 'Go Rentals 機場門市', 'Go Rentals Christchurch Airport', 'chc', -43.4912, 172.5409, 'Go Rentals Christchurch Airport'),
  place('chc-supermarket', 'shop', '基督城超市採買', "Pak'nSave Riccarton", 'chc', -43.5309, 172.5927, "Pak'nSave Riccarton Christchurch"),
  place('chc-city', 'spot', '基督城市區', 'Christchurch Central City', 'chc', -43.5321, 172.6362, 'Christchurch Central City'),
  place('avon-punting', 'spot', '雅芳河撐篙船', 'Punting on the Avon', 'chc', -43.5306, 172.6268, 'Punting on the Avon Christchurch'),
  place('chc-botanic', 'spot', '基督城植物園', 'Christchurch Botanic Gardens', 'chc', -43.5308, 172.6219, 'Christchurch Botanic Gardens'),
  place('cardboard-cathedral', 'spot', '基督城紙教堂', 'Cardboard Cathedral', 'chc', -43.5337, 172.6418, 'Cardboard Cathedral Christchurch'),

  // ---- Arthur's Pass & West Coast ----
  place('arthurs-pass', 'spot', '亞瑟通道 73 號景觀公路', "Arthur's Pass", 'westcoast', -42.9431, 171.5647, "Arthur's Pass Village"),
  place('otira-viaduct', 'spot', '奧蒂拉高架橋觀景台', 'Otira Viaduct Lookout', 'westcoast', -42.8597, 171.5711, 'Otira Viaduct Lookout'),
  place('hokitika', 'spot', '霍基蒂卡小鎮與海灘', 'Hokitika Town & Beach', 'westcoast', -42.7167, 170.9667, 'Hokitika Sign Beach', {
    weatherUrl: 'https://www.metservice.com/towns-cities/locations/hokitika',
  }),
  place('glowworm-dell', 'spot', '霍基蒂卡螢火蟲幽谷', 'Hokitika Glow-worm Dell', 'westcoast', -42.7106, 170.9706, 'Glow Worm Dell Hokitika'),
  place('hokitika-gorge', 'spot', '霍基蒂卡峽谷', 'Hokitika Gorge', 'westcoast', -42.9564, 171.0099, 'Hokitika Gorge'),

  // ---- Glacier country ----
  place('franz-josef', 'spot', '法蘭茲約瑟夫冰川小鎮', 'Franz Josef Glacier Village', 'glacier', -43.3889, 170.1833, 'Franz Josef Glacier Village', {
    weatherUrl: 'https://www.metservice.com/towns-cities/locations/franz-josef',
  }),
  place('fj-glacier-guides', 'spot', '法蘭茲約瑟夫冰川直升機健行', 'Franz Josef Glacier Guides', 'glacier', -43.3866, 170.1830, 'Franz Josef Glacier Guides'),
  place('lake-matheson', 'spot', '馬瑟森湖', 'Lake Matheson', 'glacier', -43.4427, 169.9665, 'Lake Matheson Walk'),
  place('glacier-hot-pools', 'spot', '冰川溫泉', 'Glacier Hot Pools', 'glacier', -43.3880, 170.1836, 'Glacier Hot Pools Franz Josef'),
  place('okarito-boat', 'spot', 'Okarito 生態遊船', 'Okarito Eco Boat Tour', 'glacier', -43.2236, 170.1616, 'Okarito Boat Eco Tours'),
  place('fj-valley-walk', 'spot', '法蘭茲約瑟夫冰川谷步道', 'Franz Josef Glacier Valley Walk', 'glacier', -43.4296, 170.1774, 'Franz Josef Glacier Valley Walk car park'),
  place('wildlife-centre', 'spot', '西海岸奇異鳥館', 'West Coast Wildlife Centre', 'glacier', -43.3885, 170.1826, 'West Coast Wildlife Centre'),
  place('haast-pass', 'spot', '哈斯特隘口與藍池', 'Haast Pass & Blue Pools', 'wanaka', -44.1046, 169.3627, 'Blue Pools Track'),

  // ---- Wanaka ----
  place('wanaka', 'spot', '瓦納卡', 'Wanaka', 'wanaka', -44.6943, 169.1321, 'Wanaka', {
    weatherUrl: 'https://www.metservice.com/towns-cities/locations/wanaka',
  }),
  place('albert-town', 'stay', 'Albert Town', 'Albert Town', 'wanaka', -44.6826, 169.1918, 'Albert Town Wanaka'),
  place('skydive-wanaka', 'spot', 'Skydive Wanaka 高空跳傘', 'Skydive Wanaka', 'wanaka', -44.7222, 169.2459, 'Skydive Wanaka'),
  place('that-wanaka-tree', 'spot', '瓦納卡孤獨樹', 'That Wanaka Tree', 'wanaka', -44.6996, 169.1187, 'That Wanaka Tree'),
  place('roys-peak', 'spot', '羅伊峰步道', 'Roys Peak Track', 'wanaka', -44.6993, 169.0558, 'Roys Peak Track Carpark'),
  place('diamond-lake', 'spot', '鑽石湖與洛磯山步道', 'Diamond Lake & Rocky Mountain', 'wanaka', -44.6475, 168.9632, 'Diamond Lake Conservation Area'),
  place('lavender-farm', 'spot', '瓦納卡薰衣草農場', 'Wanaka Lavender Farm', 'wanaka', -44.6823, 169.2032, 'Wanaka Lavender Farm'),
  place('puzzling-world', 'spot', '迷惑世界', 'Puzzling World', 'wanaka', -44.6956, 169.1640, 'Puzzling World Wanaka'),
  place('rippon', 'spot', 'Rippon 湖景酒莊', 'Rippon Vineyard', 'wanaka', -44.7047, 169.0919, 'Rippon Wanaka'),
  place('wanaka-lakefront', 'spot', '瓦納卡湖畔', 'Wanaka Lakefront', 'wanaka', -44.6997, 169.1356, 'Wanaka Lakefront'),

  // ---- Te Anau & Fiordland ----
  place('te-anau', 'spot', '蒂阿瑙', 'Te Anau', 'teanau', -45.4145, 167.7180, 'Te Anau', {
    weatherUrl: 'https://www.metservice.com/towns-cities/locations/te-anau',
  }),
  place('teanau-glowworm', 'spot', '蒂阿瑙螢火蟲洞', 'Te Anau Glowworm Caves (RealNZ)', 'teanau', -45.4159, 167.7187, 'RealNZ Te Anau Visitor Centre'),
  place('teanau-bird', 'spot', '蒂阿瑙鳥類保護區', 'Te Anau Bird Sanctuary', 'teanau', -45.4241, 167.7140, 'Te Anau Bird Sanctuary'),
  place('teanau-lakeside', 'spot', '蒂阿瑙湖畔步道', 'Te Anau Lakeside Walk', 'teanau', -45.4170, 167.7160, 'Te Anau Lakefront'),
  place('milford-sound', 'spot', '米佛峽灣遊船', 'Milford Sound', 'teanau', -44.6715, 167.9256, 'Milford Sound Visitor Terminal', {
    weatherUrl: 'https://www.metservice.com/towns-cities/locations/milford-sound',
  }),

  // ---- Queenstown ----
  place('queenstown', 'spot', '皇后鎮', 'Queenstown', 'queenstown', -45.0312, 168.6626, 'Queenstown', {
    weatherUrl: 'https://www.metservice.com/towns-cities/locations/queenstown',
  }),
  place('glenorchy', 'spot', '格倫諾基', 'Glenorchy', 'queenstown', -44.8500, 168.3870, 'Glenorchy'),
  place('dart-river', 'spot', 'Dart River 充氣獨木舟＋噴射快艇', 'Dart River Funyak & Jet', 'queenstown', -44.8507, 168.3867, 'Dart River Adventures Glenorchy'),
  place('qt-waterfront', 'spot', '皇后鎮碼頭', 'Queenstown Waterfront', 'queenstown', -45.0338, 168.6588, 'Steamer Wharf Queenstown'),
  place('nzone', 'spot', 'NZONE 皇后鎮跳傘', 'NZONE Skydive Queenstown', 'queenstown', -45.0329, 168.6601, 'NZONE Skydive Queenstown'),
  place('skyline', 'spot', 'Skyline 纜車與斜坡滑車', 'Skyline Queenstown & Luge', 'queenstown', -45.0315, 168.6503, 'Skyline Queenstown'),
  place('arrowtown', 'spot', '箭鎮', 'Arrowtown', 'queenstown', -44.9425, 168.8356, 'Buckingham Street Arrowtown'),
  place('shotover-jet', 'spot', 'Shotover 峽谷噴射快艇', 'Shotover Jet', 'queenstown', -44.9927, 168.7051, 'Shotover Jet Queenstown'),
  place('onsen', 'spot', 'Onsen 景觀溫泉', 'Onsen Hot Pools', 'queenstown', -44.9853, 168.6918, 'Onsen Hot Pools Queenstown'),
  place('ice-bar', 'spot', '零下 5 度冰吧', 'Below Zero Ice Bar', 'queenstown', -45.0322, 168.6603, 'Below Zero Ice Bar Queenstown'),
  place('cromwell', 'spot', '克倫威爾', 'Cromwell', 'queenstown', -45.0394, 169.1978, 'Cromwell'),

  // ---- Mt Cook & Mackenzie ----
  place('mt-cook-village', 'spot', '庫克山村', 'Aoraki / Mount Cook Village', 'mtcook', -43.7342, 170.0961, 'Aoraki Mount Cook Village', {
    weatherUrl: 'https://www.metservice.com/national-parks/aoraki-mount-cook',
  }),
  place('hooker-valley', 'spot', '胡克谷步道', 'Hooker Valley Track', 'mtcook', -43.7189, 170.0937, 'Hooker Valley track car park'),
  place('tasman-glacier', 'spot', '塔斯曼冰川直升機健行', 'Tasman Glacier Heli Hike', 'mtcook', -43.7348, 170.0977, 'The Helicopter Line Mount Cook'),
  place('hermitage', 'spot', '隱士飯店觀星', 'Big Sky Stargazing, The Hermitage', 'mtcook', -43.7363, 170.0972, 'The Hermitage Hotel Mount Cook'),
  place('glacier-explorers', 'spot', '塔斯曼冰河湖遊船', 'Glacier Explorers', 'mtcook', -43.7363, 170.0972, 'Glacier Explorers Mount Cook'),
  place('kea-point', 'spot', '啄羊鸚鵡步道', 'Kea Point Track', 'mtcook', -43.7280, 170.0898, 'Kea Point Track'),
  place('lake-pukaki', 'spot', '普卡基湖', 'Lake Pukaki', 'mtcook', -44.1800, 170.1500, 'Lake Pukaki Viewpoint'),
  place('twizel', 'stay', '特威澤爾', 'Twizel', 'mtcook', -44.2575, 170.0989, 'Twizel'),
  place('tekapo', 'spot', '特卡波湖', 'Lake Tekapo', 'tekapo', -44.0047, 170.4772, 'Lake Tekapo', {
    weatherUrl: 'https://www.metservice.com/towns-cities/locations/lake-tekapo',
  }),
  place('good-shepherd', 'spot', '好牧羊人教堂', 'Church of the Good Shepherd', 'tekapo', -44.0048, 170.4853, 'Church of the Good Shepherd Lake Tekapo'),
  place('mt-john', 'spot', '約翰山天文台觀星', 'Dark Sky Project, Mt John Observatory', 'tekapo', -43.9864, 170.4646, 'Dark Sky Project Lake Tekapo'),
  place('tekapo-springs', 'spot', '特卡波溫泉', 'Tekapo Springs', 'tekapo', -44.0021, 170.4699, 'Tekapo Springs'),
  place('fairlie', 'stay', '費爾利', 'Fairlie', 'tekapo', -44.0990, 170.8290, 'Fairlie'),

  // ---- Food (from the old handbook; confirm before going) ----
  food('food-fat-pipi', 'Fat Pipi Pizza 海灘披薩', 'Fat Pipi Pizza Hokitika', 'westcoast', -42.7174, 170.9670, ['Whitebait Pizza（紐西蘭特產銀魚披薩）', 'Smoked Salmon Pizza']),
  food('food-hokitika-sandwich', 'Hokitika Sandwich Company 手作三明治', 'Hokitika Sandwich Company', 'westcoast', -42.7178, 170.9681, ['Pastrami Reuben 熱壓三明治', 'Roast Beef Sandwich']),
  food('food-pedros-lamb', "Pedro's 慢烤羊肩排（外帶）", "Pedro's House of Lamb Christchurch", 'chc', -43.5317, 172.6000, ['Roast Lamb Shoulder with Scalloped Potatoes']),
  food('food-matheson-cafe', 'Matheson Cafe 景觀咖啡館', 'Matheson Cafe', 'glacier', -43.4445, 169.9707, ['Flat White', 'Beef & Ale Pie', 'Venison Burger']),
  food('food-snake-bite', 'Snake Bite Brewery 精釀餐館', 'Snake Bite Brewery Franz Josef', 'glacier', -43.3883, 170.1829, ['Pork Belly Baos', 'Craft Beer Tasting Paddle']),
  food('food-betsey-jane', 'Betsey Jane Eatery 歐風小館', 'Betsey Jane Eatery', 'glacier', -43.3879, 170.1832, ['Slow Cooked Lamb Shank', 'Seafood Chowder']),
  food('food-francescas', "Francesca's 義大利餐廳", "Francesca's Italian Kitchen Wanaka", 'wanaka', -44.6983, 169.1378, ['Truffle Polenta Fries', 'Woodfired Pizza']),
  food('food-kai-whakapai', 'Kai Whakapai 湖畔餐酒館', 'Kai Whakapai Wanaka', 'wanaka', -44.6996, 169.1350, ['Wanaka 當地生啤', 'Crispy Chicken Burger']),
  food('food-pembroke', 'Pembroke Pâtisserie 千層酥', 'Pembroke Patisserie Albert Town', 'wanaka', -44.6826, 169.1925, ['Custard Mille-Feuille', 'Almond Croissant']),
  food('food-big-fig', 'Big Fig 慢烤羊肉盤', 'Big Fig Wanaka', 'wanaka', -44.6987, 169.1372, ['Slow Cooked Lamb', 'Pomegranate Glazed Meatballs']),
  food('food-federal-diner', 'Federal Diner 早午餐', 'Federal Diner Wanaka', 'wanaka', -44.6985, 169.1361, ['Cheese Scones', 'Brioche French Toast']),
  food('food-black-peak', 'Black Peak Gelato 手工冰淇淋', 'Black Peak Gelato Wanaka', 'wanaka', -44.6994, 169.1353, ['Feijoa Sorbet', 'Salted Caramel']),
  food('food-miles-better', 'Miles Better Pies 鹿肉派', 'Miles Better Pies Te Anau', 'teanau', -45.4140, 167.7185, ['Venison Pie', 'Creamy Chicken and Mushroom Pie']),
  food('food-fat-duck', 'The Fat Duck 餐酒館', 'The Fat Duck Te Anau', 'teanau', -45.4143, 167.7177, ['Braised Lamb Shank', 'Crispy Pork Belly']),
  food('food-paradiso-pizza', 'Pizzeria Paradiso 柴燒披薩', 'Ristorante Pizzeria Paradiso Te Anau', 'teanau', -45.4144, 167.7184, ['Quattro Formaggi Pizza', 'Spaghetti Marinara']),
  food('food-fergburger', 'Fergburger 巨無霸漢堡', 'Fergburger Queenstown', 'queenstown', -45.0318, 168.6588, ['The Fergburger with Cheese', 'Sweet Bambi（鹿肉漢堡）'], { hoursNote: '排隊人潮多，可先電話點餐' }),
  food('food-fergbaker', 'Fergbaker 烘焙坊', 'Fergbaker Queenstown', 'queenstown', -45.0318, 168.6590, ['Pork Belly Pie', 'Boston Cream Bun']),
  food('food-mrs-ferg', 'Mrs Ferg 義式冰淇淋', 'Mrs Ferg Gelateria Queenstown', 'queenstown', -45.0334, 168.6596, ['Pistachio', 'Feijoa Gelato']),
  food('food-flame-grill', 'Flame Bar & Grill 炭烤肋排', 'Flame Bar & Grill Queenstown', 'queenstown', -45.0325, 168.6613, ['Flame Classic Ribs', '21-day Ribeye']),
  food('food-bespoke-kitchen', 'Bespoke Kitchen 早午餐', 'Bespoke Kitchen Queenstown', 'queenstown', -45.0302, 168.6576, ['Eggs Benedict on Rosti', 'Cinnamon Brioche']),
  food('food-eriks-fish', "Erik's Fish and Chips 炸魚薯條", "Erik's Fish and Chips Queenstown", 'queenstown', -45.0332, 168.6592, ['Fresh Blue Cod', 'Fried Kiwifruit']),
  food('food-botswana', 'Botswana Butchery 湖畔肉舖', 'Botswana Butchery Queenstown', 'queenstown', -45.0336, 168.6604, ['Angus Ribeye', 'Duck Breast']),
  food('food-patagonia', 'Patagonia Chocolates 巧克力', 'Patagonia Chocolates Queenstown', 'queenstown', -45.0336, 168.6598, ['Churros with Dulce de Leche', 'Hot Chocolate']),
  food('food-chop-shop', 'The Chop Shop 箭鎮早午餐', 'The Chop Shop Food Merchants Arrowtown', 'queenstown', -44.9418, 168.8335, ['Pork Belly Benedict', 'Turkish Eggs']),
  food('food-high-country-salmon', 'High Country Salmon 鮭魚農場', 'High Country Salmon Twizel', 'mtcook', -44.2324, 170.1078, ['Sashimi Box', 'Salmon Burger']),
  food('food-hermitage-resto', 'Hermitage Panorama 景觀餐廳', 'Panorama Room The Hermitage', 'mtcook', -43.7363, 170.0972, ['Canterbury Beef Fillet', 'South Island Salmon']),
  food('food-old-mountaineers', 'Old Mountaineers Cafe', "The Old Mountaineers' Cafe Mount Cook", 'mtcook', -43.7347, 170.0966, ['Hot Seafood Chowder', 'Mountaineer Burger']),
  food('food-shawtys', "Shawty's 特威澤爾名店", "Shawty's Twizel", 'mtcook', -44.2573, 170.0983, ["Shawty's Big Breakfast", 'Eggs Royale']),
  food('food-kohan', 'Kohan 湖畔日式料理', 'Kohan Restaurant Lake Tekapo', 'tekapo', -44.0045, 170.4781, ['Salmon Bowl', 'Teriyaki Beef Bento']),
  food('food-astro-cafe', 'Astro Cafe 天文台咖啡', 'Astro Cafe Mt John', 'tekapo', -43.9864, 170.4646, ['Flat White', 'Carrot Cake']),
  food('food-fairlie-pie', 'Fairlie Bakehouse 冠軍肉派', 'Fairlie Bakehouse', 'tekapo', -44.0985, 170.8279, ['Pork Belly & Apple Sauce Pie', 'Smoked Salmon & Bacon Pie']),
  food('food-riverside-market', 'Riverside Market 河畔市集', 'Riverside Market Christchurch', 'chc', -43.5340, 172.6327, ['Greek Souvlaki', 'Gelato & Waffles']),
  food('food-c1-espresso', 'C1 Espresso 飛天漢堡', 'C1 Espresso Christchurch', 'chc', -43.5357, 172.6381, ['Pneumatic Tube Sliders', 'Cold Drip Coffee']),
];

function withContent(p: Place): Place {
  const { mustTry, ...rest } = placeContent[p.id] ?? {};
  const menu = p.menu ?? (mustTry ? { mustTry } : undefined);
  return { ...p, ...rest, ...intros[p.id], ...(images[p.id] ? { images: images[p.id] } : {}), ...(menu ? { menu } : {}) };
}

export const places: Record<string, Place> = Object.fromEntries(list.map((p) => [p.id, withContent(p)]));
