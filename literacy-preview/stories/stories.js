/* Story Builder (free web preview) */
const STORY_LEVELS_PART2 = [
  {
    "id": 5,
    "name": "Level 5",
    "focus": "5-sentence narratives with rich setting and connectives",
    "stories": []
  },
  {
    "id": 6,
    "name": "Level 6",
    "focus": "Complex clauses, cause-and-effect, and vivid verbs",
    "stories": []
  },
  {
    "id": 7,
    "name": "Level 7",
    "focus": "Extended multi-clause narratives with cohesive transitions",
    "stories": []
  }
];
const STORY_LEVELS = [
  ...(typeof STORY_LEVELS_L1_2 !== "undefined" ? STORY_LEVELS_L1_2 : []),
  ...(typeof STORY_LEVELS_L3_4 !== "undefined" ? STORY_LEVELS_L3_4 : []),
  ...STORY_LEVELS_PART2
];
