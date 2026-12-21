'use strict';
const Stripe = require('stripe');
const { createHmac } = require('node:crypto');
const { db, reply, encryptHealthData, UUID, InvalidRequest } = require('../lib/onboarding-server');
const { FLOW, PREIS_STUDIO, validPrice } = require('../lib/pulse-trial');
const { STUDIO_CONSENT, studioConfig, ladeStudio, pruefeAngaben } = require('../lib/studio-mitglied');

// Karte eines Studio-Mitglieds hinterlegen. Gleiche Absicherung wie
// api/trial-checkout.js; eigener Endpunkt, damit der Direktverkauf unberührt bleibt.
module.exports = async function(req, res) {
  if (req.method !== 'POST') return reply(res, 405, { error: 'Methode nicht erlaubt' });
  try {
    const settings = studioConfig();
    if (req.headers.origin !== settings.origin) return reply(res, 403, { error: 'Ungültiger Ursprung' });
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return reply(res, 415, { error: 'JSON erforderlich' });
    if (Buffer.byteLength(JSON.stringify(req.body ?? {})) > 4096) return reply(res, 413, { error: 'Eingabe zu gross' });
    const { angaben: roh, consentVersion, attemptId, code, kunde } = req.body ?? {};
    if (consentVersion !== STUDIO_CONSENT || !UUID.test(attemptId || '')) throw new InvalidRequest('Bitte die Seite neu laden');
    if (kunde != null && !UUID.test(kunde)) throw new InvalidRequest('Dieser Link ist unvollständig. Bitte frag dein Studio.');
    const angaben = pruefeAngaben(roh);
    const quelle = req.headers['x-vercel-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown';
    // Mitglieder melden sich oft im selben WLAN an. Zehn Fächer je Adresse geben
    // dem Studio zehnmal so viel Platz — und bleiben trotzdem eine Grenze, weil
    // wechselnde E-Mails kein elftes Fach eröffnen.
    const schluessel = text => createHmac('sha256', settings.encryptionKey).update(text).digest('hex');
    const fach = parseInt(schluessel(angaben.email).slice(0, 8), 16) % 10;
    const eimer = schluessel(`studio:${quelle}:${fach}`);
    if (!await db('rpc/pulse_allow_checkout', '', 'POST', { p_bucket: eimer })) return reply(res, 429, { error: 'Zu viele Versuche. Bitte warte einen Moment.' });
    const studio = await ladeStudio(code, settings.dashboard);
    if (!studio) return reply(res, 404, { error: 'Studio nicht gefunden' });
    const fingerprint = createHmac('sha256', settings.encryptionKey).update(JSON.stringify([angaben, studio.id, kunde ?? null, settings.mode, settings.tenant, settings.price, STUDIO_CONSENT])).digest('hex');
    const [pending] = await db('pulse_trials', `select=attempt_fingerprint,status,stripe_checkout_session_id&id=eq.${attemptId}`);
    if (pending && (pending.attempt_fingerprint !== fingerprint || pending.status !== 'awaiting_setup')) return reply(res, 409, { error: 'Anmeldung bereits verwendet. Bitte die Seite neu laden.' });
    // Vor der Karte prüfen, nicht danach: sonst hinterlegt jemand seine Karte,
    // und die Registrierung scheitert erst an der Regel „ein Test je Person".
    const [schon] = await db('pulse_trials', `select=id&tenant_id=eq.${settings.tenant}&mode=eq.${settings.mode}&email=eq.${encodeURIComponent(angaben.email)}&customer_id=not.is.null&limit=1`);
    if (schon) return reply(res, 409, { error: 'Diese Anmeldung geht online nicht. Bitte melde dich bei deinem Studio.' });
    const stripe = new Stripe(settings.stripeKey, { maxNetworkRetries: 1, timeout: 8000 });
    if (!validPrice(await stripe.prices.retrieve(settings.price), settings.mode, PREIS_STUDIO)) throw new Error('Studiopreis stimmt nicht');
    let session;
    if (pending) session = await stripe.checkout.sessions.retrieve(pending.stripe_checkout_session_id);
    else {
      const metadata = { pulse_flow: FLOW, pulse_pending_id: attemptId, pulse_studio_id: studio.id };
      const customer = await stripe.customers.create({ email: angaben.email, metadata }, { idempotencyKey: `pulse_trial_customer_${attemptId}` });
      const seite = `${settings.origin}/studio/${code}`;
      session = await stripe.checkout.sessions.create({
        mode: 'setup', currency: 'chf', customer: customer.id, locale: 'de',
        client_reference_id: attemptId, metadata, setup_intent_data: { metadata },
        custom_text: { submit: { message: '7 Tage kostenlos, sobald dein Coaching eingerichtet und verbunden ist. Danach CHF 29/Monat. Vor Testende kündbar; heute keine Abbuchung.' } },
        success_url: `${seite}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: kunde ? `${seite}?kunde=${kunde}` : seite
      }, { idempotencyKey: `pulse_trial_checkout_${attemptId}` });
      await db('pulse_trials', '', 'POST', {
        id: attemptId, tenant_id: settings.tenant, email: angaben.email, stripe_checkout_session_id: session.id,
        mode: settings.mode, price_id: settings.price, locale: 'de', consent_version: STUDIO_CONSENT,
        encrypted_answers: encryptHealthData(angaben, attemptId), attempt_fingerprint: fingerprint,
        studio_id: studio.id, studio_name: studio.name, studio_kunde_id: kunde ?? null
      });
    }
    if (session.status !== 'open' || !session.url || new URL(session.url).origin !== 'https://checkout.stripe.com') return reply(res, 409, { error: 'Anmeldung nicht mehr offen. Bitte die Seite neu laden.' });
    return reply(res, 200, { checkoutUrl: session.url });
  } catch (error) {
    if (error instanceof InvalidRequest) return reply(res, 400, { error: error.message });
    if (error.type === 'StripeIdempotencyError') return reply(res, 409, { error: 'Anmeldung wird bereits verarbeitet' });
    console.error('pulse_studio_anmeldung_fehlgeschlagen', error.type || error.name, error.message);
    return reply(res, 503, { error: 'Anmeldung momentan nicht verfügbar' });
  }
};
