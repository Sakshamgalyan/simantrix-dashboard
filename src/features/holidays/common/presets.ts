export const buildYearHolidayPresets = (year: number) => [
  {
    name: "New Year's Day",
    date: `${year}-01-01`,
    isOptional: false,
    description: "Annual New Year public holiday.",
  },
  {
    name: "Republic Day",
    date: `${year}-01-26`,
    isOptional: false,
    description: "National public holiday.",
  },
  {
    name: "International Workers' Day",
    date: `${year}-05-01`,
    isOptional: false,
    description: "Labor Day organization closure.",
  },
  {
    name: "Independence Day",
    date: `${year}-08-15`,
    isOptional: false,
    description: "National public holiday.",
  },
  {
    name: "Gandhi Jayanti",
    date: `${year}-10-02`,
    isOptional: false,
    description: "National public holiday.",
  },
  {
    name: "Christmas Day",
    date: `${year}-12-25`,
    isOptional: false,
    description: "Year-end public holiday.",
  },
];
