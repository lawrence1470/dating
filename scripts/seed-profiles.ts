import { createClient } from '@supabase/supabase-js';

// Load from .env: EXPO_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
// Run with: npx tsx --env-file=.env scripts/seed-profiles.ts
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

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

// Unsplash portrait photos for realistic avatars
const PHOTO_URLS = [
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&crop=face', // Amara
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face', // Jordan
  'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&h=400&fit=crop&crop=face', // Lena
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=face', // Marcus
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&crop=face', // Sofia
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop&crop=face', // Kai
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face', // Priya
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face', // Ethan
  'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=400&fit=crop&crop=face', // Maya
  'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=400&h=400&fit=crop&crop=face', // Daniel
];

// Date ideas to seed — each references a creator by profile name
const DATE_IDEAS = [
  {
    creator: 'Amara',
    title: 'Coffee & Croissants at Devoción',
    location: 'Devoción, Brooklyn',
    date_time_offset_days: 1, // tomorrow
    date_time_hour: 10,
    max_participants: 4,
  },
  {
    creator: 'Jordan',
    title: 'Live Jazz at The Continental Club',
    location: 'The Continental Club, Austin',
    date_time_offset_days: 2,
    date_time_hour: 20,
    max_participants: 6,
  },
  {
    creator: 'Lena',
    title: 'Thrift Shopping & Ramen',
    location: 'Hawthorne Blvd, Portland',
    date_time_offset_days: 0, // today
    date_time_hour: 14,
    max_participants: 3,
  },
  {
    creator: 'Marcus',
    title: 'Sunset Hike at Red Rocks',
    location: 'Red Rocks Park, Denver',
    date_time_offset_days: 3,
    date_time_hour: 17,
    max_participants: 8,
  },
  {
    creator: 'Sofia',
    title: 'Golden Hour Photo Walk',
    location: 'Balboa Park, San Diego',
    date_time_offset_days: 1,
    date_time_hour: 18,
    max_participants: 5,
  },
  {
    creator: 'Kai',
    title: 'Beginner Surf Lesson',
    location: 'Cowell Beach, Santa Cruz',
    date_time_offset_days: 4,
    date_time_hour: 9,
    max_participants: 4,
  },
  {
    creator: 'Priya',
    title: 'Yoga in the Park',
    location: 'Discovery Park, Seattle',
    date_time_offset_days: 0,
    date_time_hour: 8,
    max_participants: 10,
  },
  {
    creator: 'Ethan',
    title: 'Sourdough Baking Workshop',
    location: '1226 University Dr, Nashville',
    date_time_offset_days: 5,
    date_time_hour: 11,
    max_participants: 6,
  },
  {
    creator: 'Maya',
    title: 'Art Institute & Deep Dish',
    location: 'Art Institute of Chicago',
    date_time_offset_days: 2,
    date_time_hour: 13,
    max_participants: 4,
  },
  {
    creator: 'Daniel',
    title: 'Trail Run & Book Swap',
    location: 'Blue Ridge Parkway, Asheville',
    date_time_offset_days: 1,
    date_time_hour: 7,
    max_participants: 5,
  },
  {
    creator: 'Amara',
    title: 'Karaoke Night',
    location: '633 Rose Ave, Brooklyn',
    date_time_offset_days: 3,
    date_time_hour: 21,
    max_participants: 8,
  },
  {
    creator: 'Jordan',
    title: 'Publique in NYC',
    location: 'LUME Studios, NYC',
    date_time_offset_days: 0,
    date_time_hour: 15,
    max_participants: 6,
  },
  {
    creator: 'Sofia',
    title: 'Clay Date!',
    location: '1226 University Dr',
    date_time_offset_days: 6,
    date_time_hour: 11,
    max_participants: 4,
  },
  {
    creator: 'Marcus',
    title: 'Pasta Making Night',
    location: 'Marcus\'s Kitchen, Denver',
    date_time_offset_days: 0,
    date_time_hour: 19,
    max_participants: 4,
  },
  {
    creator: 'Kai',
    title: 'Sunset Beach Bonfire',
    location: 'Natural Bridges, Santa Cruz',
    date_time_offset_days: 1,
    date_time_hour: 20,
    max_participants: 10,
  },
  {
    creator: 'Maya',
    title: 'Open Mic Poetry Night',
    location: 'The Green Mill, Chicago',
    date_time_offset_days: 4,
    date_time_hour: 19,
    max_participants: 6,
  },
  {
    creator: 'Daniel',
    title: 'Morning Coffee & Sketch',
    location: 'High Five Coffee, Asheville',
    date_time_offset_days: 5,
    date_time_hour: 9,
    max_participants: 4,
  },
  {
    creator: 'Priya',
    title: 'Vinyl & Wine Night',
    location: 'Easy Street Records, Seattle',
    date_time_offset_days: 6,
    date_time_hour: 19,
    max_participants: 6,
  },
  {
    creator: 'Lena',
    title: 'Watercolor in the Park',
    location: 'Laurelhurst Park, Portland',
    date_time_offset_days: 2,
    date_time_hour: 11,
    max_participants: 5,
  },
  {
    creator: 'Ethan',
    title: 'Farmers Market Brunch',
    location: 'Nashville Farmers Market',
    date_time_offset_days: 3,
    date_time_hour: 9,
    max_participants: 4,
  },
  {
    creator: 'Jordan',
    title: 'Tacos & Arcade Games',
    location: 'Pinballz Arcade, Austin',
    date_time_offset_days: 1,
    date_time_hour: 18,
    max_participants: 6,
  },
  {
    creator: 'Sofia',
    title: 'Sunset Sailing',
    location: 'San Diego Harbor',
    date_time_offset_days: 5,
    date_time_hour: 17,
    max_participants: 4,
  },
  {
    creator: 'Marcus',
    title: 'Indoor Bouldering Session',
    location: 'Movement Climbing, Denver',
    date_time_offset_days: 1,
    date_time_hour: 16,
    max_participants: 6,
  },
  {
    creator: 'Maya',
    title: 'Speakeasy Bar Crawl',
    location: 'The Violet Hour, Chicago',
    date_time_offset_days: 4,
    date_time_hour: 20,
    max_participants: 8,
  },
  {
    creator: 'Kai',
    title: 'Tidepooling & Picnic',
    location: 'Natural Bridges, Santa Cruz',
    date_time_offset_days: 2,
    date_time_hour: 10,
    max_participants: 4,
  },
  {
    creator: 'Amara',
    title: 'Rooftop Stargazing',
    location: 'Brooklyn Heights Promenade',
    date_time_offset_days: 6,
    date_time_hour: 21,
    max_participants: 6,
  },
  {
    creator: 'Daniel',
    title: 'Brewery Tour & Trivia',
    location: 'Highland Brewing, Asheville',
    date_time_offset_days: 3,
    date_time_hour: 18,
    max_participants: 8,
  },
  {
    creator: 'Priya',
    title: 'Pottery Wheel Night',
    location: 'Clay Art Center, Seattle',
    date_time_offset_days: 2,
    date_time_hour: 19,
    max_participants: 4,
  },
  {
    creator: 'Lena',
    title: 'Vintage Movie Night',
    location: 'Hollywood Theatre, Portland',
    date_time_offset_days: 4,
    date_time_hour: 20,
    max_participants: 6,
  },
  {
    creator: 'Ethan',
    title: 'Honky Tonk Two-Step Lesson',
    location: 'Robert\'s Western World, Nashville',
    date_time_offset_days: 0,
    date_time_hour: 20,
    max_participants: 8,
  },
  {
    creator: 'Sofia',
    title: 'Morning Yoga on the Beach',
    location: 'La Jolla Shores, San Diego',
    date_time_offset_days: 1,
    date_time_hour: 7,
    max_participants: 10,
  },
  {
    creator: 'Jordan',
    title: 'Food Truck Friday',
    location: 'Rainey Street, Austin',
    date_time_offset_days: 5,
    date_time_hour: 18,
    max_participants: 6,
  },
  {
    creator: 'Marcus',
    title: 'Farmers Market & Cooking',
    location: 'Union Station Market, Denver',
    date_time_offset_days: 2,
    date_time_hour: 10,
    max_participants: 4,
  },
  {
    creator: 'Maya',
    title: 'Improv Comedy Show',
    location: 'Second City, Chicago',
    date_time_offset_days: 6,
    date_time_hour: 21,
    max_participants: 6,
  },
  {
    creator: 'Kai',
    title: 'Bookstore Crawl & Coffee',
    location: 'Bookshop Santa Cruz',
    date_time_offset_days: 3,
    date_time_hour: 14,
    max_participants: 4,
  },
  {
    creator: 'Daniel',
    title: 'Waterfall Hike',
    location: 'Looking Glass Falls, Asheville',
    date_time_offset_days: 0,
    date_time_hour: 8,
    max_participants: 6,
  },
  {
    creator: 'Amara',
    title: 'Museum & Matcha',
    location: 'Brooklyn Museum',
    date_time_offset_days: 4,
    date_time_hour: 12,
    max_participants: 4,
  },
];

// Which profiles join which events (by creator name → joiner names)
const PARTICIPANTS: Record<string, string[]> = {
  'Coffee & Croissants at Devoción': ['Jordan', 'Maya'],
  'Live Jazz at The Continental Club': ['Amara', 'Priya', 'Ethan'],
  'Thrift Shopping & Ramen': ['Kai'],
  'Sunset Hike at Red Rocks': ['Sofia', 'Daniel', 'Jordan', 'Lena'],
  'Golden Hour Photo Walk': ['Lena', 'Marcus'],
  'Beginner Surf Lesson': ['Amara', 'Daniel'],
  'Yoga in the Park': ['Maya', 'Sofia', 'Ethan', 'Lena'],
  'Sourdough Baking Workshop': ['Priya', 'Amara', 'Maya'],
  'Art Institute & Deep Dish': ['Priya', 'Jordan'],
  'Trail Run & Book Swap': ['Marcus', 'Kai'],
  'Karaoke Night': ['Jordan', 'Lena', 'Marcus', 'Sofia', 'Kai'],
  'Publique in NYC': ['Amara', 'Maya', 'Priya'],
  'Clay Date!': ['Amara', 'Ethan'],
  'Pasta Making Night': ['Amara', 'Lena'],
  'Sunset Beach Bonfire': ['Sofia', 'Marcus', 'Priya', 'Jordan'],
  'Open Mic Poetry Night': ['Lena', 'Daniel', 'Ethan'],
  'Morning Coffee & Sketch': ['Sofia', 'Maya'],
  'Vinyl & Wine Night': ['Jordan', 'Amara', 'Kai'],
  'Watercolor in the Park': ['Sofia', 'Maya', 'Daniel'],
  'Farmers Market Brunch': ['Amara', 'Lena'],
  'Tacos & Arcade Games': ['Marcus', 'Kai', 'Maya', 'Ethan'],
  'Sunset Sailing': ['Jordan', 'Priya', 'Daniel'],
  'Indoor Bouldering Session': ['Kai', 'Jordan', 'Amara'],
  'Speakeasy Bar Crawl': ['Jordan', 'Priya', 'Lena', 'Marcus', 'Ethan'],
  'Tidepooling & Picnic': ['Lena', 'Sofia'],
  'Rooftop Stargazing': ['Priya', 'Daniel', 'Maya', 'Ethan'],
  'Brewery Tour & Trivia': ['Marcus', 'Kai', 'Jordan', 'Amara', 'Maya'],
  'Pottery Wheel Night': ['Lena', 'Sofia', 'Ethan'],
  'Vintage Movie Night': ['Kai', 'Amara', 'Marcus'],
  'Honky Tonk Two-Step Lesson': ['Amara', 'Jordan', 'Sofia', 'Priya'],
  'Morning Yoga on the Beach': ['Priya', 'Kai', 'Lena', 'Maya'],
  'Food Truck Friday': ['Sofia', 'Daniel', 'Ethan', 'Lena'],
  'Farmers Market & Cooking': ['Lena', 'Priya', 'Sofia'],
  'Improv Comedy Show': ['Jordan', 'Amara', 'Daniel', 'Kai'],
  'Bookstore Crawl & Coffee': ['Daniel', 'Maya', 'Priya'],
  'Waterfall Hike': ['Marcus', 'Sofia', 'Kai', 'Amara'],
  'Museum & Matcha': ['Maya', 'Lena', 'Ethan'],
};

function getDateTimeFromOffset(offsetDays: number, hour: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

async function seed() {
  console.log('Seeding...\n');

  // Clear existing data (participants → ideas → profiles, then auth users)
  await supabase.from('date_idea_participants').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('date_ideas').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  await supabase.from('profiles').delete().neq('id', '00000000-0000-0000-0000-000000000000');
  console.log('Cleared existing data');

  // Delete old seed auth users (by email pattern)
  const { data: existingUsers } = await supabase.auth.admin.listUsers();
  for (const u of existingUsers?.users || []) {
    if (u.email?.endsWith('@seed.local')) {
      await supabase.auth.admin.deleteUser(u.id);
    }
  }
  console.log('Cleared seed auth users');

  // --- Create auth users + profiles ---
  const profileIds = new Map<string, string>();

  for (let i = 0; i < FAKE_PROFILES.length; i++) {
    const profile = FAKE_PROFILES[i];
    const email = `${profile.name.toLowerCase()}@seed.local`;

    // Create auth user
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password: 'seed-password-123',
      email_confirm: true,
    });

    if (authError || !authData.user) {
      console.error(`Failed to create auth user for ${profile.name}:`, authError?.message);
      continue;
    }

    const userId = authData.user.id;
    console.log(`Auth user: ${profile.name} (${userId})`);

    // Upload photo
    const photoUrl = PHOTO_URLS[i];
    const fileName = `profiles/${profile.name.toLowerCase()}.jpg`;
    const photoRes = await fetch(photoUrl);
    const arrayBuffer = await (await photoRes.blob()).arrayBuffer();

    await supabase.storage.from('images').upload(fileName, arrayBuffer, {
      contentType: 'image/jpeg',
      upsert: true,
    });

    // Create profile with the auth user's ID
    const { error: insertError } = await supabase
      .from('profiles')
      .insert({
        id: userId,
        name: profile.name,
        age: profile.age,
        bio: profile.bio,
        location: profile.location,
        image_path: fileName,
      });

    if (insertError) {
      console.error(`Failed to insert profile ${profile.name}:`, insertError.message);
    } else {
      console.log(`Profile: ${profile.name}`);
      profileIds.set(profile.name, userId);
    }
  }

  // --- Seed Date Ideas ---
  console.log('\nSeeding date ideas...');
  const ideaIds = new Map<string, string>();

  for (const idea of DATE_IDEAS) {
    const creatorId = profileIds.get(idea.creator);
    if (!creatorId) {
      console.error(`Creator "${idea.creator}" not found, skipping "${idea.title}"`);
      continue;
    }

    const { data: insertedIdea, error } = await supabase
      .from('date_ideas')
      .insert({
        creator_id: creatorId,
        title: idea.title,
        location: idea.location,
        date_time: getDateTimeFromOffset(idea.date_time_offset_days, idea.date_time_hour),
        max_participants: idea.max_participants,
      })
      .select('id')
      .single();

    if (error) {
      console.error(`Failed to insert idea "${idea.title}":`, error.message);
    } else {
      console.log(`Created date idea: "${idea.title}" by ${idea.creator}`);
      ideaIds.set(idea.title, insertedIdea.id);
    }
  }

  // --- Seed Participants ---
  console.log('\nSeeding participants...');

  for (const [ideaTitle, joinerNames] of Object.entries(PARTICIPANTS)) {
    const ideaId = ideaIds.get(ideaTitle);
    if (!ideaId) {
      console.error(`Idea "${ideaTitle}" not found, skipping participants`);
      continue;
    }

    for (const joinerName of joinerNames) {
      const userId = profileIds.get(joinerName);
      if (!userId) {
        console.error(`Profile "${joinerName}" not found, skipping`);
        continue;
      }

      const { error } = await supabase
        .from('date_idea_participants')
        .insert({ date_idea_id: ideaId, user_id: userId });

      if (error) {
        console.error(`Failed to add ${joinerName} to "${ideaTitle}":`, error.message);
      } else {
        console.log(`  ${joinerName} joined "${ideaTitle}"`);
      }
    }
  }

  console.log('\nDone! Seeded:');
  console.log(`  ${profileIds.size} profiles`);
  console.log(`  ${ideaIds.size} date ideas`);
  console.log(`  ${Object.values(PARTICIPANTS).flat().length} participant joins`);
}

seed().catch(console.error);
