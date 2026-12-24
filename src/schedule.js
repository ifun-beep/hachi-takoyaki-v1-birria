import { $, niceDate, todayISO } from './util.js';
import { SCHEDULE } from './data.js';

export function initSchedule() {
  $('#drops-guide').textContent = SCHEDULE.guide;

  const stops = SCHEDULE.stops
    .filter((s) => s.date >= todayISO())
    .sort((a, b) => a.date.localeCompare(b.date));
  $('#drops-stops').hidden = !stops.length;
  $('#drops-stops').innerHTML = stops
    .map((s) => `<li><time datetime="${s.date}">${niceDate(s.date)}</time><b>${s.place}</b><span>${s.time || ''}</span></li>`)
    .join('');

  $('#drops-tiles').innerHTML = SCHEDULE.tiles
    .map((t) => {
      const out = t.href.startsWith('#') ? '' : ' target="_blank" rel="noopener"';
      return `<li><a href="${t.href}"${out}><b>${t.title}</b><span>${t.to}</span></a></li>`;
    })
    .join('');
}
