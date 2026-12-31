# CheekuNotes
Paste your long study notes and get a short summary, key points and
quiz questions for last-minute revision. Built for students like me
who need short notes the night before an exam.

## How it works
Everything runs in your browser. Sentences are scored by how often
their important words appear in your notes; the highest-scoring
sentences become the summary, and quiz questions hide one important
word from key sentences. No login, no API key, your notes never
leave your device.

## Live demo
https://shaurya8008.github.io/CheekuNotes/

## Roadmap
- PDF upload support: extract text from a PDF in the browser and run
  the same summary flow, no server needed.
- Hindi and Hinglish notes: handle common Hindi words (hai, ka, ki,
  mein, aur) so scoring works for mixed-language notes.
- Flashcards and saved history: flip key points into flashcards and
  keep past summaries in localStorage.

See the open issues for details on each of these.

## Contributing
Issues and pull requests are welcome. If you want to work on one of
the roadmap items, comment on the issue first so we do not duplicate
effort. Keep everything client-side: no server, no login, no API key.
