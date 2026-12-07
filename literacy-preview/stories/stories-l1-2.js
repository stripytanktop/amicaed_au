/* Story Builder (free web preview) */
const STORY_LEVELS_L1_2 = [
  {
    "id": 1,
    "name": "Level 1",
    "focus": "Short 3-sentence stories with simple actions",
    "stories": [
      {
        "title": "Beach Day",
        "sentences": [
          {
            "tokens": [
              {
                "text": "First,",
                "pos": "other"
              },
              {
                "text": "Mia",
                "pos": "noun"
              },
              {
                "text": "packed",
                "pos": "verb"
              },
              {
                "text": "her",
                "pos": "other"
              },
              {
                "text": "red",
                "pos": "adj"
              },
              {
                "text": "bucket.",
                "pos": "noun"
              }
            ]
          },
          {
            "tokens": [
              {
                "text": "By",
                "pos": "other"
              },
              {
                "text": "the",
                "pos": "other"
              },
              {
                "text": "waves,",
                "pos": "noun"
              },
              {
                "text": "she",
                "pos": "other"
              },
              {
                "text": "spotted",
                "pos": "verb"
              },
              {
                "text": "a",
                "pos": "other"
              },
              {
                "choicePrompt": "What did Mia spot by the waves?",
                "options": [
                  {
                    "text": "giant",
                    "pos": "adj",
                    "followUp": {
                      "text": "crab.",
                      "pos": "noun"
                    }
                  },
                  {
                    "text": "playful",
                    "pos": "adj",
                    "followUp": {
                      "text": "seal.",
                      "pos": "noun"
                    }
                  },
                  {
                    "text": "shiny",
                    "pos": "adj",
                    "followUp": {
                      "text": "shell.",
                      "pos": "noun"
                    }
                  }
                ]
              }
            ]
          },
          {
            "tokens": [
              {
                "text": "Mia",
                "pos": "noun"
              },
              {
                "text": "smiled",
                "pos": "verb"
              },
              {
                "text": "and",
                "pos": "other"
              },
              {
                "text": "ran",
                "pos": "verb"
              },
              {
                "text": "back",
                "pos": "other"
              },
              {
                "text": "to",
                "pos": "other"
              },
              {
                "text": "tell",
                "pos": "verb"
              },
              {
                "text": "Dad.",
                "pos": "noun"
              }
            ]
          }
        ]
      },
      {
        "title": "The Muddy Pup",
        "sentences": [
          {
            "tokens": [
              {
                "text": "Leo",
                "pos": "noun"
              },
              {
                "text": "took",
                "pos": "verb"
              },
              {
                "text": "his",
                "pos": "other"
              },
              {
                "text": "little",
                "pos": "adj"
              },
              {
                "text": "puppy",
                "pos": "noun"
              },
              {
                "text": "outside.",
                "pos": "other"
              }
            ]
          },
          {
            "tokens": [
              {
                "text": "The",
                "pos": "other"
              },
              {
                "text": "cheeky",
                "pos": "adj"
              },
              {
                "text": "dog",
                "pos": "noun"
              },
              {
                "text": "jumped",
                "pos": "verb"
              },
              {
                "text": "into",
                "pos": "other"
              },
              {
                "text": "a",
                "pos": "other"
              },
              {
                "choicePrompt": "Where did the puppy jump?",
                "options": [
                  {
                    "text": "deep",
                    "pos": "adj",
                    "followUp": {
                      "text": "puddle.",
                      "pos": "noun"
                    }
                  },
                  {
                    "text": "soft",
                    "pos": "adj",
                    "followUp": {
                      "text": "flowerbed.",
                      "pos": "noun"
                    }
                  },
                  {
                    "text": "wet",
                    "pos": "adj",
                    "followUp": {
                      "text": "pond.",
                      "pos": "noun"
                    }
                  }
                ]
              }
            ]
          },
          {
            "tokens": [
              {
                "text": "Leo",
                "pos": "noun"
              },
              {
                "text": "laughed",
                "pos": "verb"
              },
              {
                "text": "and",
                "pos": "other"
              },
              {
                "text": "grabbed",
                "pos": "verb"
              },
              {
                "text": "a",
                "pos": "other"
              },
              {
                "text": "warm",
                "pos": "adj"
              },
              {
                "text": "towel.",
                "pos": "noun"
              }
            ]
          }
        ]
      },
      {
        "title": "Pancake Morning",
        "sentences": [
          {
            "tokens": [
              {
                "text": "Mum",
                "pos": "noun"
              },
              {
                "text": "mixed",
                "pos": "verb"
              },
              {
                "text": "eggs",
                "pos": "noun"
              },
              {
                "text": "and",
                "pos": "other"
              },
              {
                "text": "milk",
                "pos": "noun"
              },
              {
                "text": "in",
                "pos": "other"
              },
              {
                "text": "a",
                "pos": "other"
              },
              {
                "text": "bowl.",
                "pos": "noun"
              }
            ]
          },
          {
            "tokens": [
              {
                "text": "Soon,",
                "pos": "other"
              },
              {
                "text": "she",
                "pos": "other"
              },
              {
                "text": "cooked",
                "pos": "verb"
              },
              {
                "text": "three",
                "pos": "adj"
              },
              {
                "choicePrompt": "What did Mum cook?",
                "options": [
                  {
                    "text": "golden",
                    "pos": "adj",
                    "followUp": {
                      "text": "pancakes.",
                      "pos": "noun"
                    }
                  },
                  {
                    "text": "sweet",
                    "pos": "adj",
                    "followUp": {
                      "text": "muffins.",
                      "pos": "noun"
                    }
                  },
                  {
                    "text": "warm",
                    "pos": "adj",
                    "followUp": {
                      "text": "scones.",
                      "pos": "noun"
                    }
                  }
                ]
              }
            ]
          },
          {
            "tokens": [
              {
                "text": "We",
                "pos": "other"
              },
              {
                "text": "ate",
                "pos": "verb"
              },
              {
                "text": "every",
                "pos": "adj"
              },
              {
                "text": "bite",
                "pos": "noun"
              },
              {
                "text": "before",
                "pos": "other"
              },
              {
                "text": "school.",
                "pos": "noun"
              }
            ]
          }
        ]
      },
      {
        "title": "Flying the Kite",
        "sentences": [
          {
            "tokens": [
              {
                "text": "Ava",
                "pos": "noun"
              },
              {
                "text": "carried",
                "pos": "verb"
              },
              {
                "text": "her",
                "pos": "other"
              },
              {
                "text": "bright",
                "pos": "adj"
              },
              {
                "text": "kite",
                "pos": "noun"
              },
              {
                "text": "to",
                "pos": "other"
              },
              {
                "text": "the",
                "pos": "other"
              },
              {
                "text": "park.",
                "pos": "noun"
              }
            ]
          },
          {
            "tokens": [
              {
                "text": "A",
                "pos": "other"
              },
              {
                "text": "strong",
                "pos": "adj"
              },
              {
                "text": "wind",
                "pos": "noun"
              },
              {
                "text": "lifted",
                "pos": "verb"
              },
              {
                "text": "it",
                "pos": "other"
              },
              {
                "text": "above",
                "pos": "other"
              },
              {
                "text": "the",
                "pos": "other"
              },
              {
                "choicePrompt": "What did the kite fly above?",
                "options": [
                  {
                    "text": "tall",
                    "pos": "adj",
                    "followUp": {
                      "text": "trees.",
                      "pos": "noun"
                    }
                  },
                  {
                    "text": "green",
                    "pos": "adj",
                    "followUp": {
                      "text": "hill.",
                      "pos": "noun"
                    }
                  },
                  {
                    "text": "red",
                    "pos": "adj",
                    "followUp": {
                      "text": "slide.",
                      "pos": "noun"
                    }
                  }
                ]
              }
            ]
          },
          {
            "tokens": [
              {
                "text": "Ava",
                "pos": "noun"
              },
              {
                "text": "held",
                "pos": "verb"
              },
              {
                "text": "the",
                "pos": "other"
              },
              {
                "text": "string",
                "pos": "noun"
              },
              {
                "text": "tight",
                "pos": "adj"
              },
              {
                "text": "and",
                "pos": "other"
              },
              {
                "text": "cheered.",
                "pos": "verb"
              }
            ]
          }
        ]
      },
      {
        "title": "Bedtime Book",
        "sentences": [
          {
            "tokens": [
              {
                "text": "Noah",
                "pos": "noun"
              },
              {
                "text": "put",
                "pos": "verb"
              },
              {
                "text": "on",
                "pos": "other"
              },
              {
                "text": "his",
                "pos": "other"
              },
              {
                "text": "cosy",
                "pos": "adj"
              },
              {
                "text": "blue",
                "pos": "adj"
              },
              {
                "text": "pyjamas.",
                "pos": "noun"
              }
            ]
          },
          {
            "tokens": [
              {
                "text": "He",
                "pos": "other"
              },
              {
                "text": "picked",
                "pos": "verb"
              },
              {
                "text": "a",
                "pos": "other"
              },
              {
                "text": "bedtime",
                "pos": "noun"
              },
              {
                "text": "book",
                "pos": "noun"
              },
              {
                "text": "about",
                "pos": "other"
              },
              {
                "text": "a",
                "pos": "other"
              },
              {
                "choicePrompt": "Who was the book about?",
                "options": [
                  {
                    "text": "brave",
                    "pos": "adj",
                    "followUp": {
                      "text": "rocket.",
                      "pos": "noun"
                    }
                  },
                  {
                    "text": "sleepy",
                    "pos": "adj",
                    "followUp": {
                      "text": "koala.",
                      "pos": "noun"
                    }
                  },
                  {
                    "text": "tiny",
                    "pos": "adj",
                    "followUp": {
                      "text": "turtle.",
                      "pos": "noun"
                    }
                  }
                ]
              }
            ]
          },
          {
            "tokens": [
              {
                "text": "Dad",
                "pos": "noun"
              },
              {
                "text": "read",
                "pos": "verb"
              },
              {
                "text": "the",
                "pos": "other"
              },
              {
                "text": "story",
                "pos": "noun"
              },
              {
                "text": "until",
                "pos": "other"
              },
              {
                "text": "Noah",
                "pos": "noun"
              },
              {
                "text": "fell",
                "pos": "verb"
              },
              {
                "text": "asleep.",
                "pos": "adj"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "id": 2,
    "name": "Level 2",
    "focus": "Using time starters and vivid adjectives",
    "stories": []
  }
];
