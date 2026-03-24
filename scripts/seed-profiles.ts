import { createClient } from '@supabase/supabase-js';

// Load from .env: EXPO_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
// Run with: npx tsx --env-file=.env scripts/seed-profiles.ts
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

const FAKE_PROFILES = [
  { name: 'Amara', age: 26, bio: 'Coffee addict. Dog mom. Always planning my next trip.', location: 'Brooklyn, NY' },
  { name: 'Jordan', age: 28, bio: 'Software engineer by day, jazz drummer by night.', location: 'Austin, TX' },
  { name: 'Lena', age: 24, bio: 'Art school grad who can\'t stop thrifting. Let\'s get ramen.', location: 'Portland, OR' },
  { name: 'Marcus', age: 30, bio: 'Architect. Weekend climber. I make great pasta.', location: 'Denver, CO' },
  { name: 'Sofia', age: 27, bio: 'Photographer chasing golden hour. Probably at a farmers market.', location: 'San Diego, CA' },
  { name: 'Kai', age: 25, bio: 'Surf instructor. Book nerd. Looking for someone to cook with.', location: 'Santa Cruz, CA' },
  { name: 'Priya', age: 29, bio: 'Product designer. Yoga lover. Will judge your Spotify playlist.', location: 'Seattle, WA' },
  { name: 'Ethan', age: 31, bio: 'Runs a small bakery. Obsessed with sourdough and sunsets.', location: 'Nashville, TN' },
  { name: 'Maya', age: 23, bio: 'Grad student. Plant parent. I laugh at my own jokes.', location: 'Chicago, IL' },
  { name: 'Daniel', age: 27, bio: 'Teacher. Trail runner. Can recommend a good book for any mood.', location: 'Asheville, NC' },
];

// Using randomuser.me for realistic portrait photos
const PHOTO_URLS = [
  'https://randomuser.me/api/portraits/women/44.jpg',
  'https://randomuser.me/api/portraits/men/32.jpg',
  'https://randomuser.me/api/portraits/women/68.jpg',
  'https://randomuser.me/api/portraits/men/75.jpg',
  'https://randomuser.me/api/portraits/women/90.jpg',
  'https://randomuser.me/api/portraits/men/22.jpg',
  'https://randomuser.me/api/portraits/women/55.jpg',
  'https://randomuser.me/api/portraits/men/86.jpg',
  'https://randomuser.me/api/portraits/women/33.jpg',
  'https://randomuser.me/api/portraits/men/45.jpg',
];

async function seed() {
  console.log('Seeding profiles...');

  // Clear existing profiles
  await supabase.from('profiles').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('Cleared existing profiles');

  for (let i = 0; i < FAKE_PROFILES.length; i++) {
    const profile = FAKE_PROFILES[i];
    const photoUrl = PHOTO_URLS[i];
    const fileName = `profiles/${profile.name.toLowerCase()}.jpg`;

    // Download the photo
    console.log(`Downloading photo for ${profile.name}...`);
    const photoRes = await fetch(photoUrl);
    const photoBlob = await photoRes.blob();
    const arrayBuffer = await photoBlob.arrayBuffer();

    // Upload to Supabase Storage
    const { error: uploadError } = await supabase.storage
      .from('images')
      .upload(fileName, arrayBuffer, {
        contentType: 'image/jpeg',
        upsert: true,
      });

    if (uploadError) {
      console.error(`Failed to upload ${fileName}:`, uploadError.message);
      continue;
    }
    console.log(`Uploaded ${fileName}`);

    // Insert profile
    const { error: insertError } = await supabase.from('profiles').insert({
      name: profile.name,
      age: profile.age,
      bio: profile.bio,
      location: profile.location,
      image_path: fileName,
    });

    if (insertError) {
      console.error(`Failed to insert ${profile.name}:`, insertError.message);
    } else {
      console.log(`Created profile: ${profile.name}`);
    }
  }

  console.log('Done!');
}

seed().catch(console.error);
