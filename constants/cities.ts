export type CityData = {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
};

export const CITIES: CityData[] = [
  {
    id: 'los-angeles',
    name: 'Los Angeles',
    description:
      'Los Angeles brims with activities for all interests, from wellness experiences to culinary classes and film celebrations. There\'s always something to discover, learn, and enjoy in this dynamic urban landscape.',
    imageUrl:
      'https://images.unsplash.com/photo-1534190760961-74e8c1c5c3da?w=1200&h=800&fit=crop',
  },
  {
    id: 'new-york',
    name: 'New York',
    description:
      'From rooftop gatherings in Brooklyn to gallery openings in Chelsea, New York offers endless ways to connect. The city pulses with creative energy day and night.',
    imageUrl:
      'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=1200&h=800&fit=crop',
  },
  {
    id: 'miami',
    name: 'Miami',
    description:
      'Sun-soaked beaches, vibrant nightlife, and a thriving arts scene make Miami the perfect backdrop for meeting new people and exploring shared passions.',
    imageUrl:
      'https://images.unsplash.com/photo-1533106497176-45ae19e68ba2?w=1200&h=800&fit=crop',
  },
  {
    id: 'chicago',
    name: 'Chicago',
    description:
      'Architecture tours along the river, jazz clubs in the South Loop, and farm-to-table dining across the city — Chicago brings people together through culture and cuisine.',
    imageUrl:
      'https://images.unsplash.com/photo-1494522855154-9297ac14b55f?w=1200&h=800&fit=crop',
  },
  {
    id: 'san-francisco',
    name: 'San Francisco',
    description:
      'Foggy mornings, golden sunsets, and a community that thrives on innovation. San Francisco offers intimate gatherings, outdoor adventures, and world-class dining.',
    imageUrl:
      'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=1200&h=800&fit=crop',
  },
];

export const DEFAULT_CITY_ID = 'los-angeles';
