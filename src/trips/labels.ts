import type { RegionId } from './types';

export const REGION_LABEL: Record<RegionId, string> = {
  chc: '基督城',
  westcoast: '西海岸',
  glacier: '冰川區',
  wanaka: '瓦納卡',
  teanau: '蒂阿瑙',
  queenstown: '皇后鎮',
  mtcook: '庫克山',
  tekapo: '特卡波',
};

export const mapsUrl = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
