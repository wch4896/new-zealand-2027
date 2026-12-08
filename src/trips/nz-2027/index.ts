import type { Trip } from '../types';
import { activities } from './activities';
import { days } from './days';
import { car, drivingRules, emergency, flights, members } from './info';
import { places } from './places';
import { stays } from './stays';

export const nz2027: Trip = {
  id: 'nz-2027',
  title: '紐西蘭南島自駕 2027',
  countryEn: 'New Zealand',
  timeZone: 'Pacific/Auckland',
  startDate: '2027-03-26',
  endDate: '2027-04-05',
  invitePrefix: 'NZ27',
  currencies: ['NZD', 'TWD', 'SGD'],
  members,
  days,
  places,
  stays,
  activities,
  flights,
  car,
  drivingRules,
  emergency,
};
