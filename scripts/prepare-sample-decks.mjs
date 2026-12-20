import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SEED_DIR = path.join(ROOT_DIR, 'release-out', 'seed-decks');

function writeJson(relPath, payload) {
  const fullPath = path.join(SEED_DIR, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, JSON.stringify(payload, null, 2), 'utf8');
}

function buildSeedDecks() {
  fs.rmSync(SEED_DIR, { recursive: true, force: true });
  fs.mkdirSync(SEED_DIR, { recursive: true });

  // 1. Starter slide deck template (Full English)
  writeJson('_template/slides.json', {
    isTemplate: true,
    title: 'Sample Presentation Template',
    subtitle: 'A clean starting layout for classroom lessons and workshops.',
    author: 'Du Kich Teacher Space',
    date: '2026-12',
    defaultTheme: 'du-kich',
    defaultGrid: true,
    slides: [
      {
        type: 'cover',
        chapter: 'Opening',
        kicker: 'Lesson Template',
        title: 'Build clear lessons with *focused slides*',
        subtitle: 'Open with one clear objective so students know ==what they will master today==.',
        meta: [
          { label: 'WORKSPACE', value: 'Du Kich Teacher Space' },
          { label: 'SKILLS', value: 'Reading · Writing · Speaking · Grammar' }
        ]
      },
      {
        type: 'toc',
        chapter: 'Agenda',
        kicker: 'Lesson Roadmap',
        title: 'Lesson *Overview*',
        subtitle: 'Click any section to jump directly to that part of the class.'
      },
      {
        type: 'editorial',
        chapter: 'Core Concept',
        chapterNum: '01',
        kicker: 'Section 01 · Main Idea',
        title: 'Explain one *key principle* per slide',
        body: [
          'Keep paragraphs short and use ==yellow highlights== for the takeaway students should remember.',
          'Add **concrete classroom examples** or follow-up prompts right below the main rule.'
        ],
        noteLabel: 'Teaching Tip',
        note: 'One slide works best when it carries a single clear idea instead of a wall of text.'
      },
      {
        type: 'closing',
        chapter: 'Wrap-up',
        kicker: 'Next Steps',
        title: 'Ready to *customize* this deck?',
        subtitle: 'Duplicate this template from the Library or edit any slide directly in Presenter mode.'
      }
    ]
  });

  // 2. Sample Lesson Deck (Full English)
  writeJson('lesson-decks/folder.json', {
    title: 'Lesson Decks',
    sub: 'Sample Slides & Templates',
    icon: 'deck'
  });

  writeJson('lesson-decks/01-welcome-lesson-sample/slides.json', {
    title: 'Welcome to Teacher Space',
    subtitle: 'Quick tour of slides, interactive quizzes, notes, and whiteboards.',
    author: 'Du Kich Teacher Space',
    date: '2026-12',
    defaultTheme: 'du-kich',
    defaultGrid: true,
    slides: [
      {
        type: 'cover',
        chapter: 'Welcome',
        kicker: 'Starter Lesson',
        title: 'Welcome to *Teacher Space*',
        subtitle: 'Present lessons, run live quizzes, sketch on an infinite whiteboard, and organize class notes in one local workspace.',
        meta: [
          { label: 'MODE', value: 'Offline-Ready Desktop App' },
          { label: 'DATA', value: 'Saved safely in Documents/DuKichTeacherSpace' }
        ]
      },
      {
        type: 'editorial',
        chapter: 'Workflow',
        chapterNum: '01',
        kicker: 'Section 01 · Teaching Flow',
        title: 'Everything you need during *live class*',
        body: [
          'Switch seamlessly between **Slide Decks**, **Interactive Quizzes**, **A4 Lesson Notes**, and **Infinite Whiteboards**.',
          'All your lesson files stay on your computer so ==class never stops when Wi-Fi drops==.'
        ],
        noteLabel: 'Quick Shortcut',
        note: 'Use the left and right arrow keys to move through slides, or open the whiteboard overlay anytime to annotate live.'
      },
      {
        type: 'editorial',
        chapter: 'Practice',
        chapterNum: '02',
        kicker: 'Section 02 · Sample Grammar Activity',
        title: 'Adjective order in *natural English*',
        body: [
          'Place **opinion adjectives** (beautiful, practical, unusual) before **fact adjectives** (green, wooden, ancient).',
          'Example: ==beautiful green mountains==, not "green beautiful mountains".'
        ],
        noteLabel: 'Try the Quiz',
        note: 'Open the Quizzes folder in the Library to run the matching 5-question Adjective Order practice quiz with your students.'
      }
    ]
  });

  // 3. Sample Quiz (Full English)
  writeJson('quizzes/folder.json', {
    title: 'Quizzes',
    sub: 'MCQ · Matching · Writing',
    icon: 'quiz'
  });

  writeJson('quizzes/sample-grammar/folder.json', {
    title: 'Sample Grammar',
    sub: 'Starter Practice Quizzes'
  });

  writeJson('quizzes/sample-grammar/adjectives-order/quiz.json', {
    version: 1,
    id: 'quiz',
    title: 'Adjective Order & Usage (Sample)',
    subtitle: '5 starter questions',
    settings: {
      shuffleQuestions: false,
      defaultTimerSec: 0
    },
    questions: [
      {
        id: 'q-1',
        type: 'mcq_single',
        instruction: 'Choose ONE correct answer (A, B, C, or D).',
        questionText: 'Look at those ____ in the distance.',
        points: 1,
        timeLimitSec: 0,
        generalExplanation: 'Opinion adjectives (beautiful) always come before fact adjectives such as color (green), without "and" between them.',
        options: [
          {
            id: 'opt-a',
            label: 'A',
            text: 'beautiful green mountains',
            isCorrect: true,
            explanation: 'Correct: opinion adjective (beautiful) precedes color adjective (green).'
          },
          {
            id: 'opt-b',
            label: 'B',
            text: 'green beautiful mountains',
            isCorrect: false,
            explanation: 'Color adjectives do not come before opinion adjectives.'
          },
          {
            id: 'opt-c',
            label: 'C',
            text: 'mountains beautiful green',
            isCorrect: false,
            explanation: 'Standard attributive adjectives appear before the noun.'
          },
          {
            id: 'opt-d',
            label: 'D',
            text: 'beautiful and green mountains',
            isCorrect: false,
            explanation: 'Do not join an opinion adjective and a color adjective with "and" before a noun.'
          }
        ]
      },
      {
        id: 'q-2',
        type: 'mcq_single',
        instruction: 'Choose ONE correct answer (A, B, C, or D).',
        questionText: 'Please speak softly. The baby is still ____.',
        points: 1,
        timeLimitSec: 0,
        generalExplanation: 'Adjectives starting with "a-" such as asleep, awake, alive, and afraid are used predicatively after linking verbs like "be".',
        options: [
          {
            id: 'opt-a',
            label: 'A',
            text: 'asleep',
            isCorrect: true,
            explanation: 'Correct: "asleep" follows the linking verb "is".'
          },
          {
            id: 'opt-b',
            label: 'B',
            text: 'asleeping',
            isCorrect: false,
            explanation: '"Asleeping" is not a valid English word.'
          },
          {
            id: 'opt-c',
            label: 'C',
            text: 'sleep',
            isCorrect: false,
            explanation: '"Sleep" is a verb or noun, not an adjective.'
          },
          {
            id: 'opt-d',
            label: 'D',
            text: 'slept',
            isCorrect: false,
            explanation: '"Slept" is the past form of sleep, not a state adjective.'
          }
        ]
      },
      {
        id: 'q-3',
        type: 'mcq_single',
        instruction: 'Choose ONE correct answer (A, B, C, or D).',
        questionText: 'She bought a ____ table for the study room.',
        points: 1,
        timeLimitSec: 0,
        generalExplanation: 'Follow the standard order: size (small) -> shape (round) -> material (wooden).',
        options: [
          {
            id: 'opt-a',
            label: 'A',
            text: 'wooden round small',
            isCorrect: false,
            explanation: 'Material should come closest to the noun.'
          },
          {
            id: 'opt-b',
            label: 'B',
            text: 'round small wooden',
            isCorrect: false,
            explanation: 'Size comes before shape.'
          },
          {
            id: 'opt-c',
            label: 'C',
            text: 'small round wooden',
            isCorrect: true,
            explanation: 'Correct: size (small) + shape (round) + material (wooden).'
          },
          {
            id: 'opt-d',
            label: 'D',
            text: 'small wooden round',
            isCorrect: false,
            explanation: 'Shape should appear before material.'
          }
        ]
      },
      {
        id: 'q-4',
        type: 'mcq_single',
        instruction: 'Choose ONE correct answer (A, B, C, or D).',
        questionText: 'The students felt ____ after finishing the timed reading test.',
        points: 1,
        timeLimitSec: 0,
        generalExplanation: 'Use "-ed" adjectives (exhausted) to describe how people feel, and "-ing" adjectives (exhausting) to describe what causes the feeling.',
        options: [
          {
            id: 'opt-a',
            label: 'A',
            text: 'exhausting',
            isCorrect: false,
            explanation: '"Exhausting" describes the test, not the students.'
          },
          {
            id: 'opt-b',
            label: 'B',
            text: 'exhausted',
            isCorrect: true,
            explanation: 'Correct: "-ed" describes the feeling experienced by the students.'
          },
          {
            id: 'opt-c',
            label: 'C',
            text: 'exhaust',
            isCorrect: false,
            explanation: '"Exhaust" is a verb or noun.'
          },
          {
            id: 'opt-d',
            label: 'D',
            text: 'exhaustion',
            isCorrect: false,
            explanation: '"Exhaustion" is a noun, whereas "felt" here requires an adjective.'
          }
        ]
      },
      {
        id: 'q-5',
        type: 'mcq_single',
        instruction: 'Choose ONE correct answer (A, B, C, or D).',
        questionText: 'We visited an ____ museum near the harbor.',
        points: 1,
        timeLimitSec: 0,
        generalExplanation: 'Opinion (interesting) comes before age (old) and origin (maritime/local).',
        options: [
          {
            id: 'opt-a',
            label: 'A',
            text: 'old interesting stone',
            isCorrect: false,
            explanation: 'Opinion adjectives precede age adjectives.'
          },
          {
            id: 'opt-b',
            label: 'B',
            text: 'stone old interesting',
            isCorrect: false,
            explanation: 'Material belongs right before the noun.'
          },
          {
            id: 'opt-c',
            label: 'C',
            text: 'interesting stone old',
            isCorrect: false,
            explanation: 'Age comes before material.'
          },
          {
            id: 'opt-d',
            label: 'D',
            text: 'interesting old stone',
            isCorrect: true,
            explanation: 'Correct: opinion (interesting) + age (old) + material (stone).'
          }
        ]
      }
    ]
  });

  // 4. Sample A4 Lesson Note (Full English)
  writeJson('notes/welcome-lesson-plan/meta.json', {
    slug: 'welcome-lesson-plan',
    title: 'Sample Lesson Plan',
    subtitle: 'A4 Teaching Note Template',
    pageCount: 1,
    createdAt: '20/12/26',
    updatedAt: '20/12/26'
  });

  writeJson('notes/welcome-lesson-plan/note.json', {
    version: 1,
    pageStyle: 'a4',
    pages: [
      {
        id: 'p-1',
        content: {
          type: 'doc',
          content: [
            {
              type: 'heading',
              attrs: { level: 1 },
              content: [{ type: 'text', text: 'Sample Lesson Plan: Adjective Order' }]
            },
            {
              type: 'paragraph',
              content: [
                {
                  type: 'text',
                  text: 'Use A4 Notes to draft handouts, writing feedback, or class outlines. You can export any note directly to PDF.'
                }
              ]
            },
            {
              type: 'heading',
              attrs: { level: 2 },
              content: [{ type: 'text', text: '1. Lesson Objectives' }]
            },
            {
              type: 'bulletList',
              content: [
                {
                  type: 'listItem',
                  content: [
                    {
                      type: 'paragraph',
                      content: [{ type: 'text', text: 'Distinguish opinion adjectives from fact adjectives.' }]
                    }
                  ]
                },
                {
                  type: 'listItem',
                  content: [
                    {
                      type: 'paragraph',
                      content: [{ type: 'text', text: 'Order size, age, shape, color, and material naturally before nouns.' }]
                    }
                  ]
                },
                {
                  type: 'listItem',
                  content: [
                    {
                      type: 'paragraph',
                      content: [{ type: 'text', text: 'Complete the 5-question practice quiz in under 4 minutes.' }]
                    }
                  ]
                }
              ]
            }
          ]
        }
      }
    ]
  });

  // 5. Sample Whiteboard (Full English)
  writeJson('whiteboards/folder.json', {
    title: 'Whiteboards',
    sub: 'Infinite Canvas',
    icon: 'board'
  });

  writeJson('whiteboards/welcome-board/meta.json', {
    slug: 'welcome-board',
    title: 'Sample Classroom Whiteboard',
    subtitle: 'Infinite Canvas Starter',
    createdAt: '2026-12-20T00:00:00.000Z',
    updatedAt: '20/12/26'
  });

  writeJson('whiteboards/welcome-board/board.json', {
    type: 'excalidraw',
    version: 2,
    source: 'du-kich-teacher-space',
    elements: [],
    appState: {
      viewBackgroundColor: '#faf8f5'
    },
    files: {}
  });

  // 6. Sample Visual Card Set (Full English)
  writeJson('visuals/english-adverbs-guide/meta.json', {
    slug: 'english-adverbs-guide',
    title: 'Five Types of Adverbs',
    subtitle: 'Manner · Frequency · Time · Degree · Linking',
    ratio: '4:5',
    surface: 'dot-grid',
    canvasCount: 2,
    templates: ['fanned-bookmark', 'qa-sticky'],
    createdAt: '20/12/26',
    updatedAt: '20/12/26'
  });

  writeJson('visuals/english-adverbs-guide/visual.json', {
    version: 1,
    title: 'Five Types of Adverbs',
    subtitle: 'Manner · Frequency · Time · Degree · Linking',
    ratio: '4:5',
    surface: 'dot-grid',
    accent: '#7C3AED',
    fontPair: 'academic-serif',
    watermark: 'Teacher Space',
    updatedAt: '20/12/26',
    canvases: [
      {
        id: 'c-adverb-cover',
        template: 'fanned-bookmark',
        surfaceOverride: '',
        bgColor: '#E5F87A',
        bgImage: 'bg-cyan-prism',
        accentOverride: '#CEFF3A',
        textColor: '#18181B',
        bgOverlayEnabled: false,
        bgOverlayColor: '#000000',
        bgOverlayOpacity: 75,
        data: {
          topNote: 'Grammar Visual',
          kicker: 'Quick reference for class',
          title: '/adverbs/',
          description: 'Five core groups students use every day.',
          footerLeft: 'Q&A',
          footerCenter: 'Teacher Space',
          footerRight: '-->'
        }
      },
      {
        id: 'c-adverb-1',
        template: 'qa-sticky',
        surfaceOverride: '',
        bgColor: '',
        bgImage: 'bg-cyan-prism',
        accentOverride: '',
        textColor: '',
        bgOverlayEnabled: false,
        bgOverlayColor: '#0F172A',
        bgOverlayOpacity: 38,
        data: {
          badgeNum: '1',
          question: 'How do adverbs of manner work?',
          answer: 'They describe how an action happens (carefully, fluently, quietly) and usually follow the main verb or object.',
          example: 'She explained the diagram clearly to the whole class.',
          footerLeft: 'Manner',
          footerRight: '01 / 05'
        }
      }
    ]
  });

  // 7. Empty ebooks index ready for teacher PDFs
  writeJson('ebooks/ebooks.json', []);

  console.log(`[SEED-BUILD] Created full-English sample library at ${SEED_DIR}`);
}

buildSeedDecks();
