/**
 * CivicFlow — Government routing directory (STUB).
 * Static lookup used to route seeded reports to a district/municipality/ward →
 * responsible unit → contact channel so the demo assignment flow works.
 *
 * INTEGRATION POINT: replace with the real government unit directory (brief
 * §10 #9 / build brief §17.5). Shape should be preserved so the UI needs no
 * changes: district → municipalities[] → { wards, units[] { division, contact } }.
 */

export const ROUTING_DIRECTORY = [
  {
    district: 'Kathmandu',
    municipalities: [
      {
        name: 'Kathmandu Metropolitan City',
        wards: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32],
        units: [
          { id: 'kmc-roads', division: 'Roads & Bridges Division', contact: 'roads@kmc.gov.np', phone: '+977-1-4211111' },
          { id: 'kmc-env', division: 'Environment & Waste Management', contact: 'env@kmc.gov.np', phone: '+977-1-4211112' },
          { id: 'kmc-sanitation', division: 'Sanitation Unit', contact: 'sanitation@kmc.gov.np', phone: '+977-1-4211113' },
        ],
      },
      {
        name: 'Kirtipur Municipality',
        wards: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
        units: [
          { id: 'kirtipur-env', division: 'Environment Unit', contact: 'env@kirtipurmun.gov.np', phone: '+977-1-4330463' },
        ],
      },
    ],
  },
  {
    district: 'Kaski',
    municipalities: [
      {
        name: 'Pokhara Metropolitan City',
        wards: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33],
        units: [
          { id: 'pokhara-infra', division: 'Infrastructure Development Division', contact: 'infra@pokharamun.gov.np', phone: '+977-61-463226' },
          { id: 'pokhara-sanitation', division: 'Sanitation Unit', contact: 'sanitation@pokharamun.gov.np', phone: '+977-61-463227' },
        ],
      },
    ],
  },
  {
    district: 'Jhapa',
    municipalities: [
      {
        name: 'Birtamod Municipality',
        wards: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        units: [
          { id: 'birtamod-infra', division: 'Infrastructure Division', contact: 'infra@birtamodmun.gov.np', phone: '+977-23-546255' },
        ],
      },
    ],
  },
];

/** Provincial/utility units that appear in seeded reports. */
export const UTILITY_UNITS = [
  { id: 'nea', division: 'Nepal Electricity Authority (NEA) — local branch', contact: 'distribution@nea.org.np', phone: '1515' },
  { id: 'kukl', division: 'Kathmandu Upatyaka Khanepani Limited (KUKL)', contact: 'complaints@kukl.org.np', phone: '1660-01-33555' },
  { id: 'health-kathmandu', division: 'Health Office Kathmandu', contact: 'hoktm@mohp.gov.np', phone: '+977-1-4253804' },
  { id: 'dor-sindhupalchok', division: 'DoR Road Division Sindhupalchok', contact: 'sindhupalchok@dor.gov.np', phone: '+977-11-402080' },
];

/** Suggest a responsible unit for a category (used by gov assign + aiClient). */
export const SUGGEST_UNIT = (category, district) => {
  const d = ROUTING_DIRECTORY.find((r) => r.district === district);
  const municipal = d && d.municipalities[0];
  const muniUnit = municipal && municipal.units[0];
  switch (category) {
    case 'electricity': return UTILITY_UNITS.find((u) => u.id === 'nea')?.division || 'NEA';
    case 'water': return UTILITY_UNITS.find((u) => u.id === 'kukl')?.division || 'KUKL';
    case 'road': return muniUnit?.division || 'Roads Division';
    case 'sanitation': return municipal?.units.find((u) => u.division.includes('Sanitation'))?.division || muniUnit?.division || 'Sanitation Unit';
    case 'environment': return municipal?.units.find((u) => u.division.includes('Environment'))?.division || muniUnit?.division || 'Environment Unit';
    case 'others': return muniUnit?.division || 'Ward Office';
    default: return muniUnit?.division || 'Ward Office';
  }
};
