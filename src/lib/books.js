export const COURSE_BOOK_GROUPS = [
  {
    level: 'Basic',
    badge: 'LEVEL 01',
    books: [
      {
        id: 'basic-sb',
        level: 'Basic',
        type: 'Student Book',
        title: 'Basic - Student Book',
        url: '/@course-pdf/basic-sb'
      },
      {
        id: 'basic-wb',
        level: 'Basic',
        type: 'Workbook',
        title: 'Basic - Workbook',
        url: '/@course-pdf/basic-wb'
      }
    ]
  },
  {
    level: 'Foundation',
    badge: 'LEVEL 02',
    books: [
      {
        id: 'foundation-sb',
        level: 'Foundation',
        type: 'Student Book',
        title: 'Foundation - Student Book',
        url: '/@course-pdf/foundation-sb'
      },
      {
        id: 'foundation-wb',
        level: 'Foundation',
        type: 'Workbook',
        title: 'Foundation - Workbook',
        url: '/@course-pdf/foundation-wb'
      }
    ]
  },
  {
    level: 'Intermediate',
    badge: 'LEVEL 03',
    books: [
      {
        id: 'intermediate-sb',
        level: 'Intermediate',
        type: 'Student Book',
        title: 'Intermediate - Student Book',
        url: '/@course-pdf/intermediate-sb'
      },
      {
        id: 'intermediate-wb',
        level: 'Intermediate',
        type: 'Workbook',
        title: 'Intermediate - Workbook',
        url: '/@course-pdf/intermediate-wb'
      }
    ]
  }
];

const BUILTIN_COURSE_BOOKS = COURSE_BOOK_GROUPS.flatMap((g) =>
  g.books.map((b) => ({ ...b, format: 'pdf', sourceFormat: 'pdf' }))
);

const ebookIndexModules = import.meta.glob('../../decks/ebooks/ebooks.json', { eager: true });

function normalizeCustomBook(item) {
  if (!item || !item.id || !item.title) return null;
  const fmt = (item.format || 'pdf').toLowerCase();
  const srcFmt = (item.sourceFormat || fmt).toLowerCase();
  return {
    id: item.id,
    level: item.level || srcFmt.toUpperCase(),
    type: item.type || (fmt === 'docx' ? 'Word Document' : fmt === 'pptx' ? 'Presentation' : 'PDF Document'),
    format: fmt,
    sourceFormat: srcFmt,
    title: item.title,
    url: item.url || `/@course-pdf/${encodeURIComponent(item.id)}`,
    isCustom: true
  };
}

function loadStaticCustomEbooks() {
  const list = [];
  for (const mod of Object.values(ebookIndexModules)) {
    const arr = mod.default || mod;
    if (Array.isArray(arr)) {
      for (const item of arr) {
        const norm = normalizeCustomBook(item);
        if (norm) list.push(norm);
      }
    }
  }
  return list;
}

let cachedCustomBooks = loadStaticCustomEbooks();

export const ALL_COURSE_BOOKS = [...BUILTIN_COURSE_BOOKS, ...cachedCustomBooks];

function syncAllCourseBooks() {
  const merged = [...BUILTIN_COURSE_BOOKS, ...cachedCustomBooks];
  ALL_COURSE_BOOKS.splice(0, ALL_COURSE_BOOKS.length, ...merged);
  return ALL_COURSE_BOOKS;
}

export function getAllCourseBooks() {
  return ALL_COURSE_BOOKS;
}

export async function fetchAllCourseBooks() {
  try {
    const resp = await fetch('/@api/documents/list', { cache: 'no-store' });
    if (resp.ok) {
      const data = await resp.json();
      if (data && data.ok && Array.isArray(data.books)) {
        cachedCustomBooks = data.books.map(normalizeCustomBook).filter(Boolean);
        return syncAllCourseBooks();
      }
    }
  } catch {
    // Fallback to static build list
  }
  return ALL_COURSE_BOOKS;
}

export function getCourseBookById(id) {
  return ALL_COURSE_BOOKS.find((b) => b.id === id) || null;
}

export async function fetchCourseBookById(id) {
  const existing = getCourseBookById(id);
  if (existing) return existing;
  await fetchAllCourseBooks();
  return getCourseBookById(id);
}
