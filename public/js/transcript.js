export function createTranscript(root) {
  const lines = new Map();
  return {
    start({ transcript_id, source }) {
      const line = document.createElement('p');
      line.className = source;
      root.append(line);
      lines.set(transcript_id, line);
    },
    delta({ transcript_id, text, transcription_type }) {
      if (transcription_type === 'interim') return;
      lines.get(transcript_id)?.append(text);
      root.scrollTop = root.scrollHeight;
    },
    clear() {
      root.replaceChildren();
      lines.clear();
    },
  };
}
