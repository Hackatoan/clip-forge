// Parse SubRip (.srt) and WebVTT (.vtt) subtitle text into caption cues.
// Returns [{ start, end, text }] in seconds, sorted by start.
const TS = /(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})/;

function toSeconds(str) {
  const m = TS.exec(str);
  if (!m) return null;
  const ms = Number(m[4].padEnd(3, '0'));
  return Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]) + ms / 1000;
}

export function parseSubtitles(raw) {
  const text = String(raw || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
  const cues = [];
  for (const block of text.split(/\n{2,}/)) {
    const lines = block.split('\n').filter(l => l.trim() !== '');
    const i = lines.findIndex(l => l.includes('-->'));
    if (i < 0) continue; // WEBVTT header, NOTE/STYLE blocks, etc.
    const [a, b] = lines[i].split('-->');
    const start = toSeconds(a);
    const end = toSeconds(b);
    if (start == null || end == null || end <= start) continue;
    const body = lines.slice(i + 1).join(' ')
      .replace(/<[^>]+>/g, '')        // strip <i>, <b>, <c.class>, <00:00:01.000>
      .replace(/\{\\[^}]*\}/g, '')    // strip SSA-style {\an8}
      .trim();
    if (body) cues.push({ start, end, text: body });
  }
  return cues.sort((x, y) => x.start - y.start);
}

export const CAPTION_STYLE = {
  x: 0.5, y: 0.88, fontSize: 44, color: '#ffffff', bold: true,
  stroke: '#000000', strokeWidth: 6, bg: '#000000', align: 'center',
};
