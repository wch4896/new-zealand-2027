import type { Place, Stay } from '../types';

// Descriptions, ratings and tags carried over from the original trip page (legacy/index.html).
export const placeContent: Record<string, Pick<Place, 'summary' | 'rating' | 'tags'> & { mustTry?: string[] }> = {
  "chc-airport": {
    "summary": "紐航 NZ063 班機著陸，提取行李並完成動植物檢疫申報。請務必將機上未吃完的生鮮水果棄置於檢疫箱！",
    "rating": {
      "score": 4.6,
      "count": "5,800+"
    }
  },
  "go-rentals": {
    "summary": "領取 Kia Carnival Hybrid 8人座油電休旅。檢查外觀擦痕、胎壓，確認包含零自負額全險 (Zero Excess)。",
    "rating": {
      "score": 4.8,
      "count": "1,920+"
    }
  },
  "chc-supermarket": {
    "summary": "採買建議：先買齊整箱紐西蘭鮮奶、大瓶飲用水、新鮮水果、洋芋片、車上零食與防蚊液！",
    "rating": {
      "score": 4.5,
      "count": "3,400+"
    }
  },
  "chc-botanic": {
    "summary": "佔地廣袤的百年英國莊園風花園，巨木參天、綠意盎然。在回國前最後感受「花園城市」的寧靜與優雅。",
    "rating": {
      "score": 4.8,
      "count": "5,300+"
    }
  },
  "cardboard-cathedral": {
    "summary": "日本建築巨擘坂茂運用硬紙管建造的震後臨時教堂，彩色玻璃透出光影，莊嚴溫暖。",
    "rating": {
      "score": 4.3,
      "count": "2,410"
    },
    "tags": [
      "基督城",
      "抗震紙建築"
    ]
  },
  "arthurs-pass": {
    "summary": "橫貫南阿爾卑斯山脈東西海岸，沿途欣賞壯麗高山峽谷、編織河流與金色晚霞。",
    "rating": {
      "score": 4.8,
      "count": "2,100+"
    }
  },
  "otira-viaduct": {
    "summary": "亞瑟通道途中最佳展望點，俯瞰橫跨巨石河谷的高架橋，也是高山啄羊鸚鵡 Kea 經常出沒之處。",
    "rating": {
      "score": 4.7,
      "count": "1,350+"
    },
    "tags": [
      "公路工程奇蹟"
    ]
  },
  "hokitika": {
    "summary": "漫步海灘欣賞純淨海浪與著名漂流木大字，並在歷史悠久的標誌性鐘樓拍照留念。",
    "rating": {
      "score": 4.7,
      "count": "2,300+"
    }
  },
  "glowworm-dell": {
    "summary": "步道步行1分鐘即可進入天然樹穴，近距離欣賞滿天藍色螢光星海！請關閉手電筒保護生態。",
    "rating": {
      "score": 4.7,
      "count": "1,650+"
    }
  },
  "hokitika-gorge": {
    "summary": "若亞瑟通道車程順暢提前抵達，可順路探訪夢幻奶藍色冰川河谷與雙吊橋，步道平緩好走。",
    "rating": {
      "score": 4.8,
      "count": "2,900+"
    },
    "tags": [
      "冰川融水奇景"
    ]
  },
  "fj-glacier-guides": {
    "summary": "搭乘直升機飛掠壯闊冰瀑降落藍冰核心，穿上冰爪在專業嚮導帶領下鑽入幽藍冰洞與裂縫！",
    "rating": {
      "score": 4.9,
      "count": "2,850+"
    }
  },
  "lake-matheson": {
    "summary": "紐西蘭第一名明信片鏡面湖，在微風不驚的清晨或黃昏漫步，捕捉庫克山與塔斯曼雪山倒影。",
    "rating": {
      "score": 4.7,
      "count": "3,450"
    },
    "tags": [
      "馬瑟森湖",
      "雪山倒影"
    ]
  },
  "okarito-boat": {
    "summary": "直升機若因風雨取消，開車 25 分鐘至奧卡里托潟湖搭乘平靜小艇，穿梭雨林沼澤尋找白鷺鷥。",
    "rating": {
      "score": 4.9,
      "count": "420+"
    },
    "tags": [
      "天候延誤備案"
    ]
  },
  "fj-valley-walk": {
    "summary": "沿著冰川融水礫石山谷徒步至冰川末端觀景台，平坦好走且不受直升機起降天氣限制。",
    "rating": {
      "score": 4.6,
      "count": "1,850+"
    },
    "tags": [
      "地面健行免費"
    ]
  },
  "wildlife-centre": {
    "summary": "直升機天候不佳時的最佳室內備案！近距離觀賞紐西蘭最稀有的 Rowi 奇異鳥孵化保育過程。",
    "rating": {
      "score": 4.5,
      "count": "1,420"
    },
    "tags": [
      "西海岸",
      "雨天首選",
      "雨天室內首選"
    ]
  },
  "haast-pass": {
    "summary": "穿越原始櫸木森林與吊橋，欣賞清澈見底的藍綠色冰川溪流，河底石頭歷歷可數！",
    "rating": {
      "score": 4.8,
      "count": "2,600+"
    }
  },
  "skydive-wanaka": {
    "summary": "俯瞰瓦納卡湖與哈威亞湖雙湖山色，感受 60 秒極速自由落體，心跳與視野的極致狂歡！",
    "rating": {
      "score": 4.7,
      "count": "720"
    },
    "tags": [
      "瓦納卡",
      "高空跳傘"
    ]
  },
  "that-wanaka-tree": {
    "summary": "生長在湖水中的傳奇柳樹，隨四季水位與光影變化，黃昏時分湖面波光粼粼、詩意無比。",
    "rating": {
      "score": 4.4,
      "count": "7,057"
    },
    "tags": [
      "瓦納卡",
      "打卡秘境"
    ]
  },
  "roys-peak": {
    "summary": "世界級健行步道！站在山脊邊緣俯瞰瓦納卡湖如同置身世界之巔，視野遼闊無邊。",
    "rating": {
      "score": 4.8,
      "count": "2,100"
    },
    "tags": [
      "瓦納卡",
      "世界級展望"
    ]
  },
  "diamond-lake": {
    "summary": "比 Roys Peak 更平易近人的絕佳步道！來回僅 2.5 小時，沿途俯瞰鑽石湖倒影與瓦納卡雙湖壯闊景緻。",
    "rating": {
      "score": 4.7,
      "count": "1,120"
    },
    "tags": [
      "瓦納卡",
      "輕鬆景觀步道"
    ]
  },
  "lavender-farm": {
    "summary": "漫步整片紫色薰衣草花海，品嚐薰衣草蜂蜜霜淇淋，園區內還可以近距離餵食可愛羊駝草泥馬！",
    "rating": {
      "score": 4.6,
      "count": "4,650"
    },
    "tags": [
      "瓦納卡",
      "花海草泥馬",
      "療癒草泥馬"
    ]
  },
  "puzzling-world": {
    "summary": "瓦納卡最經典的搞怪視覺錯覺景點！挑戰雙層巨型大迷宮、傾斜幻覺屋，拍照超吸睛。",
    "rating": {
      "score": 4.4,
      "count": "7,800"
    },
    "tags": [
      "瓦納卡",
      "搞怪迷宮打卡",
      "雨天室內熱門"
    ]
  },
  "rippon": {
    "summary": "不跳傘組的浪漫首選！事先官網預約品酒，坐在葡萄園第一排飽覽瓦納卡湖與白雪山峰全景。",
    "rating": {
      "score": 4.8,
      "count": "1,890"
    },
    "tags": [
      "瓦納卡",
      "世界級湖景酒莊",
      "世界級湖景"
    ]
  },
  "wanaka-lakefront": {
    "summary": "沿著湖畔步道散步，享受南島最舒適愜意的度假小鎮氛圍，準備享用豐盛晚餐。",
    "rating": {
      "score": 4.8,
      "count": "2,800+"
    }
  },
  "teanau-glowworm": {
    "summary": "搭雙體船過湖進入神秘萬年溶洞，換乘小木船在靜謐黑暗中仰望岩壁上萬千閃爍藍光星海。",
    "rating": {
      "score": 4.6,
      "count": "1,506"
    },
    "tags": [
      "蒂阿瑙",
      "溶洞星海"
    ]
  },
  "teanau-bird": {
    "summary": "湖畔免費開放的保育園區，親眼目睹一度被認為滅絕的極珍稀紐西蘭國寶「南秧雞 (Takahē)」！",
    "rating": {
      "score": 4.5,
      "count": "1,340"
    },
    "tags": [
      "蒂阿瑙",
      "免費生態園區",
      "國寶瀕危鳥類"
    ]
  },
  "milford-sound": {
    "summary": "穿行於冰川雕鑿的壯闊峽灣中，近距離衝入斯特靈瀑布巨浪水氣，尋找野生海豹、海豚與峽灣企鵝。",
    "rating": {
      "score": 4.7,
      "count": "1,240"
    },
    "tags": [
      "米佛峽灣",
      "世界第八大奇蹟"
    ]
  },
  "glenorchy": {
    "summary": "坐落於瓦卡蒂普湖最北端的小木屋，背景是倒映湖中的壯麗雪山，是無數明信片取景經典。",
    "rating": {
      "score": 4.7,
      "count": "3,200+"
    }
  },
  "dart-river": {
    "summary": "搭快艇深入國家公園辮狀河川，換乘充氣獨木舟在綠松石色隱世水域划行，宛如走入魔戒中土世界。",
    "rating": {
      "score": 4.7,
      "count": "520"
    },
    "tags": [
      "格諾基",
      "魔戒獨木舟"
    ]
  },
  "qt-waterfront": {
    "summary": "穿梭於熱鬧的 Queenstown Mall，選購高品質美麗諾羊毛製品、麥蘆卡蜂蜜與戶外機能裝備。",
    "rating": {
      "score": 4.7,
      "count": "4,800+"
    }
  },
  "skyline": {
    "summary": "搭乘南半球最陡峭纜車登頂眺望瓦卡蒂普湖與雪山全景，連續玩重力斜坡滑車過彎狂飆！",
    "rating": {
      "score": 4.6,
      "count": "1.39萬"
    },
    "tags": [
      "皇后鎮",
      "斜坡滑車"
    ]
  },
  "arrowtown": {
    "summary": "四月秋日楓紅染黃全鎮，漫步十九世紀淘金木屋老街、古老華人聚落，品嚐手作烘焙與咖啡。",
    "rating": {
      "score": 4.7,
      "count": "3,100"
    },
    "tags": [
      "箭鎮",
      "金秋楓紅"
    ]
  },
  "shotover-jet": {
    "summary": "在狹窄的沙特歐瓦岩石峽谷中以時速 85 公里貼壁疾馳，著名的 360 度水上大迴旋，腎上腺素狂飆！",
    "rating": {
      "score": 4.7,
      "count": "4,980"
    },
    "tags": [
      "皇后鎮",
      "紅牛極限飆船",
      "極限心跳 360 度"
    ]
  },
  "onsen": {
    "summary": "俯瞰沙特歐瓦河谷的日式獨立景觀湯屋，電動落地窗緩緩打開面對壯麗雪山，需提前數月預約。",
    "rating": {
      "score": 4.7,
      "count": "3,400"
    },
    "tags": [
      "皇后鎮",
      "IG 爆紅雪山溫泉",
      "雨天極致奢華"
    ]
  },
  "cromwell": {
    "summary": "穿過吉布斯頓葡萄酒谷地，沿途山勢雄奇，前往以甜美溫帶水果聞名的克倫威爾果園小鎮。",
    "rating": {
      "score": 4.7,
      "count": "1,600+"
    }
  },
  "mt-cook-village": {
    "summary": "全紐西蘭光害最低的黃金級暗夜保護區！仰頭肉眼即可清楚看見壯觀的南半球銀河與南十字星！",
    "rating": {
      "score": 4.9,
      "count": "1,800+"
    }
  },
  "hooker-valley": {
    "summary": "穿過三座長懸索吊橋直抵終點冰湖，面對最高峰庫克山雪山與巨大浮冰，是全紐西蘭排名第一的經典健行步道。",
    "rating": {
      "score": 4.8,
      "count": "6,303"
    },
    "tags": [
      "庫克山",
      "全紐第一步道"
    ]
  },
  "hermitage": {
    "summary": "全紐西蘭光害最低的黃金級暗夜保護區！仰頭肉眼即可清楚看見壯觀的南半球銀河與南十字星！",
    "rating": {
      "score": 4.9,
      "count": "1,800+"
    }
  },
  "glacier-explorers": {
    "summary": "搭乘專業快艇穿梭於塔斯曼冰河融水形成的灰色終磧湖，親手觸摸漂浮在湖面上的數百年巨大藍冰！",
    "rating": {
      "score": 4.7,
      "count": "1,680"
    },
    "tags": [
      "庫克山",
      "萬年浮冰觸摸"
    ]
  },
  "kea-point": {
    "summary": "若胡克谷時間有限的最佳替代！來回僅 1 小時，終點觀景台俯瞰繆勒冰河崩積湖與庫克山巨大南壁。",
    "rating": {
      "score": 4.7,
      "count": "1,820"
    },
    "tags": [
      "庫克山",
      "輕鬆平緩短步道"
    ]
  },
  "lake-pukaki": {
    "summary": "湖水因懸浮微細冰川岩粉而呈現不可思議的夢幻乳藍色，盡頭正對著高聳入雲的庫克雪山群峰！",
    "rating": {
      "score": 4.8,
      "count": "2,900+"
    }
  },
  "tekapo": {
    "summary": "特卡波湖水呈現如綠松石般的迷人色澤，坐在湖畔野餐、踩踩冰涼湖水，享受無比放鬆的午後時光。",
    "rating": {
      "score": 4.8,
      "count": "3,800+"
    }
  },
  "good-shepherd": {
    "summary": "石造教堂窗櫺框住綠松石色湖泊與遠方雪山，更是國際暗空保護區的最佳拍攝前景。",
    "rating": {
      "score": 4.6,
      "count": "6,504"
    },
    "tags": [
      "蒂卡波湖",
      "星空石教堂"
    ]
  },
  "mt-john": {
    "summary": "重頭戲登場！搭乘接駁車登上約翰山 (Mt John) 天文台，透過專業巨型天文望遠鏡仰望璀璨南十字星與星團！",
    "rating": {
      "score": 4.8,
      "count": "2,400+"
    }
  },
  "tekapo-springs": {
    "summary": "座落於特卡波湖畔的三座梯田式戶外高山地熱溫泉池，水溫 36-40 度，邊泡湯邊遠眺碧藍湖水極致享受。",
    "rating": {
      "score": 4.5,
      "count": "2,600+"
    },
    "tags": [
      "湖畔雪山泡湯"
    ]
  },
  "food-fat-pipi": {
    "summary": "霍基蒂卡海灘旁超人氣名店，面朝塔斯曼海享用剛出爐的脆皮柴燒披薩。",
    "rating": {
      "score": 4.6,
      "count": "1,450+"
    },
    "tags": [
      "西海岸傳奇"
    ]
  },
  "food-hokitika-sandwich": {
    "summary": "西海岸評分最高三明治店，厚切自製烤牛肉搭配融化起司與酸種麵包，份量極大。",
    "rating": {
      "score": 4.8,
      "count": "890+"
    },
    "tags": [
      "高分熱壓"
    ]
  },
  "food-pedros-lamb": {
    "summary": "基督城傳奇外帶烤羊排，一整塊帶骨羊肩肉慢火烘烤至軟嫩化口，搭配香濃馬鈴薯！",
    "rating": {
      "score": 4.7,
      "count": "1,820+"
    },
    "tags": [
      "慢火烤羊"
    ]
  },
  "food-matheson-cafe": {
    "summary": "座落於馬松森湖步道起點，大片落地窗正對庫克雪山，健行前後喝熱白咖啡配濃郁手工派。",
    "rating": {
      "score": 4.6,
      "count": "1,680+"
    },
    "tags": [
      "雪山落地窗"
    ]
  },
  "food-snake-bite": {
    "summary": "冰川小鎮人氣極高的特色餐酒館，提供熱騰騰刈包、泰式咖哩與多款南島精釀生啤酒。",
    "rating": {
      "score": 4.5,
      "count": "890+"
    },
    "tags": [
      "亞洲風味精釀"
    ]
  },
  "food-betsey-jane": {
    "summary": "溫馨鄉村風格餐館，主打當地肉品慢火燉煮料理，健行消耗體力後大口吃肉的最佳選擇。",
    "rating": {
      "score": 4.7,
      "count": "520+"
    },
    "tags": [
      "暖胃熱湯"
    ]
  },
  "food-francescas": {
    "summary": "全城最熱門義式料理！手工現桿柴燒拿坡里披薩與濃郁黑松露手工寬麵，強烈建議提前訂位。",
    "rating": {
      "score": 4.7,
      "count": "2,150+"
    },
    "tags": [
      "瓦納卡第一名"
    ]
  },
  "food-kai-whakapai": {
    "summary": "當地居民與旅人聚集的湖畔最放鬆據點，戶外座位直對瓦納卡湖，精釀啤酒配香脆炸雞翅。",
    "rating": {
      "score": 4.6,
      "count": "1,920+"
    },
    "tags": [
      "湖景第一排"
    ]
  },
  "food-pembroke": {
    "summary": "就在 Albert Town 民宿旁！紐西蘭年度最佳烘焙坊，酥皮層次分明的法式千層派與杏仁可頌必搶。",
    "rating": {
      "score": 4.8,
      "count": "1,780+"
    },
    "tags": [
      "法式烘焙金牌"
    ]
  },
  "food-big-fig": {
    "summary": "瓦納卡湖畔第一便當首選！玻璃櫃自選香料慢燉羊肉、煙燻排骨，搭配五彩繽紛地中海溫沙拉。",
    "rating": {
      "score": 4.6,
      "count": "1,850+"
    },
    "tags": [
      "Slow Food"
    ]
  },
  "food-federal-diner": {
    "summary": "隱身在小巷弄內的在地人早餐口袋名單，香氣四溢的手沖咖啡與現烤起司司康無人能敵。",
    "rating": {
      "score": 4.7,
      "count": "1,320+"
    },
    "tags": [
      "在地人秘密基地"
    ]
  },
  "food-black-peak": {
    "summary": "超過 40 種口味每日現做手工冰淇淋，天然紐西蘭乳源，水果雪酪濃郁滑順不甜膩。",
    "rating": {
      "score": 4.7,
      "count": "1,150+"
    },
    "tags": [
      "當日鮮做"
    ]
  },
  "food-miles-better": {
    "summary": "蒂阿瑙傳奇排隊美食！烤至金黃酥脆的千層酥皮，內餡包裹滿滿燉煮入味的嫩鹿肉與濃郁肉汁。",
    "rating": {
      "score": 4.7,
      "count": "2,300+"
    },
    "tags": [
      "紐西蘭第一名肉派"
    ]
  },
  "food-fat-duck": {
    "summary": "小鎮評價最高的英式 gastropub，招牌慢燉脆皮豬五花與羊膝肉質軟嫩多汁，搭配在地精釀生啤。",
    "rating": {
      "score": 4.6,
      "count": "1,480+"
    },
    "tags": [
      "慢燉羊膝精釀"
    ]
  },
  "food-paradiso-pizza": {
    "summary": "由義大利家族經營的溫馨餐館，手工薄脆柴燒披薩與海鮮義大利麵份量十足。",
    "rating": {
      "score": 4.5,
      "count": "880+"
    },
    "tags": [
      "道地義大利菜"
    ]
  },
  "food-fergburger": {
    "summary": "皇后鎮無人不知的傳奇排隊美食！招牌巨型純牛肉漢堡肉汁爆漿，搭配切達起司與新鮮洋蔥生菜。",
    "rating": {
      "score": 4.7,
      "count": "15,000+"
    },
    "tags": [
      "CNN評選全球第一"
    ]
  },
  "food-fergbaker": {
    "summary": "Fergburger 家族烘焙名店！熱騰騰鹿肉肉派、經典波士頓奶油派與剛出爐可頌，排隊速度極快。",
    "rating": {
      "score": 4.6,
      "count": "2,300+"
    },
    "tags": [
      "排隊免久候"
    ]
  },
  "food-mrs-ferg": {
    "summary": "吃完漢堡走兩步就是甜點天堂！超過 30 種新鮮食材手工製作的義式 Gelato，開心果與海鹽焦糖超搭。",
    "rating": {
      "score": 4.6,
      "count": "1,890+"
    },
    "tags": [
      "濃郁手工義式"
    ]
  },
  "food-flame-grill": {
    "summary": "皇后鎮湖畔最受好評炭烤餐廳！招牌慢烤秘醬豬肋排香嫩脫骨，搭配多汁肋眼牛排與湖景。",
    "rating": {
      "score": 4.6,
      "count": "3,150+"
    },
    "tags": [
      "炭火煙燻牛排"
    ]
  },
  "food-bespoke-kitchen": {
    "summary": "坐落於天際纜車山腳下，榮獲全紐西蘭最佳早午餐！強調健康有機食材、精緻盤飾與神級肉桂捲。",
    "rating": {
      "score": 4.7,
      "count": "2,800+"
    },
    "tags": [
      "紐西蘭評鑑第一"
    ]
  },
  "food-eriks-fish": {
    "summary": "皇后鎮湖邊人手一盒的經典小吃！選用紐西蘭野生藍鱈魚 (Blue Cod)，外皮金黃酥脆肉質細嫩多汁。",
    "rating": {
      "score": 4.5,
      "count": "1,620+"
    },
    "tags": [
      "正宗炸物小吃"
    ]
  },
  "food-botswana": {
    "summary": "皇后鎮歷史老屋內的奢華餐飲標竿！嚴選紐西蘭最高品質乾式熟成黑金牛排與慢烤法式鴨胸。",
    "rating": {
      "score": 4.6,
      "count": "2,200+"
    },
    "tags": [
      "奢華頂級牛排"
    ]
  },
  "food-patagonia": {
    "summary": "面朝瓦卡蒂普湖的二樓落地窗景！現炸香脆吉拿棒裹滿肉桂糖粉，沾上特濃熱巧克力與冰淇淋。",
    "rating": {
      "score": 4.6,
      "count": "4,100+"
    },
    "tags": [
      "手工甜品老字號"
    ]
  },
  "food-chop-shop": {
    "summary": "隱身在箭鎮老木階梯二樓的超級名店！亞洲與紐西蘭融合的創意料理，每道菜色都令人驚艷。",
    "rating": {
      "score": 4.8,
      "count": "1,450+"
    },
    "tags": [
      "箭鎮隱藏版二樓"
    ]
  },
  "food-high-country-salmon": {
    "summary": "高山冰川活水養殖的 King Salmon，肉質鮮甜肥美、入口即化！生魚片、炙燒握壽司與鮭魚煙燻三明治必點。",
    "rating": {
      "score": 4.7,
      "count": "4,800+"
    },
    "tags": [
      "生魚片即點即吃"
    ]
  },
  "food-hermitage-resto": {
    "summary": "隱士飯店頂級餐廳，整片落地玻璃正對庫克山雪峰，享受精緻紐西蘭熟成牛排與在地紅白酒。",
    "rating": {
      "score": 4.5,
      "count": "1,150+"
    },
    "tags": [
      "落地窗雪峰景觀"
    ]
  },
  "food-old-mountaineers": {
    "summary": "庫克山村內充滿探險家歷史氣息的木造餐館，壁爐柴火燃燒，健行完來碗熱騰騰有機海鮮濃湯極致幸福。",
    "rating": {
      "score": 4.4,
      "count": "1,280+"
    },
    "tags": [
      "溫暖壁爐木屋"
    ]
  },
  "food-shawtys": {
    "summary": "從特威澤爾啟程往特卡波的最佳早午餐停靠點！大份量經典英式早餐、法式吐司與香濃咖啡。",
    "rating": {
      "score": 4.6,
      "count": "1,680+"
    },
    "tags": [
      "豐富早午餐"
    ]
  },
  "food-kohan": {
    "summary": "特卡波湖畔無人不曉的日式名店！落地窗正對土耳其藍湖景，厚切新鮮冰川鮭魚丼便當是鎮店招牌。",
    "rating": {
      "score": 4.6,
      "count": "2,850+"
    },
    "tags": [
      "湖畔第一排生鮭魚丼"
    ]
  },
  "food-astro-cafe": {
    "summary": "坐落於約翰山頂天文台旁，透明玻璃屋建築，坐在室外甲板喝拿鐵，俯瞰整座特卡波湖與遼闊平原！",
    "rating": {
      "score": 4.7,
      "count": "2,300+"
    },
    "tags": [
      "孤獨星球評選全景"
    ]
  },
  "food-fairlie-pie": {
    "summary": "回基督城路上必停傳奇小店！招牌培根五星豬肉派 (Pork Belly with Apple Sauce) 酥脆多汁，人間極品。",
    "rating": {
      "score": 4.8,
      "count": "3,900+"
    },
    "tags": [
      "南島第一名肉派"
    ]
  },
  "food-riverside-market": {
    "summary": "雅芳河畔最美兩層樓室內美食市集！匯聚 30 多家異國美食、甜點、生蠔海鮮與在地精釀啤酒。",
    "rating": {
      "score": 4.7,
      "count": "7,200+"
    },
    "tags": [
      "市中心室內美食市集"
    ]
  },
  "food-c1-espresso": {
    "summary": "由地震後舊郵局改建的超酷咖啡館！點迷你漢堡會經由天花板的金屬氣動管道以時速 140km 飛送到桌前！",
    "rating": {
      "score": 4.6,
      "count": "3,800+"
    },
    "tags": [
      "天花板飛天小漢堡"
    ]
  },
  "chc-city": {
    "summary": "地震後重建的花園城市：紙教堂、港灣藝術、雅芳河與 Riverside Market 都在步行範圍內。",
    "tags": [
      "城市漫步"
    ]
  },
  "avon-punting": {
    "summary": "穿上愛德華時代船夫服的撐篙手帶你沿雅芳河緩緩漂過植物園，約 30 分鐘，很適合倒時差。",
    "tags": [
      "悠閒必玩"
    ]
  },
  "franz-josef": {
    "summary": "西海岸雨林中的冰川小鎮，直升機基地、溫泉、超市都在主街上，晚上很安靜。",
    "tags": [
      "冰川小鎮"
    ]
  },
  "glacier-hot-pools": {
    "summary": "藏在雨林裡的三座戶外溫泉池，健行或直升機後泡一下最舒服，有私人池可預約。",
    "tags": [
      "雨林溫泉"
    ]
  },
  "wanaka": {
    "summary": "比皇后鎮安靜的湖畔小鎮，孤獨樹、Roys Peak、跳傘與湖畔餐廳都集中在這裡。",
    "tags": [
      "湖畔小鎮"
    ]
  },
  "albert-town": {
    "summary": "瓦納卡市區東北約 10 分鐘車程的寧靜小鎮，位於克魯薩河畔，晚上星空清楚。",
    "tags": [
      "安靜住宿區"
    ]
  },
  "te-anau": {
    "summary": "前往米佛峽灣前的最後一個小鎮，湖畔步道、螢火蟲洞碼頭與超市都在鎮中心。",
    "tags": [
      "峽灣門戶"
    ]
  },
  "teanau-lakeside": {
    "summary": "沿著蒂阿瑙湖畔的平坦步道，可走到鳥類保護區，看夕陽很漂亮。",
    "tags": [
      "免費散步"
    ]
  },
  "queenstown": {
    "summary": "南島冒險之都，湖畔市區步行可達 Fergburger、纜車站、碼頭與各大餐廳。",
    "tags": [
      "冒險之都"
    ]
  },
  "nzone": {
    "summary": "皇后鎮的高空跳傘，在瓦卡蒂普湖與卓越山脈上方自由落體，是瓦納卡跳傘的備案。",
    "tags": [
      "極限體驗"
    ]
  },
  "ice-bar": {
    "summary": "全室 -5°C 的冰酒吧，杯子、吧台、雕塑都是冰做的，入場附保暖外套與飲料。",
    "tags": [
      "雨天室內"
    ]
  },
  "tasman-glacier": {
    "summary": "搭直升機降落在紐西蘭最長的塔斯曼冰河上健行，受天候影響，有多次備援時段。",
    "tags": [
      "天候備援"
    ]
  },
  "twizel": {
    "summary": "庫克山與普卡基湖之間的小鎮，超市、加油、餐廳齊全，是庫克山區最方便的據點。",
    "tags": [
      "庫克山據點"
    ]
  },
  "fairlie": {
    "summary": "回基督城路上的小鎮，以冠軍肉派 Fairlie Bakehouse 聞名，離特卡波湖約 30 分鐘。",
    "tags": [
      "肉派小鎮"
    ]
  }
};

export const stayContent: Record<string, Pick<Stay, 'title' | 'subtitle' | 'summary' | 'address'>> = {
  "stay-hokitika": {
    "title": "Hokitika 霍基蒂卡民宿包棟",
    "subtitle": "Hokitika Airbnb 5 Bedrooms",
    "summary": "5 間臥室寬敞舒適，距小鎮中心與海灘極近，自駕停車方便。首日安頓調整時差最佳據點，步行即可前往 Glow Worm Dell 欣賞免費藍光螢火蟲！",
    "address": "Hokitika 小鎮中心周邊（離海灘與市區約 3 分鐘車程）"
  },
  "stay-franz-josef": {
    "title": "Franz Josef 冰川小鎮民宿",
    "subtitle": "Franz Josef Glacier Airbnb",
    "summary": "位於法蘭茲約瑟夫冰川小鎮，附帶完善廚房設備與壁爐，自煮晚餐方便。離明日南下出發點與冰川直升機基地僅數分鐘車程。",
    "address": "Franz Josef Glacier Village（法蘭茲約瑟夫冰川村核心）"
  },
  "stay-albert-town": {
    "title": "Wanaka / Albert Town 「安靜綠洲」民宿",
    "subtitle": "Albert Town Wanaka Airbnb",
    "summary": "環境清幽優美，距瓦納卡市區開車僅 10 分鐘，連住兩晚免去每天收拾行李的繁瑣！走路還能買全紐西蘭第一名法式千層派。",
    "address": "Albert Town, Wanaka（距瓦納卡市中心約 10 分鐘車程）"
  },
  "stay-te-anau": {
    "title": "Te Anau 蒂阿瑙溫馨住宅",
    "subtitle": "Te Anau Lakeside Residence",
    "summary": "安靜舒適住宅，位置極佳，步行即可抵達 RealNZ 蒂阿瑙螢火蟲遊船碼頭與湖畔餐廳，為明日清晨前往米佛峽灣儲備充沛體力。",
    "address": "Te Anau 小鎮湖畔街區（離螢火蟲遊船碼頭步行 5 分鐘）"
  },
  "stay-queenstown": {
    "title": "Queenstown 皇后鎮山丘景觀公寓",
    "subtitle": "Queenstown Hillside Apartment",
    "summary": "位在皇后鎮市區旁的山丘上，可俯瞰瓦卡蒂普湖，開車幾分鐘就到湖畔與各大名店。全行程最精華的 3 晚連住，盡享南島冒險之都！",
    "address": "Queenstown 市區旁山丘（開車約 5 分鐘到市中心）"
  },
  "stay-twizel": {
    "title": "Twizel / Mt Cook 庫克山區景觀住宿",
    "subtitle": "Twizel Holiday Home",
    "summary": "特威澤爾是進入庫克山的最佳補給與住宿門戶，環境靜謐，空間寬敞，自駕停車方便，夜間抬頭即是滿天繁星。",
    "address": "Twizel 庫克山門戶小鎮中心（距庫克山村約 1 小時車程）"
  },
  "stay-fairlie": {
    "title": "Fairlie 費爾利鄉村民宿",
    "subtitle": "Fairlie Airbnb 3 Bedrooms",
    "summary": "最後一晚住在麥肯齊盆地東側的小鎮，離特卡波湖約 30 分鐘，晚上光害少看得到星空。隔天早上先去 Fairlie Bakehouse 買肉派再回基督城。",
    "address": "Fairlie 小鎮周邊"
  }
};
