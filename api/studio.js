'use strict';
const { db, reply } = require('../lib/onboarding-server');
const { studioConfig, ladeStudio } = require('../lib/studio-mitglied');

// Was die Seite eines Studios anzeigt: vor der Bestellung nach Code, danach nach Sitzung.
module.exports = async function(req, res) {
  if (req.method !== 'GET') return reply(res, 405, { error: 'Methode nicht erlaubt' });
  try {
    const settings = studioConfig(), sitzung = req.query?.session_id;
    if (sitzung !== undefined) {
      if (typeof sitzung !== 'string' || !new RegExp(`^cs_${settings.mode}_[A-Za-z0-9]{15,200}$`).test(sitzung)) return reply(res, 400, { error: 'Ungültiger Link' });
      const [trial] = await db('pulse_trials', `select=studio_name,status,trial_end&stripe_checkout_session_id=eq.${sitzung}&mode=eq.${settings.mode}&studio_id=not.is.null&limit=1`);
      if (!trial) return reply(res, 404, { error: 'Bestellung nicht gefunden' });
      return reply(res, 200, { name: trial.studio_name, status: trial.status, trialEnd: trial.trial_end });
    }
    const studio = await ladeStudio(req.query?.code, settings.dashboard);
    if (!studio) return reply(res, 404, { error: 'Studio nicht gefunden' });
    // Die Kennung bleibt auf dem Server — die Seite braucht sie nicht.
    return reply(res, 200, { name: studio.name, coach: studio.coach, logoUrl: studio.logoUrl });
  } catch (error) {
    console.error('pulse_studioseite_fehlgeschlagen', error.name, error.message);
    return reply(res, 503, { error: 'Seite momentan nicht verfügbar' });
  }
};
