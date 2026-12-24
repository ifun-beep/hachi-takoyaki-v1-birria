const V3 = './assets/images/photos-v3/';
const VB = './assets/images/photos-vibrant/';

export const FILLINGS = [
  {
    id: 'original', name: 'Original Takoyaki', tag: 'House Classic · Seafood',
    desc: 'Tender diced octopus and red pickled ginger.',
    img: V3 + 'takoyaki-slate-clean.jpg', alt: 'Tower of golden takoyaki on black slate',
  },
  {
    id: 'chizuyaki', name: 'Chizuyaki', tag: 'Cheesy Favorite · No Seafood · Kid Friendly',
    desc: 'Molten melted cheese and red pickled ginger.',
    img: VB + 'menu-chizuyaki.jpg', alt: 'Chizuyaki with creamy garlic mayo and melted cheese',
  },
  {
    id: 'kaniyaki', name: 'Kaniyaki', tag: 'Sweet Crab · Seafood',
    desc: 'Tender Japanese crab stick and red pickled ginger.',
    img: VB + 'menu-kaniyaki.jpg', alt: 'Golden glazed Kaniyaki on a wood board',
  },
  {
    id: 'veggieyaki', name: 'Veggieyaki', tag: 'Vegetarian Friendly · No Seafood',
    desc: 'Savory mushrooms, sweet golden corn and red pickled ginger. Vegetarian? Ask for no bonito.',
    img: VB + 'menu-veggieyaki.jpg', alt: 'Veggieyaki batter with mushroom, corn and pickled ginger',
  },
  {
    id: 'loaded', name: 'Loaded Takoyaki', tag: 'All-In House Special · Fan Favorite',
    desc: 'Octopus, crab stick, melty cheese, mushroom, sweet corn and red pickled ginger.',
    img: V3 + 'craft-all-fillings.jpg', alt: 'Cast-iron pan loaded with every filling',
  },
];

export const SAUCES = [
  { id: 'classic', name: 'Classic Kewpie Mayo', short: 'Classic Kewpie', hex: '#FFF4D2' },
  { id: 'mild', name: 'Mild Mayo', short: 'Mild', hex: '#F2A472' },
  { id: 'spicy', name: 'Spicy Mayo', short: 'Spicy', hex: '#E64B28' },
  { id: 'garlic', name: 'Garlic Mayo', short: 'Garlic', hex: '#E9C265' },
  { id: 'sesame', name: 'Sesame Mayo', short: 'Sesame', hex: '#B88652' },
];

export const TOPPINGS = [
  { id: 'bonito', name: 'Bonito Flakes', hex: '#D9986F' },
  { id: 'aonori', name: 'Aonori Seaweed', hex: '#3E7A3A' },
  { id: 'cheese', name: '+ Cheese Sauce on top', hex: '#FFB627' },
];

export const SIZES = [4, 6, 8, 32];

export const DIPS = [
  { id: 'classic', name: 'Classic', hex: '#FFF4D2' },
  { id: 'mild', name: 'Mild', hex: '#F2A472' },
  { id: 'spicy', name: 'Spicy', hex: '#E64B28' },
  { id: 'garlic', name: 'Garlic', hex: '#E9C265' },
  { id: 'sesame', name: 'Sesame', hex: '#B88652' },
  { id: 'cheese', name: 'Cheese Sauce', hex: '#FFB627' },
];

export const DRINKS = [
  { id: 'none', name: 'No Drink', fill: 'transparent' },
  { id: 'ube-matcha', name: 'Ube Matcha Cloud', fill: 'linear-gradient(#8E5BC4 38%,#7FA650 38% 70%,#FBF6EC 70%)' },
  { id: 'matcha-strawberry', name: 'Matcha Strawberry Cloud', fill: 'linear-gradient(#7FA650 42%,#F7B7C1 42%)' },
  { id: 'strawberry-ube', name: 'Strawberry Ube Cloud', fill: 'linear-gradient(#8E5BC4 42%,#F7B7C1 42%)' },
  { id: 'honeydew', name: 'Honeydew Refresher', fill: '#B9DB86' },
  { id: 'peach', name: 'Peach Refresher', fill: '#FFB169' },
];

export const CLOUDS = [
  {
    name: 'Ube Matcha Cloud', img: V3 + 'ube-matcha-clean.jpg',
    desc: 'Ceremonial Japanese matcha beneath velvety whipped purple ube cream.',
  },
  {
    name: 'Matcha Strawberry Cloud', img: V3 + 'matcha-strawberry-2.jpg',
    desc: 'Chilled strawberry milk crowned with earthy green matcha cloud foam.',
  },
  {
    name: 'Strawberry Ube Cloud', img: VB + 'menu-strawberry-ube.jpg',
    desc: 'Creamy strawberry milk beneath thick whipped ube cream.',
  },
];

export const VAULT = [
  {
    id: 'rolls', name: 'Hachi Rolls', img: V3 + 'rolls-2.jpg', alt: 'Chopsticks lifting a crispy golden Hachi Roll',
    desc: 'Crispy golden pork and veggie spring rolls drizzled with house garlic mayo.',
  },
  {
    id: 'soba', name: 'Hachi Soba', img: V3 + 'soba-2.jpg', alt: 'Chopsticks lifting steaming Hachi Soba noodles',
    desc: 'Osaka stir-fried yakisoba with veggies, red pickled ginger and dancing bonito.',
  },
  {
    id: 'glaze', name: 'Hachi Glaze', img: V3 + 'glaze-2.jpg', alt: 'Glossy glazed bite lifted over steamed rice',
    desc: 'Steaming rice bowl with caramelized house-glazed savory bites, toasted sesame and mayo.',
  },
  {
    id: 'tiramisu', name: 'House Tiramisu', img: null,
    desc: 'Small-batch creamy layered tiramisu.',
  },
  {
    id: 'honeydew', name: 'Honeydew Refresher', img: VB + 'menu-honeydew.jpg', alt: 'Green Honeydew Refresher over ice',
    desc: 'Chilled green honeydew over ice, 16 oz.', round: true,
  },
  {
    id: 'peach', name: 'Peach Refresher', img: VB + 'menu-peach.jpg', alt: 'Golden Peach Refresher over ice',
    desc: 'Bright golden peach over ice, 16 oz.', round: true,
  },
];

export const STEPS = [
  {
    no: '01', title: 'Savory House Batter', img: V3 + 'craft-1-batter.jpg',
    text: 'Poured fresh onto oiled cast-iron pans for a crisp, delicate golden crust.',
  },
  {
    no: '02', title: 'Fillings & Pickled Ginger', img: V3 + 'craft-2-ginger.jpg',
    text: 'Loaded with octopus, crab, cheese or veggies, plus vibrant red pickled ginger inside every bite.',
  },
  {
    no: '03', title: 'Hand-Turned on Cast Iron', img: V3 + 'craft-3-flip.jpg',
    text: 'Flipped carefully until perfectly round, piping hot and caramelized all around.',
  },
  {
    no: '04', title: 'Crowned to Order', img: V3 + 'craft-4-drizzle.jpg',
    text: 'Finished with dark takoyaki glaze, your choice of 5 house mayos, smoky dancing bonito, aonori or cheese.',
  },
];

export const SERVICES = [
  { id: 'truck', name: 'Onsite Food Truck' },
  { id: 'packs', name: '32-Pc Party Packs' },
  { id: 'truck-drinks', name: 'Truck + Cloud Drinks' },
];

export const ADDONS = [
  { id: 'drinks', name: 'Cloud Drinks Bar' },
  { id: 'rolls', name: 'Hachi Rolls Platter' },
  { id: 'birria', name: 'Quesabirria Station' },
  { id: 'veg', name: 'Veg & Cheese Trays' },
];

/* One-tap boxes at the top of the builder. Drinks stay opt-in. */
export const PRESETS = [
  { id: 'classic', name: "Chef's Classic", box: { filling: 'original', sauce: 'classic', toppings: ['bonito', 'aonori'], size: 8, drink: 'none' } },
  { id: 'garlic', name: 'Garlic Cheese', box: { filling: 'chizuyaki', sauce: 'garlic', toppings: ['aonori', 'cheese'], size: 8, drink: 'none' } },
  { id: 'veg', name: 'Veggieyaki (No Bonito)', box: { filling: 'veggieyaki', sauce: 'classic', toppings: ['aonori'], size: 8, drink: 'none' } },
  { id: 'spicy', name: 'Spicy Loaded', box: { filling: 'loaded', sauce: 'spicy', toppings: ['bonito', 'aonori'], size: 8, drink: 'none' } },
  { id: 'party', name: '32-Pc Party', box: { filling: 'original', sauce: 'classic', toppings: ['bonito', 'aonori'], size: 32, drink: 'none' } },
];

/* Order bag names. The same name always lands on the same line in the bag. */
export const TACOS = 'Hachi Quesabirria Tacos';
/* What each takoyaki comes with when it is added next to the tacos (always 8 pc) */
export const TACO_PAIRINGS = {
  original: { sauce: 'spicy', toppings: ['bonito', 'aonori'] },
  chizuyaki: { sauce: 'garlic', toppings: ['aonori', 'cheese'] },
  kaniyaki: { sauce: 'classic', toppings: ['bonito', 'aonori'] },
  veggieyaki: { sauce: 'classic', toppings: ['aonori'] },
  loaded: { sauce: 'spicy', toppings: ['bonito', 'aonori'] },
};
export const drinkTitle = (name) => `${name} (16 oz, iced)`;
export const QUICK_ADDS = [
  { label: '+ Quesabirria Tacos', title: TACOS },
  { label: '+ Ube Matcha Cloud', title: drinkTitle('Ube Matcha Cloud') },
  { label: '+ Matcha Strawberry Cloud', title: drinkTitle('Matcha Strawberry Cloud') },
];

export const FILTERS = [
  { id: 'all', name: 'All' },
  { id: 'bestseller', name: 'Bestsellers' },
  { id: 'noseafood', name: 'No Seafood' },
  { id: 'halal', name: 'Halal & GF' },
  { id: 'vegetarian', name: 'Vegetarian' },
];
export const DISH_TAGS = {
  original: ['bestseller'],
  chizuyaki: ['noseafood', 'bestseller'],
  kaniyaki: [],
  veggieyaki: ['vegetarian', 'noseafood'],
  loaded: ['bestseller'],
  birria: ['halal', 'noseafood', 'bestseller'],
  clouds: ['vegetarian', 'noseafood', 'bestseller'],
};

/*
 * WHERE THE TRUCK IS NEXT
 * Add a line to `stops` for each confirmed date. Past dates hide themselves.
 * Leave it empty and the card simply points people to the live map and Instagram.
 *   { date: 'YYYY-MM-DD', place: 'Name of the market', time: '11 am to 4 pm' },
 */
export const SCHEDULE = {
  stops: [],
  guide: 'Weekend pop-ups and summer markets across Edmonton. Live pins drop every week on Instagram and Street Food App.',
  tiles: [
    { title: 'Live Truck Map', to: 'Street Food App YEG', href: 'https://streetfoodapp.com/edmonton/hachi-takoyaki' },
    { title: 'Weekly Pop-Up Drops', to: '@hachitakoyaki_yeg', href: 'https://www.instagram.com/hachitakoyaki_yeg/' },
    { title: 'Private Events & Office Drops', to: 'Book the Truck', href: '#catering' },
  ],
};
