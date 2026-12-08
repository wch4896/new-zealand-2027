import type { Stay } from '../types';
import { stayContent } from './content';

const list: Stay[] = [
  { id: 'stay-hokitika', placeId: 'hokitika', city: 'Hokitika', dayIds: ['d1'], checkIn: '15:00', checkOut: '10:00', platform: 'Airbnb', bedrooms: 5, status: 'booked' },
  { id: 'stay-franz-josef', placeId: 'franz-josef', city: 'Franz Josef', dayIds: ['d2'], checkIn: '15:00', checkOut: '10:00', platform: 'Airbnb', bedrooms: 3, status: 'booked' },
  { id: 'stay-albert-town', placeId: 'albert-town', city: 'Albert Town', dayIds: ['d3', 'd4'], checkIn: '15:00', checkOut: '10:00', platform: 'Airbnb', bedrooms: 3, status: 'pending', note: '已送出預訂，等房東確認；離瓦納卡市區約 10 分鐘車程' },
  { id: 'stay-te-anau', placeId: 'te-anau', city: 'Te Anau', dayIds: ['d5'], checkIn: '15:00', checkOut: '10:00', platform: 'Booking.com', bedrooms: 2, status: 'booked' },
  { id: 'stay-queenstown', placeId: 'queenstown', city: 'Queenstown', dayIds: ['d6', 'd7', 'd8'], checkIn: '15:00', checkOut: '10:00', platform: 'Airbnb', bedrooms: 3, status: 'pending', note: '已送出預訂，等房東確認；在山丘上，靠近市區' },
  { id: 'stay-twizel', placeId: 'twizel', city: 'Twizel', dayIds: ['d9'], checkIn: '15:00', checkOut: '10:00', platform: 'Booking.com', bedrooms: 3, status: 'booked', note: '離庫克山村約 1 小時車程' },
  { id: 'stay-fairlie', placeId: 'fairlie', city: 'Fairlie', dayIds: ['d10'], checkIn: '15:00', checkOut: '10:00', platform: 'Airbnb', bedrooms: 3, status: 'booked', note: '離特卡波湖約 30 分鐘車程' },
];

export const stays: Record<string, Stay> = Object.fromEntries(list.map((s) => [s.id, { ...s, ...stayContent[s.id] }]));
