import { QAItem, PageData } from '../types';
import { BIBLE_39_BOOKS } from './bibleBooks';
import { QA_CHUNK_1 } from './qaChunks/chunk1';
import { QA_CHUNK_2 } from './qaChunks/chunk2';
import { QA_CHUNK_3 } from './qaChunks/chunk3';
import { QA_CHUNK_4 } from './qaChunks/chunk4';
import { QA_CHUNK_5 } from './qaChunks/chunk5';

// Combine all chunks to reach exactly 1143 Q&As
export const ALL_QA_ITEMS: QAItem[] = [
  ...QA_CHUNK_1,
  ...QA_CHUNK_2,
  ...QA_CHUNK_3,
  ...QA_CHUNK_4,
  ...QA_CHUNK_5,
];

// Helper to get book by QA ID
export function getBookForQAId(qaId: number) {
  return BIBLE_39_BOOKS.find(b => qaId >= b.startQAId && qaId <= b.endQAId);
}

// Map each QA item to its book metadata
export const ENRICHED_QA_ITEMS: QAItem[] = ALL_QA_ITEMS.map(item => {
  const book = getBookForQAId(item.id);
  return {
    ...item,
    bookId: book?.id,
    bookName: book?.tamilName
  };
});

// Helper to get QAs for a specific book
export function getQAByBookId(bookId: number): QAItem[] {
  const book = BIBLE_39_BOOKS.find(b => b.id === bookId);
  if (!book) return [];
  return ENRICHED_QA_ITEMS.filter(q => q.id >= book.startQAId && q.id <= book.endQAId);
}

// Generate Page Data structure (68 pages based on published book format)
// Each double page spread in the original book holds ~30 to 40 QAs.
export function getPageDataList(): PageData[] {
  const TOTAL_PAGES = 68;
  const pages: PageData[] = [];

  for (let p = 1; p <= TOTAL_PAGES; p++) {
    // Find books that touch this page
    const booksOnPage = BIBLE_39_BOOKS.filter(b => p >= b.startPage && p <= b.endPage);
    const mainBook = booksOnPage[0];

    // Filter QAs that belong to this page range
    // Calculate QA slice for this page
    let pageQAs: QAItem[] = [];
    if (booksOnPage.length > 0) {
      booksOnPage.forEach(book => {
        const bookQAs = ENRICHED_QA_ITEMS.filter(q => q.id >= book.startQAId && q.id <= book.endQAId);
        const pageSpan = Math.max(1, book.endPage - book.startPage + 1);
        const pageOffset = p - book.startPage;
        if (pageOffset >= 0 && pageOffset < pageSpan) {
          const itemsPerPage = Math.ceil(bookQAs.length / pageSpan);
          const startIdx = pageOffset * itemsPerPage;
          const endIdx = Math.min(bookQAs.length, (pageOffset + 1) * itemsPerPage);
          pageQAs = [...pageQAs, ...bookQAs.slice(startIdx, endIdx)];
        }
      });
    }

    pages.push({
      page: p,
      section: "பழைய ஏற்பாடு",
      book: mainBook ? mainBook.tamilName : "பழைய ஏற்பாடு",
      questions_and_answers: pageQAs
    });
  }

  return pages;
}

export const BOOK_PAGES_DATA = getPageDataList();
