import {addDays, Hospital, iso, State} from './logic';

// Everything here is invented sample data. No real insurer, hospital, doctor, phone number or address.
export const HOSPITALS: Hospital[] = [
  {id: 'h1', name: 'Al Noor General Hospital', category: 'General & Primary Care', address: 'Sample Street 22A', distance: '2.3 km', open: '00:00', close: '23:59', photo: 'tower'},
  {id: 'h2', name: 'Cedar Dental & Oral Clinic', category: 'Dental & Oral Health', address: 'Sample Avenue 8', distance: '3.1 km', open: '09:00', close: '21:00', photo: 'colorful'},
  {id: 'h3', name: 'Mindwell Behavioral Center', category: 'Mental & Behavioral Health', address: 'Sample Square 14', distance: '4.8 km', open: '10:00', close: '19:00', photo: 'glass'},
  {id: 'h4', name: 'Northgate Medical Center', category: 'General & Primary Care', address: 'Sample Road 5', distance: '6.0 km', open: '08:00', close: '23:30', photo: 'clinic'},
];
export const CATEGORIES = ['General & Primary Care', 'Dental & Oral Health', 'Mental & Behavioral Health'];

export const DOCTORS = [
  {id: 'd1', name: 'Dr. Salma Farouk', specialty: 'General practice'},
  {id: 'd2', name: 'Dr. Omar Nasser', specialty: 'Internal medicine'},
  {id: 'd3', name: 'Dr. Dina Mansour', specialty: 'Dermatology'},
];

export const EVENTS = [
  {id: 'e1', tag: 'News', title: 'Why small habits lower claims more than big plans', photo: 'typing',
    body: 'Sample article, written as placeholder content. Short routines, like a yearly check-up and keeping prescriptions in one place, make claims easier to file because the paperwork already exists. This text is placeholder content written for the app, not insurer advice.'},
  {id: 'e2', tag: 'Event Recap', title: 'A short guide to filing a claim without missing a receipt', photo: 'hand',
    body: 'Sample article, written as placeholder content. Photograph the receipt the same day, write the date and what it was for, and keep the original. In this app a claim is a note on your phone; always follow your insurer\'s own process to actually submit it.'},
];

export const seedState = (now: Date): State => ({
  v: 1,
  member: {name: 'Layla Hassan', tier: 'Premium'},
  policies: [
    {id: 'p1', name: 'Family Health Plan', kind: 'Health', number: 'WQ-4820-1937-06'},
    {id: 'p2', name: 'Dental Cover', kind: 'Dental', number: 'WQ-5531-0482-11'},
    {id: 'p3', name: 'Term Life', kind: 'Life', number: 'WQ-7710-2265-03'},
  ],
  premiums: [
    {id: 'pr1', policyId: 'p1', amountMinor: 148000, due: iso(addDays(now, 27)), paid: []},
    {id: 'pr2', policyId: 'p2', amountMinor: 42298, due: iso(addDays(now, 33)), paid: []},
    {id: 'pr3', policyId: 'p3', amountMinor: 42000, due: iso(addDays(now, 41)), paid: []},
  ],
  claims: [
    {id: 'c1', policyId: 'p1', type: 'Consultation', date: iso(addDays(now, -9)), amountMinor: 45000, note: 'Sample claim: GP visit', status: 'submitted', created: iso(addDays(now, -8)), sample: true},
    {id: 'c2', policyId: 'p2', type: 'Dental', date: iso(addDays(now, -3)), amountMinor: 120000, note: 'Sample claim: filling', status: 'draft', created: iso(addDays(now, -3)), sample: true},
  ],
  teleRequests: [],
  favorites: [],
  goals: [
    {id: 'g1', label: 'Walk 6,000 steps', points: 10, doneOn: []},
    {id: 'g2', label: 'Drink 2 litres of water', points: 5, doneOn: []},
    {id: 'g3', label: 'Sleep 7 hours', points: 10, doneOn: []},
    {id: 'g4', label: 'Take prescribed medicine', points: 15, doneOn: []},
  ],
});
