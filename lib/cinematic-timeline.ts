export const CINEMATIC_SCENES = [
  { id: 'hero', index: '01', title: 'FIND WHAT MATTERS' },
  { id: 'understanding', index: '02', title: 'UNDERSTANDING' },
  { id: 'features', index: '03', title: 'EXPLORE THE WEB' },
  { id: 'how-it-works', index: '04', title: 'HOW IT WORKS' },
  { id: 'audience', index: '05', title: 'CURIOUS MINDS' },
  { id: 'closing', index: '06', title: 'EARLY ACCESS' },
] as const;

export type CinematicSceneId = (typeof CINEMATIC_SCENES)[number]['id'];
