import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const coreMatch = html.match(/<script id="mat-core">([\s\S]*?)<\/script>/);
if (!coreMatch) throw new Error('Inline mat core was not found');
const sandbox = {};
vm.runInNewContext(coreMatch[1], sandbox);
const M = sandbox.MatAir;
const plain = v => JSON.parse(JSON.stringify(v));
const byId = Object.fromEntries(M.MATS.map(m => [m.id, m]));

// A well-formed mat; `opt` overrides fields of its single buy option.
const mat = (over = {}, opt = {}) => ({
  id: 'x', tier: 4, lane: 36, short: 'X', name: 'X tiles', mm: 8, format: 'tiles', note: 'n',
  buy: [{ seller: 'Shop', variant: 'Black', qty: '63 tiles', ship: 'Free', lines: [{ n: 63, each: 10, sqft: 4 }], extra: null, url: 'https://example.com/p/x', ...opt }],
  steps: [{ status: 'none', text: 'a' }, { status: 'none', text: 'b' }, { status: 'none', text: 'c' }],
  ...over,
});

describe('data', () => {
  it('passes the built-in consistency check', () => {
    expect(plain(M.selfCheck(M.MATS))).toEqual([]);
  });

  it('has twelve mats in budget plus one over-budget benchmark', () => {
    expect(M.MATS).toHaveLength(13);
    expect(M.MATS.filter(m => m.right).map(m => m.id)).toEqual(['triumph']);
    expect(M.matTotal(byId.triumph)).toBeGreaterThan(M.BUDGET);
  });

  it('finds five lowest-band verified mats, all under $1,300, cheapest the Survivor tiles', () => {
    const t1 = M.MATS.filter(m => m.tier === 1 && !m.right);
    expect(t1).toHaveLength(5);
    expect(t1.every(m => M.matTotal(m) < 1300)).toBe(true);
    const cheapest = t1.slice().sort((a, b) => M.matTotal(a) - M.matTotal(b))[0];
    expect(cheapest.id).toBe('surv-tiles');
    expect(M.totalText(cheapest)).toBe('$667');
  });

  it('backs the chart note with the data', () => {
    expect(plain(M.calloutFacts(M.MATS))).toEqual({ verifiedMax: 1300, bench: '~$6,700' });
  });

  it('links every option to a product page a consumer can buy from', () => {
    for (const m of M.MATS) {
      expect(m.buy.length, m.id).toBeGreaterThan(0);
      for (const o of m.buy) {
        for (const u of [o.url].concat((o.more || []).map(x => x.url))) {
          expect(u.startsWith('https://'), u).toBe(true);
          expect(/\/collections\/|distributor|dealer/i.test(u), u).toBe(false);
        }
      }
    }
    expect(plain(M.best(byId['surv-rolls']).more.map(x => x.label))).toEqual(['60 sq ft roll']);
  });

  it('lists sellers and colours cheapest first, with the cheapest as the default', () => {
    for (const m of M.MATS) {
      const totals = M.options(m).map(M.optTotal);
      expect(totals, m.id).toEqual(totals.slice().sort((a, b) => a - b));
      expect(M.matTotal(m), m.id).toBe(totals[0]);
    }
    const tiles = M.options(byId['surv-tiles']);
    expect(tiles).toHaveLength(6);
    expect([tiles[0].seller, tiles[0].variant]).toEqual(['Home Depot', 'Black']);
    expect(tiles.map(o => o.seller)).toContain('Practice Sports');
    expect(M.optText(tiles[5])).toBe('$1,096 + shipping');
    expect(plain(M.options(byId['surv-rolls']).map(o => M.optText(o)))).toEqual(['$681', '$684', '$772', '$798', '$922 + freight']);
    expect(M.best(byId.ecore).seller).toBe('Greatmats');
    expect(M.options(byId['rk-pro'])).toHaveLength(4);
  });

  it('traces every mat through exactly three proof steps', () => {
    for (const m of M.MATS) {
      expect(m.steps.map(s => M.STATUSES.includes(s.status)), m.id).toEqual([true, true, true]);
    }
    expect(byId['surv-tiles'].steps[2].link.url).toContain('pd_pid=112137');
    expect(byId.fitlock.steps.map(s => s.status)).toEqual(['warn', 'bad', 'bad']);
  });
});

describe('cost', () => {
  it('totals whole packs and covers the area without a spare pack, for every option', () => {
    for (const m of M.MATS) {
      for (const o of m.buy) {
        expect(M.optSqft(o), m.id + ' ' + o.variant).toBeGreaterThanOrEqual(M.AREA);
        expect(M.optSqft(o) - Math.min(...o.lines.map(l => l.sqft)), m.id + ' ' + o.variant).toBeLessThan(M.AREA);
      }
    }
    expect(M.matTotal(byId['surv-rolls'])).toBeCloseTo(681.14, 2);
  });

  it('marks totals that still need freight or shipping', () => {
    expect(M.totalText(byId.ecore)).toBe('$640 + freight');
    expect(M.totalText(byId.aktivlok)).toBe('$716 + shipping');
    expect(M.totalText(byId.triumph)).toBe('~$6,700 + freight');
    expect(M.chartPrice(byId.triumph)).toBe('~$6,700 →');
    expect(M.shareText(byId.ecore)).toBe('21% of your $3,000 budget, before freight');
    expect(M.shareText(byId.triumph)).toBe('About 2.2× your $3,000 budget');
  });

  it('places in-budget mats inside the chart', () => {
    for (const m of M.MATS.filter(m => !m.right)) {
      expect(M.xPct(m), m.id).toBeGreaterThan(0);
      expect(M.xPct(m), m.id).toBeLessThanOrEqual(100);
    }
    expect(M.fmtMm(8)).toBe('8');
    expect(M.fmtMm(15.9)).toBe('15.9');
  });
});

describe('selfCheck', () => {
  it('accepts a well-formed mat', () => {
    expect(plain(M.selfCheck([mat()]))).toEqual([]);
  });

  it('catches broken entries', () => {
    const problems = plain(M.selfCheck([
      mat({ id: 'a', steps: [{ status: 'maybe', text: 'a' }, { status: 'ok', text: 'b' }, { status: 'ok', text: 'c' }] }),
      mat({ id: 'b' }, { url: 'http://example.com' }),
      mat({ id: 'c' }, { lines: [{ n: 400, each: 10, sqft: 1 }] }),
      mat({ id: 'd' }, { lines: [{ n: 10, each: 10, sqft: 4 }] }),
      mat({ id: 'e', lane: 10 }),
      mat({ id: 'f' }, { url: 'https://example.com/collections/mats' }),
      mat({ id: 'g' }, { lines: [] }),
      mat({ id: 'h' }, { more: [{ label: '60 sq ft roll', url: 'http://example.com' }] }),
      mat({ id: 'i', buy: [] }),
    ]));
    expect(problems.some(p => p.startsWith('[a] bad step 1'))).toBe(true);
    expect(problems.some(p => p.startsWith('[b] option 1 bad buy link'))).toBe(true);
    expect(problems.some(p => p.startsWith('[c] over budget'))).toBe(true);
    expect(problems.some(p => p.startsWith('[c] option 1 buys more units than needed'))).toBe(true);
    expect(problems.some(p => p.startsWith('[d] option 1 covers only 40'))).toBe(true);
    expect(problems.some(p => p.startsWith('[e] lane outside its row'))).toBe(true);
    expect(problems.some(p => p.startsWith('[f] option 1 buy link is not a product page'))).toBe(true);
    expect(problems.some(p => p.startsWith('[g] option 1 bad lines'))).toBe(true);
    expect(problems.some(p => p.startsWith('[h] option 1 bad buy link'))).toBe(true);
    expect(problems.some(p => p.startsWith('[i] no way to buy'))).toBe(true);
  });

  it('catches labels that would overlap in one lane', () => {
    const a = mat({ id: 'a' }, { lines: [{ n: 63, each: 10, sqft: 4 }] });
    const b = mat({ id: 'b' }, { lines: [{ n: 63, each: 11, sqft: 4 }] });
    expect(plain(M.selfCheck([a, b])).some(p => p.includes('label overlaps'))).toBe(true);
    expect(plain(M.selfCheck([a, { ...b, lane: 88 }]))).toEqual([]);
    expect(() => M.selfCheck([mat({ id: 'g' }, { lines: [] }), a])).not.toThrow();
  });

  it('keeps the “Unconfirmed” row clear of the chart note', () => {
    const wide = mat({ id: 'w', tier: 3, short: 'A very long product name here' }, { lines: [{ n: 63, each: 20, sqft: 4 }] });
    expect(plain(M.selfCheck([wide])).some(p => p.includes('runs into the chart note'))).toBe(true);
  });
});

describe('persisted state', () => {
  it('defaults to the Survivor tiles', () => {
    expect(plain(M.loadState(null))).toEqual({ sel: 'surv-tiles' });
  });

  it('keeps a known selection and drops anything else', () => {
    expect(M.loadState(JSON.stringify({ sel: 'ecore' })).sel).toBe('ecore');
    expect(M.loadState(JSON.stringify({ sel: 'nope' })).sel).toBe('surv-tiles');
    expect(M.loadState('{not json').sel).toBe('surv-tiles');
    expect(M.loadState('42').sel).toBe('surv-tiles');
  });
});
