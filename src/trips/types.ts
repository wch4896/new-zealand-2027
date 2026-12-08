export type DayId = `d${number}`;
export type MemberId = string;
export type PlaceId = string;
export type ActivityId = string;
export type StayId = string;

export type RegionId = 'chc' | 'westcoast' | 'glacier' | 'wanaka' | 'teanau' | 'queenstown' | 'mtcook' | 'tekapo';
export type Currency = 'NZD' | 'TWD' | 'SGD';
/** Rough part of day, used when the itinerary has no exact time. */
export type Period = '上午' | '下午' | '晚上';

export interface Member { id: MemberId; name: string; emoji: string; color: string }

export interface PlaceImage { src: string; author: string; license: string; sourceUrl: string }

export interface Menu { mustTry: string[]; priceRange?: string; menuUrl?: string; hoursNote?: string }

export interface Place {
  id: PlaceId;
  kind: 'spot' | 'food' | 'stay' | 'transport' | 'shop';
  name: string;
  nameEn: string;
  region: RegionId;
  lat: number;
  lng: number;
  mapsQuery: string;
  summary?: string;
  /** Google Maps rating as shown on the original trip page. */
  rating?: { score: number; count: string };
  tags?: string[];
  highlights?: string[];
  funFact?: string;
  longIntro?: string;
  images?: PlaceImage[];
  menu?: Menu;
  weatherUrl?: string;
}

export interface ActivitySlot { id: string; dayId: DayId; time: string; label: string; provider?: string }

export interface Activity {
  id: ActivityId;
  name: string;
  placeId: PlaceId;
  weatherDependent: boolean;
  slots: ActivitySlot[];
  participants?: MemberId[];
  tentative?: boolean;
  /** What non-participants do instead. */
  alternative?: string;
}

export interface DayItem {
  time?: string;
  period?: Period;
  label: string;
  placeId?: PlaceId;
  activityId?: ActivityId;
  /** Which slot of the activity this item stands for. */
  slotId?: string;
  tentative?: boolean;
  participants?: MemberId[];
  note?: string;
}

export interface Day {
  id: DayId;
  date: string;
  title: string;
  driveHours?: number;
  driveKm?: number;
  weatherUrl?: string;
  items: DayItem[];
  backups: PlaceId[];
  food: PlaceId[];
  stayId?: StayId;
  routeStops: PlaceId[];
  diaryCloseTime?: string;
  note?: string;
}

export interface Stay {
  id: StayId;
  placeId: PlaceId;
  city: string;
  dayIds: DayId[];
  checkIn: string;
  checkOut: string;
  platform: string;
  bedrooms?: number;
  status: 'booked' | 'pending';
  note?: string;
  title?: string;
  subtitle?: string;
  summary?: string;
  address?: string;
}

export interface FlightLeg { flightNo: string; from: string; to: string; depart: string; arrive: string; note?: string }

export interface FlightGroup {
  id: string;
  label: string;
  memberIds: MemberId[];
  outbound: FlightLeg[];
  inbound: FlightLeg[];
  baggage: string;
}

export interface CarRental {
  company: string;
  model: string;
  pickup: string;
  dropoff: string;
  placeId: PlaceId;
  insurance: string;
  documents: string;
  status: 'booked' | 'pending';
}

export interface EmergencyContact { label: string; phone: string; note: string }

export interface Trip {
  id: string;
  title: string;
  /** Country name in English, printed on stamps. */
  countryEn: string;
  timeZone: string;
  startDate: string;
  endDate: string;
  invitePrefix: string;
  currencies: Currency[];
  members: Member[];
  days: Day[];
  places: Record<PlaceId, Place>;
  stays: Record<StayId, Stay>;
  activities: Record<ActivityId, Activity>;
  flights: FlightGroup[];
  car: CarRental;
  drivingRules: string[];
  emergency: EmergencyContact[];
}
