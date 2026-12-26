// node check.js: catches typos in schedule.js
const { SCHEDULE, expandSchedule } = require('./schedule.js');
const all = expandSchedule(SCHEDULE), dow = { tue: 2, wed: 3, thu: 4, fri: 5 };
const months = Object.values(SCHEDULE.years).reduce((n, y) => n + 13 - y.firstMonth, 0);
let bad = 0; const fail = m => { bad++; console.log('FAIL', m); };
for (const [y, b] of Object.entries(SCHEDULE.years)) for (const d in dow) for (const [t, r] of Object.entries(b[d]))
  if (r.split('|').length !== 13 - b.firstMonth) fail(`${y} ${d} ${t}: wrong month count`);
for (const [d, dates] of Object.entries(all)) {
  const of = t => Object.keys(dates).filter(k => dates[k].includes(t)).sort();
  for (const k of Object.keys(dates)) if (new Date(k + 'T00:00Z').getUTCDay() !== dow[d]) fail(`${k} is not ${d}`);
  const gap = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5;
  of('plastic').forEach((k, i, a) => { if (i && gap(a[i - 1], k) !== 14) fail(`${d} plastic gap ${a[i - 1]} ${k}`); });
  of('green').forEach((k, i, a) => { if (i && gap(a[i - 1], k) % 14) fail(`${d} green off cycle ${k}`); if (i && gap(a[i-1],k) > 14) console.log(d, 'green pause', a[i-1], '->', k); });
  of('paper').forEach(k => { if (!dates[k].includes('plastic')) fail(`${d} paper without plastic ${k}`); });
  if (new Set(of('paper').map(k => k.slice(0, 7))).size !== months || of('paper').length !== months) fail(`${d} paper not monthly`);
  of('green').forEach(k => { if (dates[k].includes('plastic')) fail(`${d} green+plastic ${k}`); });
  console.log(d, ['plastic', 'paper', 'green', 'tree'].map(t => t + ' ' + of(t).length).join(', '));
}
console.log(bad ? bad + ' problems' : 'All dates consistent'); process.exit(bad ? 1 : 0);
