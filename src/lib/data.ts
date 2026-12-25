export type CityId = "ikeja" | "bodija";

export interface Stop {
  id: string;
  city: CityId;
  n: number;
  name: string;
  area: string;
  category: string;
  icon: string;
  visited: boolean;
  large: boolean;
  lat: number | null;
  lng: number | null;
  tip: string;
  best: string;
  cost: string;
}

export interface Quest {
  id: string;
  city: CityId;
  name: string;
  icon: string;
  color: string;
  shadow: string;
  stops: string[];
  time: string;
  cost: string;
}

export const CITIES: Record<
  CityId,
  { label: string; sub: string; icon: string }
> = {
  ikeja: { label: "Ikeja", sub: "Lagos", icon: "🌆" },
  bodija: { label: "Bodija", sub: "Ibadan", icon: "🌳" },
};

// Coordinates are only baked in where a public source matched the place by
// name and area during the prototype build (11 of 24). The rest stay null and
// are shown as "Pin to verify" with a Google Maps search link. Do not guess.
export const STOPS: Stop[] = [
  { id: "kalakuta", city: "ikeja", n: 1, name: "Kalakuta Republic Museum", area: "Off Allen Avenue, Ikeja", category: "Museum & culture", icon: "🏛️", visited: false, large: false, lat: 6.60296, lng: 3.3486, tip: "Meet at the entrance on Gbemisola Street side and take your photo where the museum name is visible.", best: "Daytime, opening times to verify", cost: "₦ · estimate to verify" },
  { id: "kap", city: "ikeja", n: 2, name: "KAP Cinema", area: "Off Allen Avenue, Ikeja", category: "Cinema", icon: "🎬", visited: false, large: false, lat: null, lng: null, tip: "Check the day's film times before you set out, then meet by the cinema entrance for your photo.", best: "Afternoon or evening, showtimes to verify", cost: "₦₦ · estimate to verify" },
  { id: "panarottis-omole", city: "ikeja", n: 3, name: "Panarottis Pizza Omole", area: "Omole Phase 1 main gate, Ogunnusi Road", category: "Pizza restaurant", icon: "🍕", visited: false, large: true, lat: 6.637253, lng: 3.355351, tip: "Main gate stop. Photo by the Panarottis sign so the place is recognisable.", best: "Lunch or dinner, hours to verify", cost: "₦₦ · estimate to verify" },
  { id: "icm", city: "ikeja", n: 4, name: "Ikeja City Mall", area: "Alausa, Ikeja", category: "Mall", icon: "🛍️", visited: true, large: true, lat: 6.6143785, lng: 3.357768, tip: "Easy meeting point. Photo by a main entrance; GPS can drift indoors, so the photo is your main proof.", best: "Late morning onwards, hours to verify", cost: "₦₦ · estimate to verify" },
  { id: "jjt", city: "ikeja", n: 5, name: "JJT Park", area: "Alausa, Ikeja", category: "Park", icon: "🌳", visited: false, large: true, lat: null, lng: null, tip: "Open-air stop. Photo at the park sign or main gate so the place is recognisable.", best: "Morning or late afternoon, hours to verify", cost: "₦ · estimate to verify" },
  { id: "shrine", city: "ikeja", n: 6, name: "New Afrika Shrine", area: "Agidingbi, Ikeja", category: "Live music", icon: "🎶", visited: true, large: false, lat: 6.6228424, lng: 3.3568858, tip: "This one comes alive in the evening. Photo by the entrance before you go in.", best: "Evening, event nights to verify", cost: "₦₦ · estimate to verify" },
  { id: "computer-village", city: "ikeja", n: 7, name: "Computer Village", area: "Ikeja", category: "Tech market", icon: "🛒", visited: true, large: true, lat: 6.5942452, lng: 3.3402182, tip: "Busy market streets. Agree one exact meeting corner with your group before you split up.", best: "Daytime, market hours to verify", cost: "₦ · estimate to verify" },
  { id: "ndubuisi", city: "ikeja", n: 8, name: "Ndubuisi Kanu Park", area: "Alausa, Ikeja", category: "Park", icon: "🌿", visited: false, large: true, lat: null, lng: null, tip: "Green, quiet stop near JJT Park. Photo at the gate or park sign.", best: "Morning or late afternoon, hours to verify", cost: "₦ · estimate to verify" },
  { id: "norma-omole", city: "ikeja", n: 9, name: "Norma Omole", area: "Ogunnusi Road, opposite Mother and Child Hospital, Omole Phase 1", category: "Suya & restaurant", icon: "🍢", visited: false, large: true, lat: 6.635760, lng: 3.354122, tip: "Open 24 hours. Photo by the Norma sign or with your order.", best: "Any time, open 24 hours", cost: "₦₦ · estimate to verify" },
  { id: "kilimanjaro-omole", city: "ikeja", n: 10, name: "Kilimanjaro Omole", area: "Plot 45 Block 3 Ogunnusi Road, Omole main gate", category: "Fast food restaurant", icon: "🍗", visited: false, large: true, lat: 6.637507, lng: 3.356041, tip: "Main gate stop. Photo by the Kilimanjaro sign so the place is recognisable.", best: "Daytime to evening, hours to verify", cost: "₦₦ · estimate to verify" },
  { id: "ofada-boy", city: "ikeja", n: 11, name: "Ofada Boy", area: "Ikeja", category: "Ofada rice spot", icon: "🍛", visited: false, large: false, lat: null, lng: null, tip: "Come hungry. Photo of your plate counts, make the place recognisable if you can.", best: "Lunch, hours to verify", cost: "₦₦ · estimate to verify" },
  { id: "uni-suya", city: "ikeja", n: 12, name: "University of Suya", area: "Allen Avenue, Ikeja", category: "Suya spot", icon: "🍢", visited: true, large: false, lat: null, lng: null, tip: "Evening suya stop on Allen. Photo at the spot with your order.", best: "Evening, hours to verify", cost: "₦₦ · estimate to verify" },
  { id: "bodija-market", city: "bodija", n: 1, name: "Bodija Market", area: "Bodija, Ibadan", category: "Market", icon: "🛒", visited: true, large: true, lat: 7.4359015, lng: 3.9157404, tip: "Big, busy market. Agree an exact meeting point at an entrance before anyone wanders in.", best: "Morning, market hours to verify", cost: "₦ · estimate to verify" },
  { id: "amala-skye", city: "bodija", n: 2, name: "Amala Skye (Ose Olorun)", area: "Bodija, Ibadan", category: "Amala spot", icon: "🍲", visited: true, large: false, lat: null, lng: null, tip: "The amala stop. Photo of your plate or by the entrance sign.", best: "Lunch, hours to verify", cost: "₦₦ · estimate to verify" },
  { id: "nature-treats", city: "bodija", n: 3, name: "Nature Treats Cafe", area: "Old Bodija, Ibadan", category: "Cafe", icon: "☕", visited: true, large: false, lat: null, lng: null, tip: "Slow cafe stop in Old Bodija. Photo with your drink or by the sign.", best: "Morning to afternoon, hours to verify", cost: "₦₦ · estimate to verify" },
  { id: "cafe-one-bodija", city: "bodija", n: 4, name: "Cafe One", area: "Bodija, Ibadan", category: "Cafe & workspace", icon: "☕", visited: false, large: false, lat: null, lng: null, tip: "Coffee and a reset. Photo by the cafe sign or with your cup.", best: "Morning to afternoon, hours to verify", cost: "₦₦ · estimate to verify" },
  { id: "agodi", city: "bodija", n: 5, name: "Agodi Gardens", area: "Agodi, Ibadan", category: "Gardens", icon: "🌿", visited: true, large: true, lat: 7.4093254, lng: 3.8982644, tip: "Green and relaxed. Photo at the entrance or a recognisable spot inside.", best: "Morning or late afternoon, hours to verify", cost: "₦ · estimate to verify" },
  { id: "ui-zoo", city: "bodija", n: 6, name: "University of Ibadan Zoological Garden", area: "UI, Ibadan", category: "Zoo", icon: "🦁", visited: true, large: true, lat: null, lng: null, tip: "Give this one time. Photo at the zoo entrance; GPS inside a big site can wander.", best: "Morning, opening times to verify", cost: "₦₦ · estimate to verify" },
  { id: "ultima", city: "bodija", n: 7, name: "Ultima Restaurant", area: "Bodija, Ibadan", category: "Restaurant", icon: "🍽️", visited: true, large: false, lat: null, lng: null, tip: "Sit-down food stop. Photo at the table or entrance.", best: "Lunch or dinner, hours to verify", cost: "₦₦₦ · estimate to verify" },
  { id: "cafe-chrysalis", city: "bodija", n: 8, name: "Cafe Chrysalis", area: "Old Bodija, Ibadan", category: "Cafe", icon: "☕", visited: false, large: false, lat: null, lng: null, tip: "Quiet cafe stop. Photo by the sign or with your order.", best: "Morning to afternoon, hours to verify", cost: "₦₦ · estimate to verify" },
  { id: "ibachi", city: "bodija", n: 9, name: "Ibachi", area: "New Bodija, Ibadan", category: "Restaurant", icon: "🍽️", visited: true, large: false, lat: 7.4156183, lng: 3.9153309, tip: "New Bodija food stop on Ladoke Akintola Avenue. Photo at the entrance or table.", best: "Lunch or dinner, hours to verify", cost: "₦₦₦ · estimate to verify" },
  { id: "ventura", city: "bodija", n: 10, name: "Ventura Mall", area: "Samonda, Ibadan", category: "Mall & cinema", icon: "🛍️", visited: true, large: true, lat: 7.4268692, lng: 3.9015206, tip: "Easy meeting point in Samonda. Photo by a main entrance; indoor GPS can drift.", best: "Late morning onwards, hours to verify", cost: "₦₦ · estimate to verify" },
  { id: "trans-park", city: "bodija", n: 11, name: "Trans-Amusement Park", area: "Near Bodija, Ibadan", category: "Amusement park", icon: "🎡", visited: false, large: true, lat: 7.433, lng: 3.91063, tip: "Rides stop. Photo at the park entrance; check which rides are running on the day.", best: "Daytime, opening days to verify", cost: "₦₦ · estimate to verify" },
  { id: "tunde-odunlade", city: "bodija", n: 12, name: "Tunde Odunlade Arts and Culture Connexions", area: "Bodija, Ibadan", category: "Arts & culture", icon: "🎨", visited: true, large: false, lat: null, lng: null, tip: "Art stop. Photo by the entrance or a piece that caught your eye, ask before photographing artwork.", best: "Daytime, opening times to verify", cost: "₦ · estimate to verify" },
];

export const QUESTS: Quest[] = [
  { id: "ikeja-allen", city: "ikeja", name: "Allen Culture & Film", icon: "🎬", color: "#FF6B5B", shadow: "#C9412F", stops: ["kalakuta", "kap", "uni-suya"], time: "About 3 to 4 hours (estimate)", cost: "₦₦ per person · estimate to verify" },
  { id: "ikeja-omole", city: "ikeja", name: "Omole Food Run", icon: "🍕", color: "#9B5DE5", shadow: "#6B34B0", stops: ["panarottis-omole", "kilimanjaro-omole", "norma-omole"], time: "About 2 hours (estimate)", cost: "₦₦ per person · estimate to verify" },
  { id: "ikeja-tech", city: "ikeja", name: "Tech, Ofada & Mall", icon: "🛒", color: "#00BFA6", shadow: "#008573", stops: ["computer-village", "ofada-boy", "icm"], time: "About 3 to 4 hours (estimate)", cost: "₦₦ per person · estimate to verify" },
  { id: "ikeja-parks", city: "ikeja", name: "Parks & Shrine Night", icon: "🎶", color: "#FF9F1C", shadow: "#C46F00", stops: ["jjt", "ndubuisi", "shrine"], time: "About 4 hours, ending in the evening (estimate)", cost: "₦₦ per person · estimate to verify" },
  { id: "bodija-market-q", city: "bodija", name: "Market & Amala Run", icon: "🍲", color: "#FF6B5B", shadow: "#C9412F", stops: ["bodija-market", "amala-skye", "ultima"], time: "About 3 hours (estimate)", cost: "₦₦ per person · estimate to verify" },
  { id: "bodija-arts", city: "bodija", name: "Old Bodija Arts & Cafes", icon: "🎨", color: "#9B5DE5", shadow: "#6B34B0", stops: ["nature-treats", "cafe-chrysalis", "tunde-odunlade"], time: "About 2 to 3 hours (estimate)", cost: "₦₦ per person · estimate to verify" },
  { id: "bodija-samonda", city: "bodija", name: "New Bodija & Samonda", icon: "🛍️", color: "#00BFA6", shadow: "#008573", stops: ["cafe-one-bodija", "ibachi", "ventura"], time: "About 3 hours (estimate)", cost: "₦₦₦ per person · estimate to verify" },
  { id: "bodija-gardens", city: "bodija", name: "Gardens, Zoo & Rides", icon: "🎡", color: "#FF9F1C", shadow: "#C46F00", stops: ["agodi", "ui-zoo", "trans-park"], time: "About 4 to 5 hours (estimate)", cost: "₦₦ per person · estimate to verify" },
];

export const stopById = (id: string): Stop => {
  const stop = STOPS.find((s) => s.id === id);
  if (!stop) throw new Error(`Unknown stop ${id}`);
  return stop;
};

export const questById = (id: string): Quest => {
  const quest = QUESTS.find((q) => q.id === id);
  if (!quest) throw new Error(`Unknown quest ${id}`);
  return quest;
};

export function mapsLink(stop: Stop): string {
  if (stop.lat !== null && stop.lng !== null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${stop.lat},${stop.lng}`;
  }
  const q = encodeURIComponent(`${stop.name}, ${stop.area}`);
  return `https://www.google.com/maps/search/?api=1&query=${q}`;
}

export function haversineM(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}
