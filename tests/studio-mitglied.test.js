'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { randomBytes } = require('node:crypto');
const { PGlite } = require('@electric-sql/pglite');
const { CODE, STUDIO_CONSENT, pruefeAngaben, studioConfig, ladeStudio } = require('../lib/studio-mitglied');
const { validPrice, startTrial, PREIS_STUDIO } = require('../lib/pulse-trial');
const checkout = require('../api/studio-checkout'), info = require('../api/studio');
const STUDIO = '11111111-1111-4111-8111-111111111111', ANDERES = '22222222-2222-4222-8222-222222222222', KUNDE = '33333333-3333-4333-8333-333333333333';
const TENANT = '550e8400-e29b-41d4-a716-446655440001', VERSUCH = '550e8400-e29b-41d4-a716-446655440000';
const preis = { active: true, livemode: false, currency: 'chf', unit_amount: 2900, recurring: { interval: 'month', interval_count: 1, usage_type: 'licensed' } };
const angaben = { firstName: 'Nina', lastName: 'Muster', email: 'Nina@Example.invalid', phone: '079 123 45 67', country: 'CH', adult: true, healthConsent: true, termsAccepted: true };
const antwort = () => ({ setHeader() {}, status(c) { this.code = c; return this; }, json(b) { this.body = b; return b; } });
function umgebung(t, extra = {}) {
  const vorher = { ...process.env };
  t.after(() => { process.env = vorher; });
  Object.assign(process.env, { PULSE_STUDIO_ENABLED: 'true', PULSE_B2C_TRIAL_ENABLED: 'true', PULSE_SECURE_ONBOARDING_ENABLED: 'true',
    PULSE_STRIPE_SECRET_KEY: 'sk_' + 'test_synthetic', PULSE_STRIPE_MODE: 'test', PULSE_B2C_TENANT_ID: TENANT, PULSE_STRIPE_PRICE_ID: 'price_direkt', PULSE_STUDIO_PRICE_ID: 'price_studio',
    PULSE_PUBLIC_ORIGIN: 'https://www.example.com', PULSE_DASHBOARD_ORIGIN: 'https://app.example.com', PULSE_HEALTH_DATA_KEY: randomBytes(32).toString('base64'),
    PULSE_ONBOARDING_SUPABASE_URL: 'https://db.example.com', PULSE_ONBOARDING_SUPABASE_SECRET_KEY: 'sb_secret_synthetic', PULSE_STRIPE_WEBHOOK_SECRET: 'whsec_synthetic' }, extra);
}
const anfrage = body => ({ method: 'POST', headers: { origin: 'https://www.example.com', 'content-type': 'application/json' }, body });
const bestellung = { angaben, consentVersion: STUDIO_CONSENT, attemptId: VERSUCH, code: 'abc123defg', kunde: null };

test('Ohne eigenen Schalter ist keine Studioseite offen, auch wenn der Direkttest läuft', async t => {
  umgebung(t, { PULSE_STUDIO_ENABLED: '' });
  assert.throws(studioConfig);
  const a = antwort(); await checkout(anfrage(bestellung), a); assert.equal(a.code, 503);
  const b = antwort(); await info({ method: 'GET', query: { code: 'abc123defg' } }, b); assert.equal(b.code, 503);
});
test('Angaben: alle Bestätigungen sind Pflicht, Unbekanntes wird nicht gespeichert', () => {
  const ok = pruefeAngaben({ ...angaben, studio_id: ANDERES });
  assert.equal(ok.email, 'nina@example.invalid'); assert.equal('studio_id' in ok, false);
  for (const k of ['adult', 'healthConsent', 'termsAccepted']) assert.throws(() => pruefeAngaben({ ...angaben, [k]: false }));
  for (const [k, w] of [['email', 'x'], ['phone', '12'], ['country', 'US'], ['firstName', ' ']]) assert.throws(() => pruefeAngaben({ ...angaben, [k]: w }));
});
test('Der Code geht nur gültig ans Dashboard', async t => {
  let rufe = 0; t.mock.method(globalThis, 'fetch', async () => { rufe++; return new Response('', { status: 404 }); });
  assert.equal(await ladeStudio('../admin', 'https://app.example.com'), null); assert.equal(rufe, 0);
  assert.equal(await ladeStudio('abc123defg', 'https://app.example.com'), null); assert.equal(rufe, 1);
  assert.ok(!CODE.test('ABC'));
});
test('Die Seite erfährt Name und Logo, nie die Kennung des Studios', async t => {
  umgebung(t); t.mock.method(globalThis, 'fetch', async () => Response.json({ id: STUDIO, name: 'Studio Nord', coach: 'Lea', logoUrl: 'http://unsicher/x.png' }));
  const a = antwort(); await info({ method: 'GET', query: { code: 'abc123defg' } }, a);
  assert.deepEqual(a.body, { name: 'Studio Nord', coach: 'Lea', logoUrl: null });
});
test('Fremder Ursprung, alte Bedingungen und doppelte Person kommen nicht bis zur Karte', async t => {
  umgebung(t); const gerufen = [];
  t.mock.method(globalThis, 'fetch', async url => { const u = String(url); gerufen.push(u);
    if (u.includes('stripe.com')) throw Error('Stripe darf nicht gerufen werden');
    if (u.includes('pulse_allow_checkout')) return Response.json(true);
    if (u.includes('studio-seite')) return Response.json({ id: STUDIO, name: 'Studio Nord' });
    return Response.json(u.includes('customer_id=not.is.null') ? [{ id: 'x' }] : []); });
  const a = antwort(); await checkout({ ...anfrage(bestellung), headers: { origin: 'https://boese.example', 'content-type': 'application/json' } }, a); assert.equal(a.code, 403);
  const b = antwort(); await checkout(anfrage({ ...bestellung, consentVersion: 'alt' }), b); assert.equal(b.code, 400);
  assert.equal(gerufen.length, 0);
  const c = antwort(); await checkout(anfrage(bestellung), c); assert.equal(c.code, 409);
});
test('Preis: CHF 29 nur für Studios, CHF 98 nur direkt', async t => {
  assert.equal(validPrice(preis, 'test', PREIS_STUDIO), true); assert.equal(validPrice(preis, 'test'), false);
  assert.equal(validPrice({ ...preis, unit_amount: 9800 }, 'test', PREIS_STUDIO), false);
  umgebung(t);
  const ende = new Date(Math.floor(Date.now() / 1000) * 1000 + 7 * 86400000).toISOString();
  const zeile = { id: VERSUCH, studio_id: STUDIO, price_id: 'price_studio', mode: 'test', stripe_customer_id: 'cus_x', stripe_payment_method_id: 'pm_x', trial_end: ende };
  t.mock.method(globalThis, 'fetch', async url => Response.json(String(url).includes('claim') ? [zeile] : false));
  const stripe = { prices: { retrieve: async () => preis }, paymentMethods: { retrieve: async () => ({ customer: 'cus_x', livemode: false }) },
    subscriptions: { create: async e => ({ id: 'sub_x', status: 'trialing', customer: 'cus_x', livemode: false, trial_end: e.trial_end }) } };
  assert.equal((await startTrial(VERSUCH, KUNDE, stripe, { tenant: TENANT, mode: 'test' })).status, 'trialing');
  delete zeile.studio_id;
  await assert.rejects(startTrial(VERSUCH, KUNDE, stripe, { tenant: TENANT, mode: 'test' }), /konfiguriert/);
});
test('Postgres: das Studio wandert vom Test zum Kauf, Direktkunden bleiben ohne Studio', async () => {
  const db = new PGlite();
  try {
    await db.exec('create role anon; create role authenticated; create role service_role;');
    for (const f of ['sql/pulse-secure-checkout.sql', 'sql/pulse-checkout-atomic.sql']) await db.exec(readFileSync(f, 'utf8'));
    await db.exec('alter table pulse_coaching_customers add column stripe_subscription_status text;');
    await db.exec(readFileSync('supabase/migrations/20261127133559_pulse_b2c_trial.sql', 'utf8'));
    const m = readFileSync('supabase/migrations/20261220150000_pulse_studio_mitglieder.sql', 'utf8'); await db.exec(m); await db.exec(m);
    const neu = (id, mail, sitzung, studio, kunde) => db.query(`insert into pulse_trials(id,tenant_id,email,stripe_checkout_session_id,mode,price_id,locale,consent_version,encrypted_answers,studio_id,studio_kunde_id) values($1,$2,$3,$4,'test','price_x','de','v','{}',$5,$6)`, [id, TENANT, mail, sitzung, studio, kunde]);
    await neu(VERSUCH, 'a@example.invalid', 'cs_test_a', STUDIO, KUNDE); await neu(KUNDE, 'b@example.invalid', 'cs_test_b', null, null);
    await db.query('select pulse_register_trial($1,$2,$3,$4)', [VERSUCH, 'cs_test_a', 'cus_a', 'pm_a']); await db.query('select pulse_register_trial($1,$2,$3,$4)', [KUNDE, 'cs_test_b', 'cus_b', 'pm_b']);
    const r = (await db.query('select email,studio_id,studio_kunde_id from pulse_coaching_customers order by email')).rows;
    assert.deepEqual(r, [{ email: 'a@example.invalid', studio_id: STUDIO, studio_kunde_id: KUNDE }, { email: 'b@example.invalid', studio_id: null, studio_kunde_id: null }]);
    const p = await db.query("select has_function_privilege('anon','pulse_register_trial(uuid,text,text,text)','EXECUTE') as a"); assert.equal(p.rows[0].a, false);
  } finally { await db.close(); }
});
test('Bedingungen: öffentliche Seite und gespeicherte Fassung sind gleich, ohne CHF 98', () => {
  const ohne = s => s.replace(/\n\s*<!-- Wortgleich[^>]*-->/, '');
  const seite = readFileSync('onboarding-studio-agb.html', 'utf8'), fassung = readFileSync(`legal/versions/${STUDIO_CONSENT}.html`, 'utf8');
  assert.equal(ohne(seite), fassung); assert.ok(!/CHF 98/.test(seite)); assert.ok(/CHF 29/.test(seite));
  const html = readFileSync('onboarding-studio.html', 'utf8'); assert.ok(!/CHF 98/.test(html)); assert.ok(html.includes(STUDIO_CONSENT));
});
