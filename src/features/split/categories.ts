import type { IconName } from '../../components/Icon';
import type { Category } from './settle';

export const CATEGORIES: { id: Category; label: string; icon: IconName }[] = [
  { id: 'fuel', label: '油錢', icon: 'fuel' },
  { id: 'grocery', label: '超市', icon: 'cart' },
  { id: 'food', label: '餐廳', icon: 'food' },
  { id: 'activity', label: '活動', icon: 'ticket' },
  { id: 'stay', label: '住宿', icon: 'bed' },
  { id: 'other', label: '其他', icon: 'dots' },
];

export const categoryOf = (id: Category) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];

export const twd = (n: number) => `NT$${Math.abs(n).toLocaleString('en-US')}`;
