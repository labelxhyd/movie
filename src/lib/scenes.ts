/** Sample scenes on the home page, each with the photo that shows its mood. */
export const SCENES = {
  railway: "/places/railway-1.webp",
  school: "/photos/school.jpg",
  fort: "/places/real-golconda-fort-2.webp",
  village: "/places/hill-2.webp",
} as const;
export type SceneKey = keyof typeof SCENES;
