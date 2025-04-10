const supportTeam = [
  // Customer Support Specialists
  {
    name: 'Finn',
    email: 'finn@vibez.lol',
    role: 'Customer Support Specialist',
  },
  {
    name: 'Jacob',
    email: 'jacob@vibez.lol',
    role: 'Customer Support Specialist',
  },
  {
    name: 'Kyle',
    email: 'kyle@vibez.lol',
    role: 'Customer Support Specialist',
  },
  {
    name: 'Troye',
    email: 'troye@vibez.lol',
    role: 'Customer Support Specialist',
  },
  {
    name: 'Alex',
    email: 'alex@vibez.lol',
    role: 'Customer Support Specialist',
  },
  {
    name: 'Jordan',
    email: 'jordan@vibez.lol',
    role: 'Customer Support Specialist',
  },
  { name: 'Sam', email: 'sam@vibez.lol', role: 'Customer Support Specialist' },
  {
    name: 'Riley',
    email: 'riley@vibez.lol',
    role: 'Customer Support Specialist',
  },

  // Technical Support Engineers
  {
    name: 'Morgan',
    email: 'morgan@vibez.lol',
    role: 'Technical Support Engineer',
  },
  {
    name: 'Taylor',
    email: 'taylor@vibez.lol',
    role: 'Technical Support Engineer',
  },
  {
    name: 'Casey',
    email: 'casey@vibez.lol',
    role: 'Technical Support Engineer',
  },
  { name: 'Drew', email: 'drew@vibez.lol', role: 'Technical Support Engineer' },
  {
    name: 'Quinn',
    email: 'quinn@vibez.lol',
    role: 'Technical Support Engineer',
  },

  // Account Managers
  { name: 'Avery', email: 'avery@vibez.lol', role: 'Account Manager' },
  { name: 'Parker', email: 'parker@vibez.lol', role: 'Account Manager' },
  { name: 'Robin', email: 'robin@vibez.lol', role: 'Account Manager' },
  { name: 'Charlie', email: 'charlie@vibez.lol', role: 'Account Manager' },
  { name: 'Skylar', email: 'skylar@vibez.lol', role: 'Account Manager' },

  // Community Managers
  { name: 'Jamie', email: 'jamie@vibez.lol', role: 'Community Manager' },
  { name: 'Sage', email: 'sage@vibez.lol', role: 'Community Manager' },
  { name: 'Remy', email: 'remy@vibez.lol', role: 'Community Manager' },
  { name: 'Blair', email: 'blair@vibez.lol', role: 'Community Manager' },
  { name: 'Peyton', email: 'peyton@vibez.lol', role: 'Community Manager' },

  // Trust & Safety Team
  {
    name: 'Emerson',
    email: 'emerson@vibez.lol',
    role: 'Trust & Safety Specialist',
  },
  {
    name: 'Phoenix',
    email: 'phoenix@vibez.lol',
    role: 'Trust & Safety Specialist',
  },
  {
    name: 'River',
    email: 'river@vibez.lol',
    role: 'Trust & Safety Specialist',
  },
  {
    name: 'Rowan',
    email: 'rowan@vibez.lol',
    role: 'Trust & Safety Specialist',
  },

  // Compliance Officers
  { name: 'Milo', email: 'milo@vibez.lol', role: 'Compliance Officer' },
  { name: 'Landon', email: 'landon@vibez.lol', role: 'Compliance Officer' },
  { name: 'Carson', email: 'carson@vibez.lol', role: 'Compliance Officer' },
  { name: 'Jaxon', email: 'jaxon@vibez.lol', role: 'Compliance Officer' },
  { name: 'Brayden', email: 'brayden@vibez.lol', role: 'Compliance Officer' },

  // Product Support Specialists
  { name: 'Eden', email: 'eden@vibez.lol', role: 'Product Support Specialist' },
  {
    name: 'Blake',
    email: 'blake@vibez.lol',
    role: 'Product Support Specialist',
  },
  {
    name: 'Jordan',
    email: 'jordan@vibez.lol',
    role: 'Product Support Specialist',
  },
  {
    name: 'Reese',
    email: 'reese@vibez.lol',
    role: 'Product Support Specialist',
  },

  // Billing Support
  {
    name: 'Harper',
    email: 'harper@vibez.lol',
    role: 'Billing Support Specialist',
  },
  {
    name: 'Kennedy',
    email: 'kennedy@vibez.lol',
    role: 'Billing Support Specialist',
  },
  {
    name: 'London',
    email: 'london@vibez.lol',
    role: 'Billing Support Specialist',
  },

  // Ownership Team
  { name: 'Benson', email: 'benson@vibez.lol', role: 'Owner' },
  { name: 'Colin', email: 'colin@vibez.lol', role: 'Owner' },
];

export function getNextSupportMember() {
  // Randomly select a team member
  const randomIndex = Math.floor(Math.random() * supportTeam.length);
  return supportTeam[randomIndex];
}
