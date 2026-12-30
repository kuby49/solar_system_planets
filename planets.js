'use strict';

// dayEarthHours is the positive duration of one sidereal rotation, not a solar day.
// Moon counts are approximate and may change as discoveries are confirmed.
module.exports = [
  {
    id: 'mercury', name: 'Mercury', type: 'Terrestrial', order: 1,
    tagline: 'The smallest planet, closest to the Sun.',
    description: 'Mercury is a cratered, rocky world with a large iron core and extreme temperature swings.',
    fact: 'A solar day on Mercury lasts about 176 Earth days.',
    accent: '#a9a19a', diameterKm: 4879, distanceMillionKm: 57.9,
    yearEarthDays: 88, dayEarthHours: 1407.6, moons: 0
  },
  {
    id: 'venus', name: 'Venus', type: 'Terrestrial', order: 2,
    tagline: 'A brilliant world wrapped in clouds.',
    description: 'Venus has a dense carbon dioxide atmosphere and a surface hot enough to melt lead.',
    fact: 'Venus rotates backward compared with most planets.',
    accent: '#e5b66e', diameterKm: 12104, distanceMillionKm: 108.2,
    yearEarthDays: 224.7, dayEarthHours: 5832.5, moons: 0
  },
  {
    id: 'earth', name: 'Earth', type: 'Terrestrial', order: 3,
    tagline: 'Our ocean-covered home.',
    description: 'Earth is a rocky planet with liquid water on its surface and the only known home of life.',
    fact: 'Liquid water covers about 71 percent of Earth’s surface.',
    accent: '#5aa8dc', diameterKm: 12742, distanceMillionKm: 149.6,
    yearEarthDays: 365.25, dayEarthHours: 23.93, moons: 1
  },
  {
    id: 'mars', name: 'Mars', type: 'Terrestrial', order: 4,
    tagline: 'The red planet of dusty deserts.',
    description: 'Mars is a cold, rocky world with a thin atmosphere, polar ice and evidence of ancient flowing water.',
    fact: 'Olympus Mons on Mars is the tallest known volcano in the solar system.',
    accent: '#d67650', diameterKm: 6779, distanceMillionKm: 227.9,
    yearEarthDays: 687, dayEarthHours: 24.62, moons: 2
  },
  {
    id: 'jupiter', name: 'Jupiter', type: 'Gas giant', order: 5,
    tagline: 'A giant with spectacular storms.',
    description: 'Jupiter is the largest planet, made mostly of hydrogen and helium, with colorful cloud bands.',
    fact: 'The Great Red Spot is a storm that has persisted for centuries.',
    accent: '#d2a27d', diameterKm: 139820, distanceMillionKm: 778.6,
    yearEarthDays: 4332.6, dayEarthHours: 9.93, moons: 95
  },
  {
    id: 'saturn', name: 'Saturn', type: 'Gas giant', order: 6,
    tagline: 'The ringed jewel of the solar system.',
    description: 'Saturn is a gas giant surrounded by broad rings made mostly of ice and rocky debris.',
    fact: 'Saturn is less dense on average than water.',
    accent: '#e2c787', diameterKm: 116460, distanceMillionKm: 1433.5,
    yearEarthDays: 10759, dayEarthHours: 10.7, moons: 274
  },
  {
    id: 'uranus', name: 'Uranus', type: 'Ice giant', order: 7,
    tagline: 'An ice giant tipped on its side.',
    description: 'Uranus is a cold ice giant with methane in its atmosphere and an unusually tilted rotation axis.',
    fact: 'Uranus rotates on its side and in a retrograde direction.',
    accent: '#8dd8dc', diameterKm: 50724, distanceMillionKm: 2872.5,
    yearEarthDays: 30687, dayEarthHours: 17.24, moons: 28
  },
  {
    id: 'neptune', name: 'Neptune', type: 'Ice giant', order: 8,
    tagline: 'A distant, windswept blue world.',
    description: 'Neptune is a dark, cold ice giant whose atmosphere hosts exceptionally fast winds.',
    fact: 'Neptune was predicted mathematically before it was observed.',
    accent: '#547edf', diameterKm: 49244, distanceMillionKm: 4495.1,
    yearEarthDays: 60190, dayEarthHours: 16.11, moons: 16
  },
  {
    id: 'pluto', name: 'Pluto', type: 'Dwarf planet', order: 9,
    tagline: 'An icy dwarf planet in the Kuiper Belt.',
    description: 'Pluto was considered the ninth planet until 2006. It is now classified as a dwarf planet because it has not cleared its orbital neighborhood.',
    fact: 'Pluto has a heart-shaped region of ice on its surface.',
    accent: '#c6aa91', diameterKm: 2377, distanceMillionKm: 5906.4,
    yearEarthDays: 90560, dayEarthHours: 153.3, moons: 5
  }
];


