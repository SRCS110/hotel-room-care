// Shared by the server and the browser. No secrets here.
export const ROLES = {
  frontdesk:    { label: 'Front Desk',   tabs: ['daily', 'rooms', 'tickets', 'log'],                mobile: ['daily', 'rooms', 'tickets'] },
  housekeeping: { label: 'Housekeeping', tabs: ['queue', 'rooms', 'inspect', 'log'],                mobile: ['queue', 'rooms', 'inspect'] },
  maintenance:  { label: 'Maintenance',  tabs: ['queue', 'rooms', 'inspect', 'log'],                mobile: ['queue'] },
  manager:      { label: 'Manager',      tabs: ['overview', 'daily', 'tickets', 'rooms', 'inspect', 'linen', 'log', 'staff'], mobile: ['overview', 'daily', 'tickets', 'rooms', 'inspect'] }
};
// Turnover inspections are paused: hidden everywhere, past records kept. Set to true to bring them back.
export const INSPECTIONS = false;
if (!INSPECTIONS) Object.values(ROLES).forEach(r => { r.tabs = r.tabs.filter(t => t !== 'inspect'); r.mobile = r.mobile.filter(t => t !== 'inspect'); });
export const DEPTS = { maintenance: 'Maintenance', housekeeping: 'Housekeeping' };
export const CATS = {
  maintenance: ['Plumbing', 'Electrical', 'HVAC', 'Lock / door', 'TV / tech', 'Furniture', 'Paint / walls', 'Flooring', 'Appliance', 'Safety', 'Other'],
  housekeeping: ['Deep clean', 'Linens', 'Amenities', 'Odor', 'Special request', 'Laundry', 'Other']
};
export const PRIORITIES = ['Low', 'Normal', 'High', 'Urgent'];
export const STATUSES = ['Open', 'In progress', 'On hold', 'Done'];

const mCat = t => /toilet|sink|shower|water|grout|drain|leak|clog|faucet|tub/i.test(t) ? 'Plumbing'
  : /hvac|thermostat|exhaust|\bac\b|a\/c|heat|too cold|too hot/i.test(t) ? 'HVAC'
  : /lock|door|latch|key|card reader/i.test(t) ? 'Lock / door'
  : /tv|phone|outlet|usb|wifi|wi-fi|remote/i.test(t) ? 'TV / tech'
  : /light|bulb|vanity|power/i.test(t) ? 'Electrical'
  : /fridge|coffee|dryer|safe/i.test(t) ? 'Appliance'
  : /smoke|evac/i.test(t) ? 'Safety'
  : /wall|paint|scuff/i.test(t) ? 'Paint / walls'
  : /carpet|floor/i.test(t) ? 'Flooring'
  : /furniture|window|blind|towel bar|chair|desk|bed frame/i.test(t) ? 'Furniture' : 'Other';
const hCat = t => /stain|spot|dirty|hair|dust|clean/i.test(t) ? 'Deep clean'
  : /towel|sheet|linen|pillow|blanket|duvet/i.test(t) ? 'Linens'
  : /coffee|soap|shampoo|amenit|restock|tissue|toilet paper|cups/i.test(t) ? 'Amenities'
  : /odor|smell|smoke/i.test(t) ? 'Odor'
  : /rollaway|crib|request|extra/i.test(t) ? 'Special request'
  : /laundry|robe/i.test(t) ? 'Laundry' : 'Other';
export const guessCat = (dept, text) => (dept === 'housekeeping' ? hCat(text || '') : mCat(text || ''));

export const SESSION_COOKIE = 'rc_session';
export const SESSION_HOURS = 12;
export const MAX_PIN_TRIES = 5;
export const LOCK_MINUTES = 15;

// Daily log sections, in the order of the daily log email.
export const DAILY_SECTIONS = [
  { key: 'notes', label: 'Notes', wide: true },
  { key: 'guest', label: 'Guest Request' },
  { key: 'am', label: 'AM Summary' },
  { key: 'pm', label: 'PM Summary' },
  { key: 'na', label: 'NA Summary' }
];
