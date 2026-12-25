const notes = document.querySelector('#notes');
const count = document.querySelector('#count');
const summary = document.querySelector('#summary');
const points = document.querySelector('#points');
const questions = document.querySelector('#questions');
const feedback = document.querySelector('#feedback');
const stopWords = new Set('the is and of to in a an for on with as by it this that'.split(' '));

notes.addEventListener('input', () => {
  const words = notes.value.match(/\S+/g)?.length ?? 0;
  count.textContent = words === 1 ? '1 word' : `${words} words`;
  feedback.textContent = '';
  notes.removeAttribute('aria-invalid');
  summary.textContent = '';
  points.replaceChildren();
  questions.replaceChildren();
});

function analyzeNotes(text) {
  const sentences = text.split(/\n+|(?<=[.!?])\s+/)
    .map(line => line.trim().replace(/^[-•*]\s+/, ''))
    .filter(line => /[\p{L}\p{N}]/u.test(line));
  const frequency = new Map();
  let wordCount = 0;
  const entries = sentences.map((sentence, index) => {
    const words = sentence.match(/[\p{L}\p{N}]+/gu);
    wordCount += words.length;
    const keywords = words.filter(word => !stopWords.has(word.toLowerCase()));
    const counts = new Map();
    for (const word of keywords) {
      const term = word.toLowerCase();
      counts.set(term, (counts.get(term) ?? 0) + 1);
      frequency.set(term, (frequency.get(term) ?? 0) + 1);
    }
    return { sentence, index, counts };
  });

  for (const entry of entries) {
    entry.score = 0;
    for (const [term, count] of entry.counts) {
      entry.score += frequency.get(term) * count;
    }
  }
  const ranked = entries.sort((a, b) => b.score - a.score);
  return { ranked, frequency, wordCount };
}

function addKeyPoint(term, sentence) {
  const item = document.createElement('li');
  const label = document.createElement('strong');
  label.textContent = term;
  item.append(label, ' — ', sentence);
  points.append(item);
}

function addQuestion(term, sentence) {
  const prompt = sentence.replace(/[\p{L}\p{N}]+/gu, word =>
    word.toLowerCase() === term ? '____' : word
  );
  const item = document.createElement('li');
  const button = document.createElement('button');
  const answer = document.createElement('strong');
  answer.id = `answer-${questions.children.length + 1}`;
  answer.textContent = term;
  answer.hidden = true;
  button.type = 'button';
  button.textContent = 'Show Answer';
  button.setAttribute('aria-controls', answer.id);
  button.setAttribute('aria-expanded', 'false');
  button.addEventListener('click', () => {
    answer.hidden = !answer.hidden;
    button.textContent = answer.hidden ? 'Show Answer' : 'Hide Answer';
    button.setAttribute('aria-expanded', String(!answer.hidden));
  });
  item.append(prompt, document.createElement('br'), button, answer);
  questions.append(item);
}

function showKeyPointsAndQuiz(ranked, frequency) {
  const topWords = [...frequency].sort((a, b) => b[1] - a[1]).slice(0, 5);
  for (const [term] of topWords) {
    // Starting with the highest-scoring sentence breaks ties in local word counts.
    let strongest = ranked[0];
    for (const entry of ranked) {
      if ((entry.counts.get(term) ?? 0) > (strongest.counts.get(term) ?? 0)) {
        strongest = entry;
      }
    }
    addKeyPoint(term, strongest.sentence);
    addQuestion(term, strongest.sentence);
  }
}

document.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  const { ranked, frequency, wordCount } = analyzeNotes(notes.value);
  if (ranked.length < 2 || wordCount < 10 || !frequency.size) {
    feedback.textContent = 'Please paste a little more detail so we can make your short notes. Try at least two sentences and ten words.';
    notes.setAttribute('aria-invalid', 'true');
    notes.focus();
    return;
  }

  const length = Math.min(6, Math.max(2, Math.round(ranked.length * 0.3)));
  summary.textContent = ranked.slice(0, length)
    .sort((a, b) => a.index - b.index)
    .map(entry => entry.sentence)
    .join(' ');

  points.replaceChildren();
  questions.replaceChildren();
  showKeyPointsAndQuiz(ranked, frequency);
});
