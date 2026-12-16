/* Edit this file to configure the workshop. See README.md for examples. */
const BOARD_CONFIG = {
  title: 'Corridor Priority Board',
  storageVersion: 'demo-v1',
  note: 'Illustrative projects and phase timing. Selections are workshop preferences, not funding commitments or approved schedules.',
  horizons: [
    { id: 'short', label: 'Short term', years: '0-4 years', limit: 3 },
    { id: 'mid', label: 'Mid term', years: '5-10 years', limit: 3 },
    { id: 'long', label: 'Long term', years: 'Beyond 10 years', limit: 3 }
  ],
  initial: { '01': 'short', '02': 'short', '03': 'mid', '06': 'mid', '04': 'long', '08': 'long' },
  projects: [
    { id: '01', name: 'Intersection safety improvements', phases: [
      { name: 'Concept review and design', before: 1 }
    ] },
    { id: '02', name: 'Signal coordination upgrades', phases: [
      { name: 'Traffic data collection and timing plan', before: 0 }
    ] },
    { id: '03', name: 'Pedestrian improvements', phases: [
      { name: 'Crossing assessment and concept design', before: 1 }
    ] },
    { id: '04', name: 'New interchange', phases: [
      { name: 'Feasibility study', before: 2 },
      { name: 'Environmental review and preliminary design', before: 1 }
    ] },
    { id: '05', name: 'Access management improvements', phases: [
      { name: 'Access inventory and concept development', before: 1 }
    ] },
    { id: '06', name: 'Roadway widening', phases: [
      { name: 'Feasibility study', before: 2 },
      { name: 'Preliminary engineering', before: 1 }
    ] },
    { id: '07', name: 'Roadway realignment', phases: [
      { name: 'Feasibility and alternatives study', before: 2 },
      { name: 'Environmental review and preliminary design', before: 1 }
    ] },
    { id: '08', name: 'New roadway connection', phases: [
      { name: 'Feasibility study', before: 2 },
      { name: 'Alternatives analysis and preliminary design', before: 1 }
    ] },
    { id: '09', name: 'Shoulder improvements', phases: [
      { name: 'Field review and design', before: 1 }
    ] },
    { id: '10', name: 'Bicycle network gap closure', phases: [
      { name: 'Route assessment and concept design', before: 1 }
    ] }
  ]
};
