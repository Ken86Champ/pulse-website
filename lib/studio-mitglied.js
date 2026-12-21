'use strict';
// Mitglieder eines Studios (Ken, 20.12.2026): QR-Code → eigene Seite des
// Studios → Karte → 7 Tage Test → CHF 29 pro Monat. Zahlung und Teststart sind
// derselbe Weg wie beim Direktkunden (lib/pulse-trial.js), nur mit Studio.
const { env, InvalidRequest, UUID } = require('./onboarding-server');
const { trialConfig } = require('./pulse-trial');
const STUDIO_CONSENT = 'pulse-studio-2026-12-20-v1';
const CODE = /^[a-z0-9]{10}$/;
const LAENDER = ['CH', 'LI', 'DE', 'AT'];

// Eigener Schalter: der Direktverkauf darf laufen, ohne dass Studioseiten offen sind.
function studioConfig() {
  if (process.env.PULSE_STUDIO_ENABLED !== 'true') throw new Error('Studioseiten noch nicht freigeschaltet');
  const settings = trialConfig(), price = env('PULSE_STUDIO_PRICE_ID'), dashboard = env('PULSE_DASHBOARD_ORIGIN');
  if (!/^price_[A-Za-z0-9]+$/.test(price) || new URL(dashboard).origin !== dashboard || !dashboard.startsWith('https://')) throw new Error('Studio-Konfiguration ungültig');
  return { ...settings, price, dashboard };
}

// Welches Studio zu einem Code gehört, weiss nur das Dashboard. Der Browser
// schickt den Code; Kennung und Name kommen immer vom Server, nie von ihm.
async function ladeStudio(code, dashboard) {
  if (typeof code !== 'string' || !CODE.test(code)) return null;
  const antwort = await fetch(`${dashboard}/api/studio-seite?code=${code}`, { signal: AbortSignal.timeout(6000), headers: { Accept: 'application/json' } });
  if (antwort.status === 404) return null;
  if (!antwort.ok) throw new Error(`Dashboard antwortet ${antwort.status}`);
  const s = await antwort.json();
  if (!UUID.test(s.id || '') && !/^[0-9a-f-]{36}$/.test(s.id || '')) throw new Error('Dashboard liefert kein Studio');
  return { id: s.id, name: String(s.name || '').slice(0, 80), coach: String(s.coach || '').slice(0, 60), logoUrl: /^https:\/\//.test(s.logoUrl || '') ? s.logoUrl : null };
}

// Nur, was es für Zahlung und Zuordnung braucht. Ziele, Gesundheit und Training
// nimmt der Trainer im Dashboard auf — die Seite fragt danach nicht.
function pruefeAngaben(roh) {
  if (!roh || typeof roh !== 'object' || Array.isArray(roh)) throw new InvalidRequest('Angaben fehlen');
  const text = (k, max, name) => {
    const w = typeof roh[k] === 'string' ? roh[k].trim() : '';
    if (!w || w.length > max) throw new InvalidRequest(`Bitte prüfen: ${name}`);
    return w;
  };
  const a = { firstName: text('firstName', 60, 'Vorname'), lastName: text('lastName', 60, 'Nachname'),
    email: text('email', 254, 'E-Mail').toLowerCase(), phone: text('phone', 25, 'Handynummer'), country: text('country', 2, 'Land') };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email)) throw new InvalidRequest('Bitte prüfen: E-Mail');
  if (!/^[+0-9 ()-]{7,25}$/.test(a.phone) || a.phone.replace(/\D/g, '').length < 7) throw new InvalidRequest('Bitte prüfen: Handynummer');
  if (!LAENDER.includes(a.country)) throw new InvalidRequest('Bitte prüfen: Land');
  for (const k of ['adult', 'healthConsent', 'termsAccepted']) {
    if (roh[k] !== true) throw new InvalidRequest('Bitte alle drei Punkte bestätigen');
    a[k] = true;
  }
  return a;
}
module.exports = { STUDIO_CONSENT, CODE, LAENDER, studioConfig, ladeStudio, pruefeAngaben };
