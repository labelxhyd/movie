export const PROFESSIONS = [
  "director",
  "producer",
  "executive_producer",
  "location_scout",
  "cinematographer",
  "photographer",
  "art_director",
  "music_director",
  "creator",
  "student",
  "production_manager",
  "other",
] as const;
export type Profession = (typeof PROFESSIONS)[number];
