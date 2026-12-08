import type { Activity } from '../types';

const skydivers = ['paul', 'misky', 'charlie'];

const list: Activity[] = [
  {
    id: 'glacier',
    name: '冰川直升機健行',
    placeId: 'fj-glacier-guides',
    weatherDependent: true,
    slots: [
      { id: 'glacier-1', dayId: 'd2', time: '下午', label: '第 1 次機會：Franz Josef 下午場', provider: 'Franz Josef Glacier Guides' },
      { id: 'glacier-2', dayId: 'd3', time: '上午', label: '第 2 次機會：Franz Josef 上午場', provider: 'Franz Josef Glacier Guides' },
      { id: 'glacier-3', dayId: 'd3', time: '下午', label: '第 3 次機會：Franz Josef 下午場', provider: 'Franz Josef Glacier Guides' },
      { id: 'glacier-4', dayId: 'd9', time: '下午', label: '第 4 次機會：庫克山 Tasman 冰川下午場', provider: 'Tasman Glacier' },
      { id: 'glacier-5', dayId: 'd10', time: '上午', label: '第 5 次機會：庫克山 Tasman 冰川上午場', provider: 'Tasman Glacier' },
    ],
  },
  {
    id: 'skydive',
    name: '高空跳傘',
    placeId: 'skydive-wanaka',
    weatherDependent: true,
    participants: skydivers,
    alternative: '不跳傘的人：迷惑世界、孤獨樹湖畔散步、Rippon 酒莊品酒（需官網預約）',
    slots: [
      { id: 'skydive-1', dayId: 'd3', time: '下午', label: '第 1 次機會：Skydive Wanaka 下午場', provider: 'Skydive Wanaka' },
      { id: 'skydive-2', dayId: 'd4', time: '上午', label: '第 2 次機會：Skydive Wanaka 上午場', provider: 'Skydive Wanaka' },
      { id: 'skydive-3', dayId: 'd4', time: '下午', label: '第 3 次機會：Skydive Wanaka 下午場', provider: 'Skydive Wanaka' },
      { id: 'skydive-4', dayId: 'd5', time: '上午', label: '第 4 次機會：Skydive Wanaka 上午場', provider: 'Skydive Wanaka' },
      { id: 'skydive-5', dayId: 'd8', time: '上午', label: '第 5 次機會：NZONE 皇后鎮上午場', provider: 'NZONE' },
      { id: 'skydive-6', dayId: 'd8', time: '下午', label: '第 6 次機會：NZONE 皇后鎮下午場', provider: 'NZONE' },
    ],
  },
  {
    id: 'stargazing',
    name: '觀星',
    placeId: 'mt-john',
    weatherDependent: true,
    tentative: true,
    slots: [
      { id: 'stars-1', dayId: 'd9', time: '晚上', label: '第 1 次機會：庫克山無光害觀星' },
      { id: 'stars-2', dayId: 'd10', time: '晚上', label: '第 2 次機會：約翰山天文台觀星團', provider: 'Dark Sky Project' },
    ],
  },
  {
    id: 'glowworm-caves',
    name: '蒂阿瑙螢火蟲洞',
    placeId: 'teanau-glowworm',
    weatherDependent: false,
    tentative: true,
    slots: [{ id: 'glowworm-1', dayId: 'd5', time: '晚上', label: 'RealNZ 晚場', provider: 'RealNZ' }],
  },
  {
    id: 'milford',
    name: '米佛峽灣巴士＋遊船',
    placeId: 'milford-sound',
    weatherDependent: false,
    tentative: true,
    slots: [{ id: 'milford-1', dayId: 'd6', time: '08:00', label: '蒂阿瑙 08:00 巴士出發' }],
  },
  {
    id: 'dart-river',
    name: 'Dart River Funyak＋噴射快艇',
    placeId: 'dart-river',
    weatherDependent: false,
    slots: [{ id: 'dart-1', dayId: 'd7', time: '全日', label: '全日行程', provider: 'Dart River Adventures' }],
  },
  {
    id: 'skyline',
    name: 'Skyline 纜車＋斜坡滑車',
    placeId: 'skyline',
    weatherDependent: false,
    slots: [{ id: 'skyline-1', dayId: 'd8', time: '彈性', label: '時間彈性，可現場買票' }],
  },
];

export const activities: Record<string, Activity> = Object.fromEntries(list.map((a) => [a.id, a]));
