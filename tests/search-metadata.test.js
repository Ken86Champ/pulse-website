'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { tmpdir } = require('node:os');
const { execFileSync } = require('node:child_process');

for (const mode of ['production', 'preview']) {
  test('PULSE Suchmetadaten: ' + mode, t => {
    const tmp = fs.mkdtempSync(path.join(tmpdir(), 'pulse-search-'));
    t.after(() => fs.rmSync(tmp, { recursive: true, force: true }));
    const root = path.join(__dirname, '..');
    const files = fs.readdirSync(root).filter(name => name.endsWith('.html'));
    const file = name => path.join(tmp, 'public', name);
    fs.mkdirSync(file(''));
    fs.mkdirSync(path.join(tmp, 'scripts'));
    const script = path.join(tmp, 'scripts', 'prepare-seo.js');
    fs.copyFileSync(path.join(root, 'scripts', 'prepare-seo.js'), script);
    for (const name of files) fs.copyFileSync(path.join(root, name), file(name));
    execFileSync(process.execPath, [script], { env: { VERCEL_ENV: mode } });
    const read = name => fs.readFileSync(file(name), 'utf8');
    const base = 'https://www.pulsecoach.ch/';
    const sitemap = read('sitemap.xml');
    const live = mode === 'production';
    assert.ok(live ? read('robots.txt').includes('Sitemap: ' + base + 'sitemap.xml') : read('robots.txt').includes('Disallow: /'));
    assert.equal(sitemap.includes('vercel.app'), false);
    assert.ok(sitemap.includes('<loc>' + base + '</loc>'));
    assert.ok(sitemap.includes('<loc>' + base + 'unternehmen.html</loc>'));
    for (const name of files) {
      const html = read(name);
      const url = base + (name === 'index.html' ? '' : name);
      const listed = sitemap.includes('<loc>' + url + '</loc>');
      if (/^(onboarding|abo-kuendigen|widerruf)/.test(name)) assert.equal(listed, false);
      assert.ok(html.includes('<link rel="canonical" href="' + url + '">'), name);
      assert.equal((html.match(/<meta name="robots"/g) || []).length, 1);
      assert.ok(html.includes('<meta name="robots" content="' + (listed && live ? 'index,' : 'noindex,')), name);
      if (listed) {
        const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
        assert.ok(JSON.parse(json)['@graph'].some(item => item.url === url), name);
      }
      assert.equal(html.split('</head>')[1], fs.readFileSync(path.join(root, name), 'utf8').split('</head>')[1], name);
    }
  });
}
