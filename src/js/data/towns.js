// Districts and towns of the Northern Province. Map coordinates are town centres.
export const NORTHERN_TOWNS = [
  { town: "Jaffna", district: "Jaffna", lat: 9.6615, lng: 80.0255 },
  { town: "Nallur", district: "Jaffna", lat: 9.6747, lng: 80.03 },
  { town: "Chunnakam", district: "Jaffna", lat: 9.7469, lng: 80.0262 },
  { town: "Chavakachcheri", district: "Jaffna", lat: 9.658, lng: 80.16 },
  { town: "Point Pedro", district: "Jaffna", lat: 9.8167, lng: 80.2333 },
  { town: "Kilinochchi", district: "Kilinochchi", lat: 9.3803, lng: 80.377 },
  { town: "Mannar", district: "Mannar", lat: 8.981, lng: 79.9044 },
  { town: "Mullaitivu", district: "Mullaitivu", lat: 9.2671, lng: 80.8142 },
  { town: "Vavuniya", district: "Vavuniya", lat: 8.7514, lng: 80.4971 },
];

export const NORTHERN_DISTRICTS = [...new Set(NORTHERN_TOWNS.map((t) => t.district))];
