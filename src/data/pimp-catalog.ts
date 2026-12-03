export type VideoCategory =
  | 'All'
  | 'Cinematography'
  | 'Motion Design'
  | 'Music Visuals'
  | '3D Animation'
  | 'Documentary'
  | 'Live Sessions'
  | 'Short Films';

export type ArtworkVariant =
  | 'prism'
  | 'noir-grid'
  | 'horizon'
  | 'waveform'
  | 'monolith'
  | 'anamorphic'
  | 'orbit'
  | 'terrace'
  | 'studio'
  | 'neon-drift';

export type AvatarShape = 'circle' | 'squircle' | 'soft' | 'hex';

export type CommentBadgeKind = 'creator' | '4k' | 'supporter' | 'critic' | 'verified';

export interface VideoComment {
  id: string;
  author: string;
  initials: string;
  color: string;
  avatarShape?: AvatarShape;
  badges?: CommentBadgeKind[];
  reputation?: string;
  time: string;
  timestampMs?: number;
  edited?: boolean;
  isOwn?: boolean;
  text: string;
  score: number;
  replies?: VideoComment[];
}

export interface VideoReview {
  id: string;
  author: string;
  initials: string;
  color: string;
  avatarShape?: AvatarShape;
  badges?: CommentBadgeKind[];
  time: string;
  timestampMs?: number;
  rating: number;
  headline: string;
  text: string;
  helpfulCount: number;
  verifiedViewer?: boolean;
}

export interface VideoItem {
  id: string;
  slug?: string;
  posterUrl?: string;
  title: string;
  creator: string;
  creatorHandle: string;
  duration: string;
  is4K: boolean;
  isLive?: boolean;
  views: number;
  likes: number;
  upvotes?: number;
  downvotes?: number;
  age: string;
  category: Exclude<VideoCategory, 'All'>;
  tags?: string[];
  artwork: ArtworkVariant;
  palette: [string, string, string];
  description: string;
}

export interface HotCommentItem {
  id: string;
  videoId: string;
  videoTitle: string;
  duration: string;
  commenterName: string;
  commenterInitials: string;
  commenterColor: string;
  commentText: string;
  likes: number;
  artwork: ArtworkVariant;
  palette: [string, string, string];
}

export interface CreatorItem {
  id: string;
  name: string;
  handle: string;
  specialty: string;
  category: Exclude<VideoCategory, 'All'>;
  videoCount: number;
  totalViews: string;
  totalViewsCount: number;
  subscribers: number;
  verified: boolean;
  openToCollab: boolean;
  palette: [string, string, string];
  avatarSeed: number;
}

export const CATEGORIES: VideoCategory[] = [
  'All',
  'Cinematography',
  'Motion Design',
  'Music Visuals',
  '3D Animation',
  'Documentary',
  'Live Sessions',
  'Short Films',
];

export const INITIAL_FEATURED_VIDEOS: VideoItem[] = [
  {
    id: 'vid-01',
    title: 'Anamorphic Rain Studies — Tokyo Shibuya 35mm Reel',
    creator: 'Kaito Morimoto',
    creatorHandle: '@kaitofilm',
    duration: '08:42',
    is4K: true,
    views: 184200,
    likes: 12450,
    age: '3h ago',
    category: 'Cinematography',
    artwork: 'anamorphic',
    palette: ['#1e1024', '#f261b8', '#4c1d57'],
    description: 'Shot handheld on vintage anamorphic glass during monsoon nightfall across Shibuya and Shinjuku.',
  },
  {
    id: 'vid-02',
    title: 'Kinetic Glass & Refraction: Procedural Shader Breakdown',
    creator: 'Sora Takahashi',
    creatorHandle: '@soramotion',
    duration: '14:18',
    is4K: true,
    views: 92400,
    likes: 7310,
    age: '5h ago',
    category: '3D Animation',
    artwork: 'prism',
    palette: ['#181026', '#fb17a0', '#38bdf8'],
    description: 'Real-time dispersion and caustic light passes crafted without raytracing bottlenecks.',
  },
  {
    id: 'vid-03',
    title: 'Modular Tape Loops in a Brutalist Concrete Bunker',
    creator: 'Maren Lindqvist',
    creatorHandle: '@marenaudio',
    duration: '22:05',
    is4K: false,
    views: 64800,
    likes: 5190,
    age: '8h ago',
    category: 'Live Sessions',
    artwork: 'waveform',
    palette: ['#161015', '#f261b8', '#fecb31'],
    description: 'Unedited 4-track cassette ambient set recorded live with natural room reverb.',
  },
  {
    id: 'vid-04',
    title: 'Midnight Velodrome — High-Speed Phantom Flex Study',
    creator: 'Lucas Vance',
    creatorHandle: '@vancecinema',
    duration: '04:51',
    is4K: true,
    views: 215900,
    likes: 16800,
    age: '11h ago',
    category: 'Cinematography',
    artwork: 'orbit',
    palette: ['#140d18', '#f261b8', '#2bc85a'],
    description: '1,000 frames per second capturing banked track cycling under sodium vapor lamps.',
  },
  {
    id: 'vid-05',
    title: 'Title Sequence Craft: Bauhaus Grid Meets Stop-Motion',
    creator: 'Elena Rostova',
    creatorHandle: '@rostovastudio',
    duration: '11:27',
    is4K: true,
    views: 78300,
    likes: 6420,
    age: '14h ago',
    category: 'Motion Design',
    artwork: 'noir-grid',
    palette: ['#1b111d', '#f261b8', '#d4cdd3'],
    description: 'Paper cutouts, tungsten key lights, and frame-by-frame typography on 16mm.',
  },
  {
    id: 'vid-06',
    title: 'Desert Solitude: Soundscaping the Atacama Salt Flats',
    creator: 'Mateo Silva',
    creatorHandle: '@mateofields',
    duration: '19:34',
    is4K: true,
    views: 138400,
    likes: 9840,
    age: '1d ago',
    category: 'Documentary',
    artwork: 'horizon',
    palette: ['#1a1019', '#ce3792', '#f97316'],
    description: 'Field recording expedition capturing sub-bass wind resonance across northern Chile.',
  },
  {
    id: 'vid-07',
    title: 'Low-Poly Brutalism: Lighting Architectural Volumes',
    creator: 'Noah Becker',
    creatorHandle: '@becker3d',
    duration: '09:12',
    is4K: false,
    views: 49200,
    likes: 3480,
    age: '1d ago',
    category: '3D Animation',
    artwork: 'monolith',
    palette: ['#161015', '#a855f7', '#f261b8'],
    description: 'Sculpting dramatic chiaroscuro with minimal geometry and volumetric fog.',
  },
  {
    id: 'vid-08',
    title: 'Velvet Echoes — Official Visual Album Chapter II',
    creator: 'Nadia Cole',
    creatorHandle: '@nadiavisuals',
    duration: '06:04',
    is4K: true,
    views: 312000,
    likes: 24900,
    age: '2d ago',
    category: 'Music Visuals',
    artwork: 'neon-drift',
    palette: ['#1f0d22', '#fb17a0', '#6366f1'],
    description: 'Choreographed laser projection mapping synchronized to live analog percussion.',
  },
  {
    id: 'vid-09',
    title: 'One-Light Studio Portrait Rigging for Indie Directors',
    creator: 'Devon Brooks',
    creatorHandle: '@brookslight',
    duration: '16:40',
    is4K: true,
    views: 105700,
    likes: 8120,
    age: '2d ago',
    category: 'Cinematography',
    artwork: 'studio',
    palette: ['#1a0f17', '#f261b8', '#fecb31'],
    description: 'How to shape cinema-grade contrast using a single Fresnel and negative fill.',
  },
  {
    id: 'vid-10',
    title: 'The Last Projectionist — Short Documentary Film',
    creator: 'Claire Moreau',
    creatorHandle: '@moreaufilms',
    duration: '24:15',
    is4K: true,
    views: 194500,
    likes: 18300,
    age: '3d ago',
    category: 'Short Films',
    artwork: 'terrace',
    palette: ['#150f16', '#f261b8', '#38bdf8'],
    description: 'Inside a century-old cinema preserving 70mm nitrate reels in Marseille.',
  },
  {
    id: 'vid-11',
    title: 'Analog Oscilloscope Art: Lissajous Vectors Live',
    creator: 'Theo Park',
    creatorHandle: '@theovectors',
    duration: '07:19',
    is4K: false,
    views: 58300,
    likes: 4720,
    age: '3d ago',
    category: 'Music Visuals',
    artwork: 'waveform',
    palette: ['#131018', '#2bc85a', '#f261b8'],
    description: 'Audio-driven CRT vector synthesis captured directly off a phosphor screen.',
  },
  {
    id: 'vid-12',
    title: 'Glacier Telemetry: Aerial Time-Lapse in Svalbard',
    creator: 'Freja Holm',
    creatorHandle: '@frejaaerial',
    duration: '12:50',
    is4K: true,
    views: 162300,
    likes: 13900,
    age: '4d ago',
    category: 'Documentary',
    artwork: 'horizon',
    palette: ['#161015', '#38bdf8', '#f261b8'],
    description: 'Seven days of polar twilight condensed into four minutes of motion-controlled pans.',
  },
  {
    id: 'vid-13',
    title: 'Type in Motion: Expressive Variable Font Systems',
    creator: 'Jonas Weber',
    creatorHandle: '@webertype',
    duration: '10:08',
    is4K: true,
    views: 74900,
    likes: 6150,
    age: '4d ago',
    category: 'Motion Design',
    artwork: 'noir-grid',
    palette: ['#1a1019', '#fecb31', '#f261b8'],
    description: 'Building rhythmic broadcast packages with custom interpolation axes.',
  },
  {
    id: 'vid-14',
    title: 'Glassblower’s Pulse — Macro 120fps Short',
    creator: 'Elena Rostova',
    creatorHandle: '@rostovastudio',
    duration: '05:33',
    is4K: true,
    views: 141200,
    likes: 11200,
    age: '5d ago',
    category: 'Short Films',
    artwork: 'prism',
    palette: ['#1d0e1a', '#f97316', '#f261b8'],
    description: 'Molten silica meets macro probe optics inside a midnight Murano furnace.',
  },
  {
    id: 'vid-15',
    title: 'Subterranean Echo: Live Warehouse Synth Jam',
    creator: 'Maren Lindqvist',
    creatorHandle: '@marenaudio',
    duration: '31:10',
    is4K: false,
    views: 88900,
    likes: 7640,
    age: '6d ago',
    category: 'Live Sessions',
    artwork: 'neon-drift',
    palette: ['#161015', '#f261b8', '#a855f7'],
    description: 'Two analog polysynths, one drum machine, and zero overdubs.',
  },
  {
    id: 'vid-16',
    title: 'Orbital Mechanics: Hard-Surface Modeling Workflow',
    creator: 'Noah Becker',
    creatorHandle: '@becker3d',
    duration: '18:22',
    is4K: true,
    views: 69400,
    likes: 5300,
    age: '1w ago',
    category: '3D Animation',
    artwork: 'orbit',
    palette: ['#141019', '#6366f1', '#f261b8'],
    description: 'Designing believable spacecraft paneling and micro-bevel specular highlights.',
  },
  {
    id: 'vid-17',
    title: 'Rain on Carbon Fiber: F1 Pitlane Sound Diary',
    creator: 'Lucas Vance',
    creatorHandle: '@vancecinema',
    duration: '09:44',
    is4K: true,
    views: 203400,
    likes: 17100,
    age: '1w ago',
    category: 'Documentary',
    artwork: 'anamorphic',
    palette: ['#181018', '#e72121', '#f261b8'],
    description: 'Binaural garage recordings from an endurance wet-weather qualifying night.',
  },
  {
    id: 'vid-18',
    title: 'Monolith Valley — Experimental Sci-Fi Proof',
    creator: 'Kaito Morimoto',
    creatorHandle: '@kaitofilm',
    duration: '13:05',
    is4K: true,
    views: 256000,
    likes: 21400,
    age: '1w ago',
    category: 'Short Films',
    artwork: 'monolith',
    palette: ['#161015', '#f261b8', '#4c1d57'],
    description: 'Practical miniature matte paintings composited with modern digital plates.',
  },
  {
    id: 'vid-19',
    title: 'Color Grading Film Emulation Without Overcooking',
    creator: 'Devon Brooks',
    creatorHandle: '@brookslight',
    duration: '15:11',
    is4K: true,
    views: 118500,
    likes: 9420,
    age: '2w ago',
    category: 'Cinematography',
    artwork: 'studio',
    palette: ['#1b111c', '#ce3792', '#2bc85a'],
    description: 'Halation, split-toning, and highlight roll-off curves built from scratch.',
  },
  {
    id: 'vid-20',
    title: 'Neon Terraces: Hong Kong Rooftop Choreography',
    creator: 'Nadia Cole',
    creatorHandle: '@nadiavisuals',
    duration: '04:29',
    is4K: true,
    views: 289000,
    likes: 23800,
    age: '2w ago',
    category: 'Music Visuals',
    artwork: 'terrace',
    palette: ['#161015', '#fb17a0', '#38bdf8'],
    description: 'Single-take gimbal sequence flowing across four wet concrete rooftops.',
  },
];

export const WATCHING_NOW_VIDEOS: VideoItem[] = [
  {
    id: 'watch-01',
    title: 'LIVE: Late-Night Shader Coding & Ambient Modular',
    creator: 'Sora Takahashi',
    creatorHandle: '@soramotion',
    duration: 'LIVE',
    is4K: true,
    isLive: true,
    views: 4280,
    likes: 890,
    age: 'Now',
    category: 'Live Sessions',
    artwork: 'prism',
    palette: ['#181026', '#fb17a0', '#38bdf8'],
    description: 'Live GLSL raymarching session synced to Eurorack clock pulses.',
  },
  {
    id: 'watch-02',
    title: '16mm Film Scanning & Color Lab Walkthrough',
    creator: 'Claire Moreau',
    creatorHandle: '@moreaufilms',
    duration: '17:45',
    is4K: true,
    views: 83400,
    likes: 6120,
    age: '4h ago',
    category: 'Documentary',
    artwork: 'studio',
    palette: ['#1a0f17', '#f261b8', '#fecb31'],
    description: 'Inside a boutique photochemical lab scanning freshly developed reversal stock.',
  },
  {
    id: 'watch-03',
    title: 'Kinetic Poster Series: 30 Loops in 30 Days',
    creator: 'Jonas Weber',
    creatorHandle: '@webertype',
    duration: '06:12',
    is4K: true,
    views: 51200,
    likes: 4390,
    age: '9h ago',
    category: 'Motion Design',
    artwork: 'noir-grid',
    palette: ['#1b111d', '#f261b8', '#d4cdd3'],
    description: 'Compiling a month of daily typographic loop experiments.',
  },
  {
    id: 'watch-04',
    title: 'Midnight Express — Sound Design Breakdown',
    creator: 'Mateo Silva',
    creatorHandle: '@mateofields',
    duration: '11:58',
    is4K: false,
    views: 42900,
    likes: 3180,
    age: '1d ago',
    category: 'Music Visuals',
    artwork: 'waveform',
    palette: ['#161015', '#f261b8', '#2bc85a'],
    description: 'Layering contact-mic train clatter with sub-harmonic synthesizers.',
  },
  {
    id: 'watch-05',
    title: 'Steadicam Stairwell Choreography in One Breath',
    creator: 'Kaito Morimoto',
    creatorHandle: '@kaitofilm',
    duration: '03:54',
    is4K: true,
    views: 173500,
    likes: 15200,
    age: '1d ago',
    category: 'Short Films',
    artwork: 'anamorphic',
    palette: ['#1e1024', '#f261b8', '#4c1d57'],
    description: 'Continuous three-floor tracking shot through a neon-lit stairwell.',
  },
  {
    id: 'watch-06',
    title: 'Sculpting Volumetric Clouds in Real-Time',
    creator: 'Noah Becker',
    creatorHandle: '@becker3d',
    duration: '13:40',
    is4K: true,
    views: 61800,
    likes: 4950,
    age: '2d ago',
    category: '3D Animation',
    artwork: 'horizon',
    palette: ['#161015', '#38bdf8', '#f261b8'],
    description: 'Custom noise octaves and golden-hour scattering LUTs.',
  },
  {
    id: 'watch-07',
    title: 'Tokyo Vinyl Bar — Acoustic Listening Session',
    creator: 'Maren Lindqvist',
    creatorHandle: '@marenaudio',
    duration: '28:14',
    is4K: false,
    views: 94100,
    likes: 8340,
    age: '2d ago',
    category: 'Live Sessions',
    artwork: 'neon-drift',
    palette: ['#1f0d22', '#fb17a0', '#6366f1'],
    description: 'Warm horn-speaker playback captured with stereo ribbon microphones.',
  },
  {
    id: 'watch-08',
    title: 'Anamorphic Flare Comparisons: 5 Vintage Lenses',
    creator: 'Devon Brooks',
    creatorHandle: '@brookslight',
    duration: '14:02',
    is4K: true,
    views: 112600,
    likes: 9100,
    age: '3d ago',
    category: 'Cinematography',
    artwork: 'orbit',
    palette: ['#140d18', '#f261b8', '#fecb31'],
    description: 'Side-by-side bokeh and streak tests at T1.8 in practical street light.',
  },
  {
    id: 'watch-09',
    title: 'Paper & Ink: Hand-Drawn Title Card Process',
    creator: 'Elena Rostova',
    creatorHandle: '@rostovastudio',
    duration: '08:27',
    is4K: true,
    views: 47600,
    likes: 3920,
    age: '4d ago',
    category: 'Motion Design',
    artwork: 'monolith',
    palette: ['#161015', '#a855f7', '#f261b8'],
    description: 'Scanning India ink brush strokes for organic frame-jitter overlays.',
  },
  {
    id: 'watch-10',
    title: 'Solar Flare — Choreographed Drone Light Reel',
    creator: 'Nadia Cole',
    creatorHandle: '@nadiavisuals',
    duration: '05:16',
    is4K: true,
    views: 198200,
    likes: 16400,
    age: '5d ago',
    category: 'Music Visuals',
    artwork: 'terrace',
    palette: ['#150f16', '#f261b8', '#f97316'],
    description: 'FPV cinewhoop choreography weaving through synchronized stage strobes.',
  },
];

export const HOT_COMMENTS: HotCommentItem[] = [
  {
    id: 'hc-1',
    videoId: 'vid-01',
    videoTitle: 'Anamorphic Rain Studies — Tokyo Shibuya 35mm Reel',
    duration: '08:42',
    commenterName: 'Aris V.',
    commenterInitials: 'AV',
    commenterColor: '#f261b8',
    commentText: 'That subtle halation around the crosswalk reflections at 03:14 looks straight out of a 90s Wong Kar-wai print.',
    likes: 482,
    artwork: 'anamorphic',
    palette: ['#1e1024', '#f261b8', '#4c1d57'],
  },
  {
    id: 'hc-2',
    videoId: 'vid-02',
    videoTitle: 'Kinetic Glass & Refraction: Procedural Shader Breakdown',
    duration: '14:18',
    commenterName: 'Mina K.',
    commenterInitials: 'MK',
    commenterColor: '#38bdf8',
    commentText: 'Splitting the RGB dispersion pass into three offset depth maps saved me 6 hours of render time today.',
    likes: 319,
    artwork: 'prism',
    palette: ['#181026', '#fb17a0', '#38bdf8'],
  },
  {
    id: 'hc-3',
    videoId: 'vid-08',
    videoTitle: 'Velvet Echoes — Official Visual Album Chapter II',
    duration: '06:04',
    commenterName: 'Toby R.',
    commenterInitials: 'TR',
    commenterColor: '#a855f7',
    commentText: 'The moment the analog kick triggers the laser grid expansion gave me chills. Pure audiovisual synergy.',
    likes: 641,
    artwork: 'neon-drift',
    palette: ['#1f0d22', '#fb17a0', '#6366f1'],
  },
  {
    id: 'hc-4',
    videoId: 'vid-04',
    videoTitle: 'Midnight Velodrome — High-Speed Phantom Flex Study',
    duration: '04:51',
    commenterName: 'Samira D.',
    commenterInitials: 'SD',
    commenterColor: '#2bc85a',
    commentText: 'Zero flicker at 1000fps under track lights is insane. What ballast setup did the lighting crew run?',
    likes: 274,
    artwork: 'orbit',
    palette: ['#140d18', '#f261b8', '#2bc85a'],
  },
  {
    id: 'hc-5',
    videoId: 'vid-10',
    videoTitle: 'The Last Projectionist — Short Documentary Film',
    duration: '24:15',
    commenterName: 'Henrik L.',
    commenterInitials: 'HL',
    commenterColor: '#fecb31',
    commentText: 'Hearing the mechanical clack of the 70mm changeover reel in spatial audio made me miss old theater booths.',
    likes: 518,
    artwork: 'terrace',
    palette: ['#150f16', '#f261b8', '#38bdf8'],
  },
];

export const ALL_CREATORS: CreatorItem[] = [
  {
    id: 'cr-1',
    name: 'Kaito Morimoto',
    handle: '@kaitofilm',
    specialty: '35mm Cinematography',
    category: 'Cinematography',
    videoCount: 42,
    totalViews: '2.4M',
    totalViewsCount: 2_400_000,
    subscribers: 22400,
    verified: true,
    openToCollab: true,
    palette: ['#221124', '#f261b8', '#38bdf8'],
    avatarSeed: 1,
  },
  {
    id: 'cr-2',
    name: 'Sora Takahashi',
    handle: '@soramotion',
    specialty: 'Procedural Shaders',
    category: '3D Animation',
    videoCount: 28,
    totalViews: '1.1M',
    totalViewsCount: 1_100_000,
    subscribers: 18900,
    verified: true,
    openToCollab: true,
    palette: ['#191026', '#fb17a0', '#a855f7'],
    avatarSeed: 2,
  },
  {
    id: 'cr-3',
    name: 'Maren Lindqvist',
    handle: '@marenaudio',
    specialty: 'Modular & Tape',
    category: 'Live Sessions',
    videoCount: 19,
    totalViews: '860K',
    totalViewsCount: 860_000,
    subscribers: 14200,
    verified: false,
    openToCollab: true,
    palette: ['#1c1118', '#fecb31', '#f261b8'],
    avatarSeed: 3,
  },
  {
    id: 'cr-4',
    name: 'Elena Rostova',
    handle: '@rostovastudio',
    specialty: 'Title Design',
    category: 'Motion Design',
    videoCount: 34,
    totalViews: '1.7M',
    totalViewsCount: 1_700_000,
    subscribers: 27600,
    verified: true,
    openToCollab: false,
    palette: ['#1d101b', '#f261b8', '#d4cdd3'],
    avatarSeed: 4,
  },
  {
    id: 'cr-5',
    name: 'Mateo Silva',
    handle: '@mateofields',
    specialty: 'Field Documentary',
    category: 'Documentary',
    videoCount: 15,
    totalViews: '640K',
    totalViewsCount: 640_000,
    subscribers: 11800,
    verified: false,
    openToCollab: true,
    palette: ['#181018', '#f97316', '#ce3792'],
    avatarSeed: 5,
  },
  {
    id: 'cr-6',
    name: 'Nadia Cole',
    handle: '@nadiavisuals',
    specialty: 'Music Visuals',
    category: 'Music Visuals',
    videoCount: 51,
    totalViews: '3.9M',
    totalViewsCount: 3_900_000,
    subscribers: 34500,
    verified: true,
    openToCollab: true,
    palette: ['#1f0d22', '#fb17a0', '#2bc85a'],
    avatarSeed: 6,
  },
  {
    id: 'cr-7',
    name: 'Lucas Vance',
    handle: '@vancecinema',
    specialty: 'High-Speed Phantom',
    category: 'Cinematography',
    videoCount: 47,
    totalViews: '3.2M',
    totalViewsCount: 3_200_000,
    subscribers: 29100,
    verified: true,
    openToCollab: true,
    palette: ['#140d18', '#f261b8', '#2bc85a'],
    avatarSeed: 7,
  },
  {
    id: 'cr-8',
    name: 'Claire Moreau',
    handle: '@moreaufilms',
    specialty: '70mm Short Films',
    category: 'Short Films',
    videoCount: 38,
    totalViews: '2.8M',
    totalViewsCount: 2_800_000,
    subscribers: 25400,
    verified: true,
    openToCollab: false,
    palette: ['#150f16', '#f261b8', '#38bdf8'],
    avatarSeed: 8,
  },
  {
    id: 'cr-9',
    name: 'Devon Brooks',
    handle: '@brookslight',
    specialty: 'Studio Lighting',
    category: 'Cinematography',
    videoCount: 62,
    totalViews: '2.1M',
    totalViewsCount: 2_100_000,
    subscribers: 24800,
    verified: true,
    openToCollab: true,
    palette: ['#1a0f17', '#f261b8', '#fecb31'],
    avatarSeed: 9,
  },
  {
    id: 'cr-10',
    name: 'Noah Becker',
    handle: '@becker3d',
    specialty: 'Hard-Surface 3D',
    category: '3D Animation',
    videoCount: 31,
    totalViews: '1.4M',
    totalViewsCount: 1_400_000,
    subscribers: 16700,
    verified: true,
    openToCollab: true,
    palette: ['#161015', '#a855f7', '#f261b8'],
    avatarSeed: 10,
  },
  {
    id: 'cr-11',
    name: 'Freja Holm',
    handle: '@frejaaerial',
    specialty: 'Polar Time-Lapse',
    category: 'Documentary',
    videoCount: 24,
    totalViews: '1.9M',
    totalViewsCount: 1_900_000,
    subscribers: 21300,
    verified: true,
    openToCollab: false,
    palette: ['#161015', '#38bdf8', '#f261b8'],
    avatarSeed: 11,
  },
  {
    id: 'cr-12',
    name: 'Jonas Weber',
    handle: '@webertype',
    specialty: 'Variable Typography',
    category: 'Motion Design',
    videoCount: 44,
    totalViews: '1.5M',
    totalViewsCount: 1_500_000,
    subscribers: 19600,
    verified: true,
    openToCollab: true,
    palette: ['#1a1019', '#fecb31', '#f261b8'],
    avatarSeed: 12,
  },
  {
    id: 'cr-13',
    name: 'Theo Park',
    handle: '@theovectors',
    specialty: 'CRT Vector Synth',
    category: 'Music Visuals',
    videoCount: 29,
    totalViews: '940K',
    totalViewsCount: 940_000,
    subscribers: 13500,
    verified: false,
    openToCollab: true,
    palette: ['#131018', '#2bc85a', '#f261b8'],
    avatarSeed: 13,
  },
  {
    id: 'cr-14',
    name: 'Camille Laurent',
    handle: '@camille16mm',
    specialty: 'Reversal Film Lab',
    category: 'Short Films',
    videoCount: 22,
    totalViews: '1.3M',
    totalViewsCount: 1_300_000,
    subscribers: 15800,
    verified: true,
    openToCollab: true,
    palette: ['#211022', '#f261b8', '#f97316'],
    avatarSeed: 14,
  },
  {
    id: 'cr-15',
    name: 'Riku Watanabe',
    handle: '@rikurigs',
    specialty: 'Motion Control',
    category: 'Motion Design',
    videoCount: 36,
    totalViews: '1.2M',
    totalViewsCount: 1_200_000,
    subscribers: 17200,
    verified: true,
    openToCollab: false,
    palette: ['#161224', '#38bdf8', '#a855f7'],
    avatarSeed: 15,
  },
  {
    id: 'cr-16',
    name: 'Amina Diallo',
    handle: '@aminasound',
    specialty: 'Spatial Acoustics',
    category: 'Live Sessions',
    videoCount: 27,
    totalViews: '1.6M',
    totalViewsCount: 1_600_000,
    subscribers: 20400,
    verified: true,
    openToCollab: true,
    palette: ['#1c0f1d', '#fb17a0', '#fecb31'],
    avatarSeed: 16,
  },
  {
    id: 'cr-17',
    name: 'Tomasz Zielinski',
    handle: '@tomaszvfx',
    specialty: 'Volumetric Sims',
    category: '3D Animation',
    videoCount: 33,
    totalViews: '1.05M',
    totalViewsCount: 1_050_000,
    subscribers: 14900,
    verified: false,
    openToCollab: true,
    palette: ['#171022', '#6366f1', '#f261b8'],
    avatarSeed: 17,
  },
  {
    id: 'cr-18',
    name: 'Clara Jensen',
    handle: '@claradocs',
    specialty: 'Portrait Cinema',
    category: 'Documentary',
    videoCount: 18,
    totalViews: '780K',
    totalViewsCount: 780_000,
    subscribers: 11200,
    verified: true,
    openToCollab: false,
    palette: ['#1d111a', '#ce3792', '#38bdf8'],
    avatarSeed: 18,
  },
  {
    id: 'cr-19',
    name: 'Idris Mensah',
    handle: '@idrismotion',
    specialty: 'Stage Projection',
    category: 'Music Visuals',
    videoCount: 41,
    totalViews: '2.2M',
    totalViewsCount: 2_200_000,
    subscribers: 23700,
    verified: true,
    openToCollab: true,
    palette: ['#150f20', '#f261b8', '#2bc85a'],
    avatarSeed: 19,
  },
  {
    id: 'cr-20',
    name: 'Hana Novak',
    handle: '@hanakinetic',
    specialty: 'Stop-Motion Craft',
    category: 'Motion Design',
    videoCount: 26,
    totalViews: '910K',
    totalViewsCount: 910_000,
    subscribers: 12800,
    verified: false,
    openToCollab: true,
    palette: ['#1e101c', '#f97316', '#f261b8'],
    avatarSeed: 20,
  },
  {
    id: 'cr-21',
    name: 'Rafael Costa',
    handle: '@rafaelsteadicam',
    specialty: 'Single-Take Reels',
    category: 'Short Films',
    videoCount: 39,
    totalViews: '2.6M',
    totalViewsCount: 2_600_000,
    subscribers: 26100,
    verified: true,
    openToCollab: true,
    palette: ['#18101c', '#fb17a0', '#38bdf8'],
    avatarSeed: 21,
  },
  {
    id: 'cr-22',
    name: 'Linnea Berg',
    handle: '@linnealive',
    specialty: 'Ambient Ribbon Sets',
    category: 'Live Sessions',
    videoCount: 21,
    totalViews: '720K',
    totalViewsCount: 720_000,
    subscribers: 10900,
    verified: false,
    openToCollab: true,
    palette: ['#161015', '#a855f7', '#fecb31'],
    avatarSeed: 22,
  },
  {
    id: 'cr-23',
    name: 'Omar Haddad',
    handle: '@omaroptics',
    specialty: 'Macro Probe Lenses',
    category: 'Cinematography',
    videoCount: 35,
    totalViews: '1.8M',
    totalViewsCount: 1_800_000,
    subscribers: 20100,
    verified: true,
    openToCollab: false,
    palette: ['#1c0f1b', '#f261b8', '#6366f1'],
    avatarSeed: 23,
  },
  {
    id: 'cr-24',
    name: 'Mei-Ling Zhou',
    handle: '@meiling3d',
    specialty: 'Raymarched Worlds',
    category: '3D Animation',
    videoCount: 45,
    totalViews: '2.0M',
    totalViewsCount: 2_000_000,
    subscribers: 22900,
    verified: true,
    openToCollab: true,
    palette: ['#191025', '#38bdf8', '#fb17a0'],
    avatarSeed: 24,
  },
  {
    id: 'cr-25',
    name: 'Gideon Vance',
    handle: '@gideonarchive',
    specialty: 'Archival Essays',
    category: 'Documentary',
    videoCount: 16,
    totalViews: '590K',
    totalViewsCount: 590_000,
    subscribers: 9600,
    verified: false,
    openToCollab: false,
    palette: ['#171117', '#fecb31', '#ce3792'],
    avatarSeed: 25,
  },
  {
    id: 'cr-26',
    name: 'Zoe Papadopoulos',
    handle: '@zoelaser',
    specialty: 'Audiovisual Mapping',
    category: 'Music Visuals',
    videoCount: 32,
    totalViews: '1.45M',
    totalViewsCount: 1_450_000,
    subscribers: 18100,
    verified: true,
    openToCollab: true,
    palette: ['#1f0d22', '#2bc85a', '#fb17a0'],
    avatarSeed: 26,
  },
  {
    id: 'cr-27',
    name: 'Bastian Keller',
    handle: '@bastianfilm',
    specialty: 'Miniature Sci-Fi',
    category: 'Short Films',
    videoCount: 23,
    totalViews: '1.15M',
    totalViewsCount: 1_150_000,
    subscribers: 15300,
    verified: true,
    openToCollab: true,
    palette: ['#161015', '#f261b8', '#4c1d57'],
    avatarSeed: 27,
  },
  {
    id: 'cr-28',
    name: 'Yuna Cho',
    handle: '@yunabroadcast',
    specialty: 'Broadcast Packages',
    category: 'Motion Design',
    videoCount: 30,
    totalViews: '980K',
    totalViewsCount: 980_000,
    subscribers: 14100,
    verified: true,
    openToCollab: false,
    palette: ['#1a1019', '#f261b8', '#d4cdd3'],
    avatarSeed: 28,
  },
  {
    id: 'cr-29',
    name: 'Felix Lindholm',
    handle: '@felixtapes',
    specialty: 'Analog Warehouse',
    category: 'Live Sessions',
    videoCount: 25,
    totalViews: '830K',
    totalViewsCount: 830_000,
    subscribers: 12100,
    verified: false,
    openToCollab: true,
    palette: ['#1a1018', '#f97316', '#f261b8'],
    avatarSeed: 29,
  },
  {
    id: 'cr-30',
    name: 'Nora Al-Mansoor',
    handle: '@noracinema',
    specialty: 'Anamorphic Portraits',
    category: 'Cinematography',
    videoCount: 40,
    totalViews: '2.3M',
    totalViewsCount: 2_300_000,
    subscribers: 24200,
    verified: true,
    openToCollab: true,
    palette: ['#1e1024', '#fb17a0', '#38bdf8'],
    avatarSeed: 30,
  },
];

export const NEWEST_CREATORS: CreatorItem[] = ALL_CREATORS.slice(0, 6);

export function formatCompactNumber(num: number): string {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return num.toString();
}

const CATEGORY_TAGS: Record<Exclude<VideoCategory, 'All'>, string[]> = {
  Cinematography: ['Anamorphic', '35mm', 'Color Graded', 'Low Light', 'Handheld', 'Cinema Glass', 'Night Study', 'Frame Rate', 'Lighting Rig'],
  'Motion Design': ['Typography', 'Kinetic', 'Stop Motion', 'Grid System', 'Broadcast', 'Title Sequence', '16mm', 'Loop Study', 'Vector'],
  'Music Visuals': ['Audio Reactive', 'Modular Synth', 'Projection', 'Live Percussion', 'Laser Art', 'Spatial Audio', 'Visual Album', 'CRT', 'Analog'],
  '3D Animation': ['Procedural', 'GLSL', 'Shaders', 'Volumetric', 'Refraction', 'Caustics', 'Real-Time', 'Brutalism', 'Hard Surface'],
  Documentary: ['Field Recording', 'Archival', 'Binaural', 'Time-Lapse', 'Portrait', 'Cinema History', 'Soundscape', 'Expedition', '70mm'],
  'Live Sessions': ['Unedited', 'Tape Loop', 'Ambient', 'Hardware Jam', 'One-Take', 'Room Reverb', 'Polysynth', 'Studio Live', 'Acoustic'],
  'Short Films': ['Single Take', 'Steadicam', 'Miniatures', 'Sci-Fi', 'Narrative', 'Macro Optics', '120fps', 'Practical FX', 'Experimental'],
};

export function getTagsForVideo(video: VideoItem): string[] {
  if (video.tags && video.tags.length > 0) return video.tags;
  const base = CATEGORY_TAGS[video.category] || [];
  const qualityTag = video.is4K ? '4K Ultra HD' : '1080p HD';
  return [qualityTag, video.category, ...base];
}

export function getDefaultCommentsForVideo(video: VideoItem): VideoComment[] {
  const now = Date.now();
  const creatorParts = video.creator.split(' ');
  const creatorInitials = creatorParts
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return [
    {
      id: `${video.id}-c1`,
      author: 'Aris V.',
      initials: 'AV',
      color: '#f261b8',
      avatarShape: 'squircle',
      badges: ['critic', '4k', 'supporter'],
      reputation: 'Top Critic',
      time: '2 hours ago',
      timestampMs: now - 2 * 60 * 60 * 1000,
      text: `The pacing and shadow detail in "${video.title}" are remarkably clean. Loved the transition right around the midpoint.`,
      score: 42,
      replies: [
        {
          id: `${video.id}-c1-r1`,
          author: video.creator,
          initials: creatorInitials || 'CR',
          color: '#ce3792',
          avatarShape: 'circle',
          badges: ['creator', 'verified', '4k'],
          reputation: 'Creator',
          time: '1 hour ago',
          timestampMs: now - 60 * 60 * 1000,
          text: `Thanks Aris! That cut was timed to the exact room tone swell so the highlight roll-off didn't feel abrupt.`,
          score: 29,
          replies: [
            {
              id: `${video.id}-c1-r1-r1`,
              author: 'Mina K.',
              initials: 'MK',
              color: '#38bdf8',
              avatarShape: 'hex',
              badges: ['4k', 'supporter'],
              reputation: 'Lvl 4',
              time: '42m ago',
              timestampMs: now - 42 * 60 * 1000,
              edited: true,
              text: 'You can really tell on studio monitors—the subtle crossfade carries the whole mood without any harsh jump.',
              score: 14,
            },
            {
              id: `${video.id}-c1-r1-r2`,
              author: 'Aris V.',
              initials: 'AV',
              color: '#f261b8',
              avatarShape: 'squircle',
              badges: ['critic', '4k', 'supporter'],
              reputation: 'Top Critic',
              time: '28m ago',
              timestampMs: now - 28 * 60 * 1000,
              text: 'Seconded. Looking forward to seeing the behind-the-scenes lighting chart if you ever share one.',
              score: 9,
            },
          ],
        },
        {
          id: `${video.id}-c1-r2`,
          author: 'Henrik L.',
          initials: 'HL',
          color: '#fecb31',
          avatarShape: 'soft',
          badges: ['supporter'],
          time: '55m ago',
          timestampMs: now - 55 * 60 * 1000,
          text: 'Agreed—watched the midpoint cut at 0.5x speed and the motion match is seamless.',
          score: 8,
        },
      ],
    },
    {
      id: `${video.id}-c2`,
      author: 'Mina K.',
      initials: 'MK',
      color: '#38bdf8',
      avatarShape: 'hex',
      badges: ['4k', 'supporter'],
      reputation: 'Lvl 4',
      time: '5 hours ago',
      timestampMs: now - 5 * 60 * 60 * 1000,
      text: `Always look forward to ${video.creator}'s ${video.category.toLowerCase()} releases. What lens or software pipeline was used here?`,
      score: 27,
      replies: [
        {
          id: `${video.id}-c2-r1`,
          author: 'Devon Brooks',
          initials: 'DB',
          color: '#a855f7',
          avatarShape: 'circle',
          badges: ['verified', 'critic'],
          reputation: 'Filmmaker',
          time: '3 hours ago',
          timestampMs: now - 3 * 60 * 60 * 1000,
          text: 'Looks like vintage uncoated glass paired with a custom print LUT—notice how gentle the specular highlights stay.',
          score: 16,
        },
      ],
    },
    {
      id: `${video.id}-c3`,
      author: 'Toby R.',
      initials: 'TR',
      color: '#a855f7',
      avatarShape: 'soft',
      badges: ['4k'],
      time: '9 hours ago',
      timestampMs: now - 9 * 60 * 60 * 1000,
      edited: true,
      text: 'Watched this twice in 4K with studio headphones—the sound design carries so much atmosphere.',
      score: 19,
    },
    {
      id: `${video.id}-c4`,
      author: 'Samira D.',
      initials: 'SD',
      color: '#2bc85a',
      avatarShape: 'circle',
      badges: ['supporter', 'verified'],
      time: '1 day ago',
      timestampMs: now - 24 * 60 * 60 * 1000,
      text: 'Bookmarked for our weekend creative reference reel. Clean craft from start to finish.',
      score: 11,
    },
  ];
}

export function getDefaultReviewsForVideo(video: VideoItem): VideoReview[] {
  const now = Date.now();
  return [
    {
      id: `${video.id}-rev-1`,
      author: 'Claire Moreau',
      initials: 'CM',
      color: '#f261b8',
      avatarShape: 'squircle',
      badges: ['verified', 'critic', '4k'],
      time: '3 hours ago',
      timestampMs: now - 3 * 60 * 60 * 1000,
      rating: 5,
      headline: `Masterclass in ${video.category.toLowerCase()} restraint`,
      text: `Zero filler frames across all ${video.duration === 'LIVE' ? 'minutes of the live stream' : video.duration}. ${video.creator} lets the framing and spatial mix breathe without rushing the viewer.`,
      helpfulCount: 38,
      verifiedViewer: true,
    },
    {
      id: `${video.id}-rev-2`,
      author: 'Jonas Weber',
      initials: 'JW',
      color: '#a855f7',
      avatarShape: 'soft',
      badges: ['4k', 'supporter'],
      time: '1 day ago',
      timestampMs: now - 24 * 60 * 60 * 1000,
      rating: 5,
      headline: 'Crisp encode & balanced dynamic range',
      text: `Streaming in ${video.is4K ? '4K UHD' : '1080p HD'} preserves fine shadow texture without macroblocking. Easily one of the standout reels in this category.`,
      helpfulCount: 21,
      verifiedViewer: true,
    },
    {
      id: `${video.id}-rev-3`,
      author: 'Freja Holm',
      initials: 'FH',
      color: '#38bdf8',
      avatarShape: 'hex',
      badges: ['supporter'],
      time: '2 days ago',
      timestampMs: now - 48 * 60 * 60 * 1000,
      rating: 4,
      headline: 'Atmosphere first, technical polish second',
      text: 'Would love an extended director breakdown or chapter markers, though as a pure audiovisual piece it hits every mark.',
      helpfulCount: 12,
    },
  ];
}

export interface CreatorProfileData {
  name: string;
  handle: string;
  specialty: string;
  verified: boolean;
  palette: [string, string, string];
  avatarSeed: number;
  subscribers: number;
  videoCount: number;
  profileViews: string;
  bio: string;
  pageDescription: string;
  city: string;
  state: string;
  country: string;
  discipline: Exclude<VideoCategory, 'All'>;
  topLists: string[];
  tags: string[];
}

const EXTRA_CREATOR_META: Record<
  string,
  Partial<CreatorProfileData>
> = {
  'Kaito Morimoto': {
    subscribers: 22400,
    videoCount: 147,
    profileViews: '7.6M',
    city: 'Tokyo',
    state: 'Kanto',
    country: 'Japan',
    discipline: 'Cinematography',
    bio: 'Director of photography and anamorphic lens collector capturing rain-drenched night studies on 35mm and large-format digital cinema bodies. Expect unhurried camera movement, practical neon reflections, and raw location audio straight from Shibuya, Shinjuku, and Osaka.',
    pageDescription:
      'Explore Kaito Morimoto’s official ad-free studio channel on PlumReel. Every short film, camera test, and 4K anamorphic reel is mastered from original negative scans and uncompressed cinema raw plates, curated chronologically with full lens metadata and behind-the-scenes lighting notes.',
    topLists: [
      'Top 10 Night Rain Studies',
      'Best 35mm Anamorphic Reels',
      'Tokyo Rooftop & Alleyway Series',
      'Staff Picks: Cinematography',
    ],
  },
  'Sora Takahashi': {
    subscribers: 18900,
    videoCount: 94,
    profileViews: '4.2M',
    city: 'Kyoto',
    state: 'Kansai',
    country: 'Japan',
    discipline: '3D Animation',
    bio: 'Procedural shader artist and creative technologist building real-time GLSL refraction systems, caustic glass studies, and audio-reactive modular visuals. Every release includes frame-by-frame node breakdowns and 4K 60fps master exports.',
    pageDescription:
      'Browse Sora Takahashi’s procedural motion archive on PlumReel. From custom raymarched crystal simulations to late-night live coding sets, all reels stream uninterrupted in high-bitrate 4K with spatial stereo synthesis.',
    topLists: [
      'Most Viewed Shader Breakdowns',
      'Real-Time Caustics Collection',
      'Live GLSL Coding Archives',
      'Top 3D Motion Experiments',
    ],
  },
  'Maren Lindqvist': {
    subscribers: 14200,
    videoCount: 68,
    profileViews: '2.9M',
    city: 'Stockholm',
    state: 'Stockholm',
    country: 'Sweden',
    discipline: 'Live Sessions',
    bio: 'Sound designer and hardware synthesizer performer recording unedited 4-track tape loops inside concrete bunkers, vinyl listening bars, and Nordic warehouses. Zero overdubs—just warm analog saturation, ribbon microphones, and natural room acoustics.',
    pageDescription:
      'Listen and watch Maren Lindqvist’s live hardware sessions on PlumReel. Each performance is captured in single-take stereo fidelity without compression or mid-roll interruptions.',
    topLists: [
      'Bunker Tape Loop Sessions',
      'Analog Polysynth One-Takes',
      'Highest Rated Live Sets',
      'Acoustic & Vinyl Room Captures',
    ],
  },
  'Elena Rostova': {
    subscribers: 27600,
    videoCount: 112,
    profileViews: '5.8M',
    city: 'Berlin',
    state: 'Berlin',
    country: 'Germany',
    discipline: 'Motion Design',
    bio: 'Title sequence director blending Bauhaus typographic grids, hand-cut paper stop-motion, and 16mm macro probe optics. Dedicated to tactile graphic craft, expressive kinetic lettering, and physical tungsten lighting rigs.',
    pageDescription:
      'Discover Elena Rostova’s motion design and title craft portfolio on PlumReel. Browse complete broadcast packages, macro glassmaking shorts, and hand-inked typographic experiments.',
    topLists: [
      'Best Title Sequence Studies',
      'Stop-Motion & Paper Craft',
      '16mm Typographic Grids',
      'Macro Furnace & Texture Reels',
    ],
  },
  'Mateo Silva': {
    subscribers: 11800,
    videoCount: 53,
    profileViews: '1.9M',
    city: 'Santiago',
    state: 'RM',
    country: 'Chile',
    discipline: 'Documentary',
    bio: 'Field recordist and documentary filmmaker documenting remote landscapes from the Atacama salt flats to coastal freight lines. Focused on binaural soundscapes, patient long-lens framing, and environmental portrait storytelling.',
    pageDescription:
      'Stream Mateo Silva’s field documentaries and acoustic essays on PlumReel. Captured on location with portable ambisonic rigs and calibrated cinema primes.',
    topLists: [
      'Atacama & High-Altitude Docs',
      'Binaural Transit Sound Diaries',
      'Top Field Recording Essays',
      'Most Saved Documentary Shorts',
    ],
  },
  'Nadia Cole': {
    subscribers: 34500,
    videoCount: 164,
    profileViews: '9.4M',
    city: 'London',
    state: 'Greater London',
    country: 'United Kingdom',
    discipline: 'Music Visuals',
    bio: 'Visual director crafting choreographed laser installations, single-take rooftop dance films, and FPV cinewhoop stage visuals for independent electronic musicians. Everything is captured live in-camera with minimal post compositing.',
    pageDescription:
      'Watch Nadia Cole’s complete catalog of visual albums, stage projections, and rooftop choreography on PlumReel—presented ad-free in full 4K dynamic range.',
    topLists: [
      'Velvet Echoes Visual Album',
      'Single-Take Rooftop Choreography',
      'FPV Drone & Stage Lighting',
      'Trending Music Visuals',
    ],
  },
};

const ALL_CREATOR_TAGS = [
  '4K Ultra HD',
  'Anamorphic',
  '35mm Film',
  'Color Graded',
  'Spatial Audio',
  'Single Take',
  'Low Light',
  'Procedural',
  'Hardware Synth',
  'Typography',
  'Steadicam',
  'Documentary',
  'Macro Optics',
  'Studio Lighting',
  'Binaural',
  'Live Session',
  'Motion Control',
  'Experimental',
  'Director Cut',
];

const ARCHIVE_TITLES: { suffix: string; cat: Exclude<VideoCategory, 'All'>; artwork: ArtworkVariant; duration: string; is4K: boolean }[] = [
  { suffix: 'Late Night Color Suite & Grain Study', cat: 'Cinematography', artwork: 'studio', duration: '09:14', is4K: true },
  { suffix: 'Modular Light Grid — Camera Test 04', cat: 'Motion Design', artwork: 'noir-grid', duration: '04:38', is4K: true },
  { suffix: 'Unedited Location Sound & Texture Reel', cat: 'Documentary', artwork: 'horizon', duration: '16:22', is4K: false },
  { suffix: 'Prism Dispersion & Lens Flare Calibration', cat: '3D Animation', artwork: 'prism', duration: '07:50', is4K: true },
  { suffix: 'Analog Signal & Phosphor Study III', cat: 'Music Visuals', artwork: 'waveform', duration: '05:19', is4K: true },
  { suffix: 'Concrete Terrace Handheld Sequence', cat: 'Short Films', artwork: 'terrace', duration: '12:06', is4K: true },
  { suffix: 'Orbital Rigging & Motion Control Pass', cat: 'Cinematography', artwork: 'orbit', duration: '18:45', is4K: true },
  { suffix: 'Warehouse Resonance — Extended Cut', cat: 'Live Sessions', artwork: 'neon-drift', duration: '26:12', is4K: false },
];

export function getCreatorProfile(creatorName: string, allVideos: VideoItem[]): CreatorProfileData {
  const catalogMatch = ALL_CREATORS.find((c) => c.name === creatorName);
  const matchingVideo = allVideos.find((v) => v.creator === creatorName);
  const extra = EXTRA_CREATOR_META[creatorName] || {};

  const handle =
    catalogMatch?.handle ||
    matchingVideo?.creatorHandle ||
    `@${creatorName.toLowerCase().replace(/[^a-z0-9]+/g, '')}`;

  const specialty = catalogMatch?.specialty || matchingVideo?.category || 'Independent Filmmaker';
  const palette: [string, string, string] =
    catalogMatch?.palette || matchingVideo?.palette || ['#1e1024', '#f261b8', '#38bdf8'];

  const seedSum = creatorName.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const discipline = extra.discipline || catalogMatch?.category || matchingVideo?.category || 'Cinematography';

  return {
    name: creatorName,
    handle,
    specialty,
    verified: catalogMatch?.verified ?? seedSum % 2 === 0,
    palette,
    avatarSeed: catalogMatch?.avatarSeed ?? ((seedSum % 6) + 1),
    subscribers: extra.subscribers ?? catalogMatch?.subscribers ?? 12000 + (seedSum % 20) * 850,
    videoCount: extra.videoCount ?? catalogMatch?.videoCount ?? 48 + (seedSum % 90),
    profileViews: extra.profileViews ?? catalogMatch?.totalViews ?? `${(1.8 + (seedSum % 60) / 10).toFixed(1)}M`,
    bio:
      extra.bio ||
      `Independent ${specialty.toLowerCase()} creator sharing original 4K reels, lighting breakdowns, and unedited studio sessions on PlumReel. Focused on practical craft, rich atmosphere, and clean visual storytelling without intrusive mid-rolls.`,
    pageDescription:
      extra.pageDescription ||
      `Official PlumReel channel for ${creatorName} (${handle}). Browse curated ${discipline.toLowerCase()} releases, sort by popularity or duration, and explore tag collections across an ad-free viewing workspace.`,
    city: extra.city || 'Los Angeles',
    state: extra.state || 'CA',
    country: extra.country || 'United States',
    discipline,
    topLists: extra.topLists || [
      `Top ${discipline} Reels`,
      'Most Viewed 4K Studies',
      'Staff Picks Collection',
      'Recent Studio Breakdowns',
    ],
    tags: ALL_CREATOR_TAGS,
  };
}

export function getVideosForCreator(creatorName: string, allVideos: VideoItem[]): VideoItem[] {
  const direct = allVideos.filter((v) => v.creator === creatorName);
  const profile = getCreatorProfile(creatorName, allVideos);
  const slug = creatorName.toLowerCase().replace(/[^a-z0-9]+/g, '-');

  const supplemented: VideoItem[] = [...direct];
  let idx = 0;
  while (supplemented.length < 10 && idx < ARCHIVE_TITLES.length) {
    const template = ARCHIVE_TITLES[(idx + profile.avatarSeed) % ARCHIVE_TITLES.length];
    const id = `cr-arch-${slug}-${idx + 1}`;
    if (!supplemented.some((v) => v.id === id)) {
      supplemented.push({
        id,
        title: `${template.suffix} — ${creatorName.split(' ')[0]} Studio Reel`,
        creator: creatorName,
        creatorHandle: profile.handle,
        duration: template.duration,
        is4K: template.is4K,
        views: 42000 + idx * 19300 + profile.avatarSeed * 4100,
        likes: 3100 + idx * 1450 + profile.avatarSeed * 220,
        age: `${idx + 2}d ago`,
        category: idx % 2 === 0 ? profile.discipline : template.cat,
        artwork: template.artwork,
        palette: profile.palette,
        description: `Archival studio release from ${creatorName} exploring ${template.suffix.toLowerCase()} in full mastered quality.`,
      });
    }
    idx += 1;
  }

  return supplemented;
}

export interface MemberWallPost {
  id: string;
  author: string;
  initials: string;
  color: string;
  avatarShape: AvatarShape;
  badges: CommentBadgeKind[];
  time: string;
  text: string;
  likes: number;
}

export interface MemberBreakdownItem {
  label: string;
  count: number;
  pct: number;
  color: string;
}

export interface MemberReputationPoint {
  label: string;
  value: number;
}

export interface MemberProfileData {
  name: string;
  handle: string;
  initials: string;
  color: string;
  avatarShape: AvatarShape;
  badges: CommentBadgeKind[];
  isCreator: boolean;
  bannerArtwork: ArtworkVariant;
  bannerPalette: [string, string, string];
  memberSince: string;
  profileViews: number;
  followers: number;
  following: number;
  bio: string;
  pinnedFrame?: {
    title: string;
    note: string;
    video: VideoItem;
  };
  watchLog: {
    totalTimeLabel: string;
    activeDays: number;
    heatmap: number[][];
  };
  stats: {
    viewing: {
      reelsWatched: number;
      hoursStreamed: number;
      fourKShare: string;
      longestStreak: string;
    };
    community: {
      commentsPosted: number;
      reviewsWritten: number;
      helpfulVotes: number;
      curatedLists: number;
    };
    standing: {
      reputationScore: number;
      upvoteRatio: number;
      topCategory: Exclude<VideoCategory, 'All'>;
    };
  };
  formatMix: MemberBreakdownItem[];
  categoryTaste: MemberBreakdownItem[];
  reputationSeries: {
    days30: MemberReputationPoint[];
    year1: MemberReputationPoint[];
    all: MemberReputationPoint[];
  };
  mostRewatched: {
    video: VideoItem;
    watchCount: number;
    lastWatched: string;
  }[];
  savedReels: VideoItem[];
  userComments: MemberCommentActivity[];
  wallPosts: MemberWallPost[];
}

export interface MemberCommentActivity {
  id: string;
  video: VideoItem;
  text: string;
  time: string;
  timestampMs: number;
  score: number;
  edited?: boolean;
  replyingTo?: string;
}

const MEMBER_PRESETS: Record<
  string,
  {
    color: string;
    avatarShape: AvatarShape;
    badges: CommentBadgeKind[];
    memberSince: string;
    bio: string;
    topCategory: Exclude<VideoCategory, 'All'>;
    artwork: ArtworkVariant;
  }
> = {
  'Aris V.': {
    color: '#f261b8',
    avatarShape: 'squircle',
    badges: ['critic', '4k', 'supporter'],
    memberSince: 'March 2023',
    bio: 'Colorist and late-night cinema note-taker. Always hunting for tactile 35mm grain, single-light studio setups, and patient sound mixes.',
    topCategory: 'Cinematography',
    artwork: 'anamorphic',
  },
  'Mina K.': {
    color: '#38bdf8',
    avatarShape: 'hex',
    badges: ['4k', 'supporter'],
    memberSince: 'July 2023',
    bio: 'Motion graphics student archiving GLSL shader studies, kinetic typography reels, and live hardware synthesizer sets.',
    topCategory: '3D Animation',
    artwork: 'prism',
  },
  'Claire Moreau': {
    color: '#f261b8',
    avatarShape: 'squircle',
    badges: ['verified', 'critic', '4k'],
    memberSince: 'January 2022',
    bio: 'Independent festival programmer writing long-form viewer notes on spatial audio, documentary pacing, and short-film cinematography.',
    topCategory: 'Documentary',
    artwork: 'horizon',
  },
  'Jonas Weber': {
    color: '#a855f7',
    avatarShape: 'soft',
    badges: ['4k', 'supporter'],
    memberSince: 'November 2023',
    bio: 'Mastering engineer who watches everything in 4K with open-back reference cans. Big fan of raw warehouse sessions.',
    topCategory: 'Live Sessions',
    artwork: 'waveform',
  },
  'Freja Holm': {
    color: '#38bdf8',
    avatarShape: 'hex',
    badges: ['supporter'],
    memberSince: 'February 2024',
    bio: 'Architectural photographer collecting slow-cinema landscape studies and Bauhaus-inspired title sequences.',
    topCategory: 'Motion Design',
    artwork: 'noir-grid',
  },
  'Henrik L.': {
    color: '#fecb31',
    avatarShape: 'soft',
    badges: ['supporter'],
    memberSince: 'August 2024',
    bio: 'Frame-by-frame motion nerd. Usually rewatching track-cycling slow-mo and rooftop choreography cuts.',
    topCategory: 'Cinematography',
    artwork: 'orbit',
  },
  'Toby R.': {
    color: '#a855f7',
    avatarShape: 'soft',
    badges: ['4k'],
    memberSince: 'May 2024',
    bio: 'Ambient cassette collector and nocturnal 4K stream enthusiast.',
    topCategory: 'Music Visuals',
    artwork: 'neon-drift',
  },
  'Samira D.': {
    color: '#2bc85a',
    avatarShape: 'circle',
    badges: ['supporter', 'verified'],
    memberSince: 'October 2022',
    bio: 'Art director building weekend visual reference reels for indie music videos and experimental documentary edits.',
    topCategory: 'Music Visuals',
    artwork: 'terrace',
  },
  'Studio Guest': {
    color: '#f261b8',
    avatarShape: 'squircle',
    badges: ['4k', 'supporter'],
    memberSince: 'January 2025',
    bio: 'Your personal PlumReel viewing log—track watch streaks, saved 4K reels, category taste, and community discussion reputation.',
    topCategory: 'Cinematography',
    artwork: 'studio',
  },
};

const ARTWORK_VARIANTS: ArtworkVariant[] = [
  'anamorphic',
  'prism',
  'neon-drift',
  'horizon',
  'orbit',
  'terrace',
  'waveform',
  'studio',
];

export function getMemberProfile(
  memberName: string,
  allVideos: VideoItem[],
  overrides?: {
    initials?: string;
    color?: string;
    avatarShape?: AvatarShape;
    badges?: CommentBadgeKind[];
  }
): MemberProfileData {
  const cleanName = memberName.trim() || 'Studio Guest';
  const preset = MEMBER_PRESETS[cleanName];
  const creatorMatch = ALL_CREATORS.find((c) => c.name === cleanName);
  const videoMatch = allVideos.find((v) => v.creator === cleanName);
  const isCreator = Boolean(creatorMatch || videoMatch);

  const seed = cleanName.split('').reduce((acc, ch, i) => acc + ch.charCodeAt(0) * (i + 3), 0);
  const initials =
    overrides?.initials ||
    cleanName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') ||
    'SG';

  const color = overrides?.color || preset?.color || creatorMatch?.palette[1] || '#f261b8';
  const avatarShape: AvatarShape =
    overrides?.avatarShape ||
    preset?.avatarShape ||
    (['squircle', 'circle', 'soft', 'hex'][seed % 4] as AvatarShape);

  const badges: CommentBadgeKind[] =
    overrides?.badges && overrides.badges.length > 0
      ? overrides.badges
      : preset?.badges || (isCreator ? ['creator', 'verified', '4k'] : ['4k', 'supporter']);

  const handle =
    creatorMatch?.handle ||
    videoMatch?.creatorHandle ||
    `@${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'viewer'}`;

  const bannerArtwork: ArtworkVariant =
    preset?.artwork || videoMatch?.artwork || ARTWORK_VARIANTS[seed % ARTWORK_VARIANTS.length];
  const bannerPalette: [string, string, string] =
    creatorMatch?.palette || videoMatch?.palette || ['#1f111c', color, '#a855f7'];

  // Deterministic 52x7 activity heatmap (weeks x days)
  const heatmap: number[][] = [];
  let activeDays = 0;
  for (let w = 0; w < 52; w++) {
    const col: number[] = [];
    for (let d = 0; d < 7; d++) {
      const n = (seed * 17 + w * 31 + d * 13 + ((w * d) % 7) * 19) % 100;
      // More recent weeks slightly livelier
      const recencyBoost = w > 38 ? 10 : 0;
      const score = n + recencyBoost;
      let level = 0;
      if (score > 86) level = 4;
      else if (score > 74) level = 3;
      else if (score > 61) level = 2;
      else if (score > 49) level = 1;
      if (level > 0) activeDays += 1;
      col.push(level);
    }
    heatmap.push(col);
  }

  const totalMinutes = activeDays * 46 + (seed % 58);
  const hoursStreamed = Math.floor(totalMinutes / 60);
  const remMins = totalMinutes % 60;

  const reelsWatched = isCreator ? 240 + (seed % 260) : 78 + (seed % 180);
  const commentsPosted = isCreator ? 320 + (seed % 640) : 44 + (seed % 920);
  const reviewsWritten = 6 + (seed % 28);
  const helpfulVotes = commentsPosted * 3 + (seed % 140);
  const curatedLists = 3 + (seed % 11);
  const reputationScore = isCreator ? 740 + (seed % 480) : 280 + (seed % 520);
  const upvoteRatio = Number((94.6 + ((seed % 48) / 10)).toFixed(1));

  const formatCounts = [
    48 + (seed % 40),
    26 + (seed % 24),
    14 + (seed % 18),
    10 + (seed % 12),
  ];
  const formatSum = formatCounts.reduce((a, b) => a + b, 0);
  const formatMix: MemberBreakdownItem[] = [
    {
      label: '4K Ultra HD',
      count: formatCounts[0],
      pct: Math.round((formatCounts[0] / formatSum) * 100),
      color: '#f261b8',
    },
    {
      label: 'Short Films',
      count: formatCounts[1],
      pct: Math.round((formatCounts[1] / formatSum) * 100),
      color: '#a855f7',
    },
    {
      label: 'Live Sessions',
      count: formatCounts[2],
      pct: Math.round((formatCounts[2] / formatSum) * 100),
      color: '#38bdf8',
    },
    {
      label: '1080p Masters',
      count: formatCounts[3],
      pct: Math.max(
        1,
        100 -
          Math.round((formatCounts[0] / formatSum) * 100) -
          Math.round((formatCounts[1] / formatSum) * 100) -
          Math.round((formatCounts[2] / formatSum) * 100)
      ),
      color: '#2bc85a',
    },
  ];

  const categoryPool: { label: Exclude<VideoCategory, 'All'>; color: string }[] = [
    { label: 'Cinematography', color: '#f261b8' },
    { label: 'Motion Design', color: '#a855f7' },
    { label: 'Music Visuals', color: '#38bdf8' },
    { label: '3D Animation', color: '#fecb31' },
    { label: 'Documentary', color: '#2bc85a' },
    { label: 'Live Sessions', color: '#fb7185' },
  ];
  const topCat = preset?.topCategory || creatorMatch?.specialty.split('&')[0].trim() as Exclude<VideoCategory, 'All'> || categoryPool[seed % categoryPool.length].label;
  const orderedCats = [
    ...categoryPool.filter((c) => c.label === topCat),
    ...categoryPool.filter((c) => c.label !== topCat),
  ].slice(0, 5);
  const catWeights = [38, 25, 17, 12, 8];
  const categoryTaste: MemberBreakdownItem[] = orderedCats.map((c, idx) => ({
    label: c.label,
    count: Math.max(4, Math.round((reelsWatched * catWeights[idx]) / 100)),
    pct: catWeights[idx],
    color: c.color,
  }));

  const baseRep = Math.max(80, reputationScore - 180);
  const days30: MemberReputationPoint[] = [
    { label: 'Nov 3', value: Math.round(reputationScore * 0.86) },
    { label: 'Nov 10', value: Math.round(reputationScore * 0.89) },
    { label: 'Nov 17', value: Math.round(reputationScore * 0.92) },
    { label: 'Nov 24', value: Math.round(reputationScore * 0.96) },
    { label: 'Dec 2', value: reputationScore },
  ];
  const year1: MemberReputationPoint[] = [
    { label: 'Jan', value: Math.round(baseRep * 0.45) },
    { label: 'Mar', value: Math.round(baseRep * 0.62) },
    { label: 'Jun', value: Math.round(baseRep * 0.78) },
    { label: 'Sep', value: Math.round(reputationScore * 0.88) },
    { label: 'Dec', value: reputationScore },
  ];
  const all: MemberReputationPoint[] = [
    { label: '2022', value: Math.round(baseRep * 0.2) },
    { label: '2023', value: Math.round(baseRep * 0.48) },
    { label: '2024', value: Math.round(baseRep * 0.76) },
    { label: '2025', value: Math.round(reputationScore * 0.91) },
    { label: 'Now', value: reputationScore },
  ];

  // Pick deterministic reels for Most Rewatched & Saved
  const rotatedVideos = allVideos.map((_, i) => allVideos[(i + (seed % allVideos.length)) % allVideos.length]);
  const mostRewatched = rotatedVideos.slice(0, 4).map((video, idx) => ({
    video,
    watchCount: 7 - idx + (seed % 3),
    lastWatched: idx === 0 ? 'Yesterday' : `${idx * 3 + 2}d ago`,
  }));
  const savedReels = rotatedVideos.slice(2, 10);

  const pinnedVideo = rotatedVideos[0];
  const pinnedFrame = pinnedVideo
    ? {
        title: pinnedVideo.title,
        note: `Favorite frame — clean highlight roll-off and atmosphere in ${pinnedVideo.category.toLowerCase()}.`,
        video: pinnedVideo,
      }
    : undefined;

  const wallPosts: MemberWallPost[] = [
    {
      id: `${cleanName}-w1`,
      author: 'Claire Moreau',
      initials: 'CM',
      color: '#f261b8',
      avatarShape: 'squircle',
      badges: ['verified', 'critic', '4k'],
      time: '4 hours ago',
      text: `Your breakdown notes on "${pinnedVideo?.title || 'last week’s 4K study'}" sent half our curation group back to rewatch it.`,
      likes: 18,
    },
    {
      id: `${cleanName}-w2`,
      author: 'Jonas Weber',
      initials: 'JW',
      color: '#a855f7',
      avatarShape: 'soft',
      badges: ['4k', 'supporter'],
      time: '2 days ago',
      text: 'Drop your favorite live bunker audio sessions here whenever you update your weekend list.',
      likes: 11,
    },
    {
      id: `${cleanName}-w3`,
      author: 'Samira D.',
      initials: 'SD',
      color: '#2bc85a',
      avatarShape: 'circle',
      badges: ['supporter', 'verified'],
      time: '6 days ago',
      text: 'Followed for the cinematography picks—clean taste across every category.',
      likes: 9,
    },
  ];

  const hotMatches = HOT_COMMENTS.filter((h) => h.commenterName === cleanName)
    .map((h, idx) => {
      const targetVideo = allVideos.find((v) => v.id === h.videoId) || rotatedVideos[idx % rotatedVideos.length];
      if (!targetVideo) return null;
      return {
        id: `hc-${h.id}`,
        video: targetVideo,
        text: h.commentText,
        time: `${4 + idx * 5} hours ago`,
        timestampMs: Date.now() - (4 + idx * 5) * 3600 * 1000,
        score: h.likes,
      } as MemberCommentActivity;
    })
    .filter((item): item is MemberCommentActivity => item !== null);

  const syntheticTemplates: {
    offset: number;
    buildText: (v: VideoItem) => string;
    time: string;
    hoursAgo: number;
    scoreBase: number;
    edited?: boolean;
    replyingTo?: string;
  }[] = [
    {
      offset: 0,
      buildText: (v) =>
        `The pacing and shadow detail in "${v.title}" are remarkably clean. Loved the transition right around the midpoint.`,
      time: '2 hours ago',
      hoursAgo: 2,
      scoreBase: 42,
    },
    {
      offset: 1,
      buildText: (v) =>
        `Watched this in ${v.is4K ? '4K' : '1080p'} on studio monitors—${v.creator}'s ${v.category.toLowerCase()} timing holds up on every rewatch.`,
      time: '9 hours ago',
      hoursAgo: 9,
      scoreBase: 27,
      edited: true,
    },
    {
      offset: 2,
      buildText: () =>
        `Agreed—watched the midpoint cut at 0.5x speed and the highlight roll-off stays completely natural without crushing blacks.`,
      time: '1 day ago',
      hoursAgo: 24,
      scoreBase: 19,
      replyingTo: rotatedVideos[2]?.creatorHandle || '@creator',
    },
    {
      offset: 3,
      buildText: (v) =>
        `Bookmarked "${v.title}" into our weekend reference list. The spatial room tone carries so much atmosphere.`,
      time: '3 days ago',
      hoursAgo: 72,
      scoreBase: 31,
    },
    {
      offset: 4,
      buildText: (v) =>
        `Notice how restrained the color grade stays here compared to typical ${v.category.toLowerCase()} uploads—zero clutter, pure craft.`,
      time: '5 days ago',
      hoursAgo: 120,
      scoreBase: 15,
    },
  ];

  const userComments: MemberCommentActivity[] = [...hotMatches];
  for (let i = 0; i < syntheticTemplates.length; i++) {
    const tpl = syntheticTemplates[i];
    const targetVideo = rotatedVideos[(tpl.offset + (seed % 3)) % rotatedVideos.length];
    if (!targetVideo) continue;
    if (userComments.some((c) => c.video.id === targetVideo.id && c.text === tpl.buildText(targetVideo))) {
      continue;
    }
    userComments.push({
      id: `${cleanName}-uc-${i}`,
      video: targetVideo,
      text: tpl.buildText(targetVideo),
      time: tpl.time,
      timestampMs: Date.now() - tpl.hoursAgo * 3600 * 1000,
      score: tpl.scoreBase + ((seed + i * 7) % 18),
      edited: tpl.edited,
      replyingTo: tpl.replyingTo,
    });
  }

  return {
    name: cleanName,
    handle,
    initials,
    color,
    avatarShape,
    badges,
    isCreator,
    bannerArtwork,
    bannerPalette,
    memberSince: preset?.memberSince || 'June 2023',
    profileViews: 640 + (seed % 3200),
    followers: isCreator ? 1240 + (seed % 1800) : 34 + (seed % 140),
    following: 18 + (seed % 64),
    bio:
      preset?.bio ||
      (isCreator
        ? `Filmmaker and active PlumReel community member sharing frame-level notes, curated reference reels, and watch logs.`
        : `Independent cinema enthusiast tracking 4K reels, sound design studies, and thoughtful community critiques on PlumReel.`),
    pinnedFrame,
    watchLog: {
      totalTimeLabel: `${hoursStreamed}h ${remMins}m watched across ${activeDays} days`,
      activeDays,
      heatmap,
    },
    stats: {
      viewing: {
        reelsWatched,
        hoursStreamed,
        fourKShare: `${formatMix[0].pct}%`,
        longestStreak: `${7 + (seed % 18)} days`,
      },
      community: {
        commentsPosted,
        reviewsWritten,
        helpfulVotes,
        curatedLists,
      },
      standing: {
        reputationScore,
        upvoteRatio,
        topCategory: categoryTaste[0].label as Exclude<VideoCategory, 'All'>,
      },
    },
    formatMix,
    categoryTaste,
    reputationSeries: {
      days30,
      year1,
      all,
    },
    mostRewatched,
    savedReels,
    userComments,
    wallPosts,
  };
}

export function parseDurationMinutes(duration: string): number {
  if (!duration || duration.toUpperCase() === 'LIVE') return 15;
  const parts = duration.split(':').map((p) => Number(p));
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return parts[0] + parts[1] / 60;
  }
  if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
    return parts[0] * 60 + parts[1] + parts[2] / 60;
  }
  return 10;
}

export function videoMatchesTag(video: VideoItem, tag: string): boolean {
  const normalized = tag.trim().toLowerCase();
  if (!normalized || normalized === 'all') return true;
  if (normalized === '4k reels' || normalized === '4k ultra hd') return video.is4K;
  if (normalized === 'staff picks') return video.views >= 120000 || video.likes >= 9000;
  if (normalized === '1080p hd') return !video.is4K;

  const videoTags = getTagsForVideo(video).map((t) => t.toLowerCase());
  if (videoTags.some((t) => t === normalized || t.includes(normalized) || normalized.includes(t))) {
    return true;
  }
  if (video.category.toLowerCase() === normalized) return true;

  const hay = `${video.title} ${video.description}`.toLowerCase();
  return hay.includes(normalized);
}

export interface TagCountItem {
  tag: string;
  count: number;
}

export function getTagCatalogCounts(videos: VideoItem[]): TagCountItem[] {
  const counts = new Map<string, number>();

  for (const video of videos) {
    const tags = getTagsForVideo(video);
    const seen = new Set<string>();
    for (const tag of tags) {
      if (!seen.has(tag)) {
        seen.add(tag);
        counts.set(tag, (counts.get(tag) || 0) + 1);
      }
    }
  }

  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

export function getCategoryCatalogCounts(videos: VideoItem[]): TagCountItem[] {
  const counts = new Map<string, number>();
  for (const cat of CATEGORIES) {
    if (cat !== 'All') counts.set(cat, 0);
  }
  for (const video of videos) {
    counts.set(video.category, (counts.get(video.category) || 0) + 1);
  }
  return Array.from(counts.entries()).map(([tag, count]) => ({ tag, count }));
}

