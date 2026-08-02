// Utility functions for converting Bible Q&A text into natural spoken Tamil audio chunks

// Spoken Tamil numbers up to 10000
export function numberToSpokenTamil(num: number): string {
  if (isNaN(num) || num <= 0) return 'பூஜ்யம்';

  const ones = [
    '', 'ஒன்று', 'இரண்டு', 'மூன்று', 'நான்கு', 'ஐந்து', 'ஆறு', 'ஏழு', 'எட்டு', 'ஒன்பது', 'பத்து',
    'பதினொன்று', 'பன்னிரண்டு', 'பதின்மூன்று', 'பதினான்கு', 'பதினைந்து', 'பதினாறு', 'பதினேழு', 'பதினெட்டு', 'பத்தொன்பது'
  ];

  const tens = ['', 'பத்து', 'இருபது', 'முப்பது', 'நாற்பது', 'ஐம்பது', 'அறுபது', 'எழுபது', 'எண்பது', 'தொண்ணூறு'];
  const tensPrefix = ['', 'பத்து ', 'இருபத்து ', 'முப்பத்து ', 'நாற்பத்து ', 'ஐம்பத்து ', 'அறுபத்து ', 'எழுபத்து ', 'எண்பத்து ', 'தொண்ணூற்று '];

  if (num < 20) return ones[num];

  if (num < 100) {
    const t = Math.floor(num / 10);
    const r = num % 10;
    return r === 0 ? tens[t] : tensPrefix[t] + ones[r];
  }

  if (num < 1000) {
    const h = Math.floor(num / 100);
    const r = num % 100;
    const hundredPrefixes = ['', 'நூற்று ', 'இருநூற்று ', 'முந்நூற்று ', 'நானூற்று ', 'ஐந்நூற்று ', 'அறுநூற்று ', 'எழுநூற்று ', 'எண்ணூற்று ', 'தொள்ளாயிரத்து '];
    const hundredExact = ['', 'நூறு', 'இருநூறு', 'முந்நூறு', 'நானூறு', 'ஐந்நூறு', 'அறுநூறு', 'எழுநூறு', 'எண்ணூறு', 'தொள்ளாயிரம்'];

    return r === 0 ? hundredExact[h] : hundredPrefixes[h] + numberToSpokenTamil(r);
  }

  if (num < 10000) {
    const th = Math.floor(num / 1000);
    const r = num % 1000;
    const thousandPrefixes = ['', 'ஆயிரத்து ', 'இரண்டாயிரத்து ', 'மூன்றாயிரத்து ', 'நான்காயிரத்து ', 'ஐந்தாயிரத்து ', 'ஆறாயிரத்து ', 'ஏழாயிரத்து ', 'எட்டாயிரத்து ', 'ஒன்பதாயிரத்து '];
    const thousandExact = ['', 'ஆயிரம்', 'இரண்டாயிரம்', 'மூன்றாயிரம்', 'நான்காயிரம்', 'ஐந்தாயிரம்', 'ஆறாயிரம்', 'ஏழாயிரம்', 'எட்டாயிரம்', 'ஒன்பதாயிரம்'];

    return r === 0 ? thousandExact[th] : thousandPrefixes[th] + numberToSpokenTamil(r);
  }

  return num.toString();
}

/**
 * Formats a Q&A item into fluent spoken Tamil text for Google Audio synthesis
 */
export function formatQAForTamilSpeech(qa: { id: number; question: string; answer: string }): string {
  // Convert question ID to spoken Tamil words
  const qaIdTamil = numberToSpokenTamil(qa.id);

  // Format verse answer: e.g. "14 : 4 - ஒலிவ மலையின் மேல்" -> "அதிகாரம் 14, வசனம் 4, ஒலிவ மலையின் மேல்"
  let formattedAnswer = qa.answer;

  // Replace chapter : verse references with spoken Tamil
  formattedAnswer = formattedAnswer.replace(/(\d+)\s*:\s*(\d+)(?:\s*-\s*(\d+))?/g, (_match, ch, v1, v2) => {
    const chNum = parseInt(ch, 10);
    const v1Num = parseInt(v1, 10);
    const chTamil = numberToSpokenTamil(chNum);
    const v1Tamil = numberToSpokenTamil(v1Num);

    if (v2) {
      const v2Num = parseInt(v2, 10);
      const v2Tamil = numberToSpokenTamil(v2Num);
      return `அதிகாரம் ${chTamil}, வசனம் ${v1Tamil} முதல் ${v2Tamil} வரை, `;
    }
    return `அதிகாரம் ${chTamil}, வசனம் ${v1Tamil}, `;
  });

  // Clean hyphen separators and replace with commas for natural pauses
  formattedAnswer = formattedAnswer.replace(/\s*-\s*/g, ', ');

  // Convert any remaining numbers in question or answer into Tamil spoken numbers
  const cleanQuestion = qa.question.replace(/\b(\d+)\b/g, (_m, n) => numberToSpokenTamil(parseInt(n, 10)));
  const cleanAnswerText = formattedAnswer.replace(/\b(\d+)\b/g, (_m, n) => numberToSpokenTamil(parseInt(n, 10)));

  // Clean unwanted punctuation symbols that cause TTS to pronounce character names:
  // Strip colons, hyphens, question marks, quotes, brackets, slashes
  let safeQuestion = cleanQuestion.replace(/[\?:\-\/\\""''`!;(){}\[\]]/g, ' ');
  let safeAnswer = cleanAnswerText.replace(/[\?:\-\/\\""''`!;(){}\[\]]/g, ' ');

  // Standardize dots to commas for natural clause pauses
  safeQuestion = safeQuestion.replace(/\./g, ', ');
  safeAnswer = safeAnswer.replace(/\./g, ', ');

  // Combine into unified Tamil spoken text with clean comma pauses
  let fullSpokenText = `கேள்வி எண் ${qaIdTamil}, ${safeQuestion}, பதில், ${safeAnswer}`;

  // Clean up multiple spaces, multiple commas, and ensure clean ", " formatting
  fullSpokenText = fullSpokenText
    .replace(/\s+/g, ' ')
    .replace(/\s*,\s*/g, ', ')
    .replace(/(,\s*)+/g, ', ')
    .replace(/^,\s*/, '')
    .replace(/,\s*$/, '.')
    .trim();

  return fullSpokenText;
}

/**
 * Splits Tamil spoken text into safe chunk sizes (< 180 chars) for Google TTS URL limits
 */
export function splitTamilTextIntoAudioChunks(text: string, maxLength = 180): string[] {
  // Strip non-pause symbols while retaining clean commas and ending dots
  let cleanText = text.replace(/[\?:\-\/\\""''`!;(){}\[\]]/g, ' ');
  cleanText = cleanText.replace(/\s+/g, ' ').trim();

  if (cleanText.length <= maxLength) {
    return [cleanText];
  }

  // Split on clause boundaries (commas) first to preserve natural phrasing
  const parts = cleanText.split(/,\s*/);
  const chunks: string[] = [];
  let currentChunk = '';

  for (const part of parts) {
    if (!part.trim()) continue;

    if ((currentChunk ? currentChunk + ', ' + part : part).length <= maxLength) {
      currentChunk = currentChunk ? currentChunk + ', ' + part : part;
    } else {
      if (currentChunk) chunks.push(currentChunk);

      if (part.length > maxLength) {
        const words = part.split(' ');
        let subChunk = '';
        for (const word of words) {
          if ((subChunk + ' ' + word).length <= maxLength) {
            subChunk = subChunk ? subChunk + ' ' + word : word;
          } else {
            if (subChunk) chunks.push(subChunk);
            subChunk = word;
          }
        }
        currentChunk = subChunk;
      } else {
        currentChunk = part;
      }
    }
  }
  if (currentChunk) chunks.push(currentChunk);

  return chunks;
}

/**
 * Returns audio stream URLs (Server API and Fallback) for given spoken Tamil text
 */
export function getTamilAudioUrls(spokenText: string): string[] {
  const chunks = splitTamilTextIntoAudioChunks(spokenText, 180);
  return chunks.map(chunk => {
    const encoded = encodeURIComponent(chunk);
    return `/api/tts?text=${encoded}`;
  });
}

export function getFallbackTamilAudioUrls(spokenText: string): string[] {
  const chunks = splitTamilTextIntoAudioChunks(spokenText, 180);
  return chunks.map(chunk => {
    const encoded = encodeURIComponent(chunk);
    return `https://translate.google.com/translate_tts?ie=UTF-8&tl=ta&client=tw-ob&q=${encoded}`;
  });
}
