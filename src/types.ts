export interface BibleBook {
  id: number;
  tamilName: string;
  englishName: string;
  chapters: number;
  questionCount: number;
  startPage: number;
  endPage: number;
  startQAId: number;
  endQAId: number;
}

export interface QAItem {
  id: number;
  question: string; // Tamil question text
  answer: string;   // Verse reference + answer text
  bookId?: number;  // Optional reference to BibleBook id
  bookName?: string;
}

export interface PageData {
  page: number;
  section?: string;
  book?: string;
  questions_and_answers: QAItem[];
}

export type FontFamily = 'noto-sans' | 'noto-serif' | 'mukta' | 'arima' | 'anek' | 'system';
export type FontSize = 'small' | 'medium' | 'large' | 'xlarge';
export type LineSpacing = 'tight' | 'normal' | 'relaxed';
export type ThemeMode = 'warm' | 'clean' | 'night';
export type ViewMode = 'single' | 'spread';

export interface ReaderSettings {
  fontFamily: FontFamily;
  fontSize: FontSize;
  fontSizePx: number; // Dynamic font size slider (14px to 24px)
  lineSpacing: LineSpacing;
  theme: ThemeMode;
  viewMode: ViewMode;
}
