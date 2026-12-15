'use strict';
const { readFileSync, writeFileSync, readdirSync } = require('node:fs');
const { join } = require('node:path');
const output = join(__dirname, '..', 'public');
const production = process.env.VERCEL_ENV === 'production';
const origin = 'https://www.pulsecoach.ch';
const write = (name, data) => writeFileSync(join(output, name), data);
const pages = new Set(['index.html','unternehmen.html','marketplace.html','business-demo.html','affiliate.html','kontakt.html','impressum.html','datenschutz.html','agb.html','disclaimer.html']);
const urls = [];
const urlFor = file => origin + '/' + (file === 'index.html' ? '' : file);
const meta = {
  'index.html': ['PULSE Coaching Schweiz | Training, Ernährung und Erholung', 'Dein digitaler Health Coach über WhatsApp oder Telegram. Trainingsplan, Übungsvideos, Ernährung und Wochenberichte in der App. 7 Tage testen, danach CHF 98 pro Monat.'],
  'unternehmen.html': ['PULSE Business | Coaching-Software für Fitnessstudios und Trainer', 'Betreue deine Kunden über Telegram und die PULSE-App. Behalte Training, Ernährung und Fortschritte im Dashboard im Blick. Kostenlose Demo buchen.'],
  'marketplace.html': ['PULSE Marketplace für Fitnessstudios | Vorschau', 'Der PULSE Marketplace ist in Vorbereitung. Entdecke, wie dein Studio passende Produkte im Coaching und in der PULSE-App empfehlen kann.'],
  'business-demo.html': ['PULSE Business Demo | Coaching-Software live erleben', 'Lerne PULSE Business in 45 Minuten per Google Meet kennen. Kostenlose Demo für Fitnessstudios und Personal Trainer buchen.']
};
const esc = value => value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const org = origin + '/#organization', site = origin + '/#website';
function graph(file, title, description, url) {
  const nodes = [
    {'@type':'Organization','@id':org,name:'10X Group GmbH',url:origin+'/impressum.html',brand:{'@type':'Brand',name:'PULSE'},address:{'@type':'PostalAddress',addressLocality:'St. Gallen',postalCode:'9000',addressCountry:'CH'}},
    {'@type':'WebSite','@id':site,url:origin+'/',name:'PULSE',alternateName:'PULSE Coaching',inLanguage:'de-CH',publisher:{'@id':org}}
  ];
  const page = {'@type':file==='kontakt.html'?'ContactPage':'WebPage','@id':url+'#webpage',url,name:title,description,inLanguage:'de-CH',isPartOf:{'@id':site},publisher:{'@id':org}};
  nodes.push(page);
  if(file==='index.html'||file==='unternehmen.html'){
    const b2c=file==='index.html';
    const service={'@type':'Service','@id':url+'#service',name:b2c?'PULSE Personal':'PULSE Business',url,description,provider:{'@id':org},serviceType:b2c?'Digitales Coaching für Training, Ernährung und Erholung':'Coaching-Software für Fitnessstudios und Personal Trainer'};
    page.mainEntity={'@id':service['@id']};
    if(b2c){
      service.offers={'@type':'Offer',url:url+'#preis',price:'98.00',priceCurrency:'CHF',description:'7 Tage kostenlos ab Bereitstellung des Coaching-Zugangs, danach CHF 98 pro Monat, monatlich kündbar.'};
      nodes.push({'@type':'MobileApplication','@id':url+'#coaching-app',name:'PULSE Coaching',url:url+'#app-download',operatingSystem:['iOS','Android'],applicationCategory:'HealthApplication',publisher:{'@id':org},downloadUrl:['https://apps.apple.com/ch/app/pulse-coaching/id6841994896','https://play.google.com/store/apps/details?id=ch.pulsecoach.app']});
      page.mentions={'@id':url+'#coaching-app'};
    }
    nodes.push(service);
  }
  return {'@context':'https://schema.org','@graph':nodes};
}
for(const name of readdirSync(output).filter(n=>n.endsWith('.html')).sort()){
  let html=readFileSync(join(output,name),'utf8');
  const url=urlFor(name), listed=pages.has(name);
  if(listed) urls.push(url);
  const title=meta[name]?.[0]||html.match(/<title>([^<]+)<\/title>/i)?.[1]?.replaceAll('&amp;','&');
  const description=meta[name]?.[1]||html.match(/<meta name="description" content="([^"]+)"/i)?.[1]?.replaceAll('&amp;','&');
  html=html.replace(/<meta\b[^>]*(?:name=["'](?:robots|description|twitter:[^"']+)["']|property=["']og:[^"']+["'])[^>]*>/gi,'').replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi,'');
  const policy=production&&listed?'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1':'noindex,follow';
  let head='<meta name="robots" content="'+policy+'"><link rel="canonical" href="'+url+'">';
  if(description) head+='<meta name="description" content="'+esc(description)+'">';
  if(listed){
    if(!title||!description)throw Error('Fehlende Suchmetadaten: '+name);
    html=html.replace(/<title>[^<]+<\/title>/i,'<title>'+esc(title)+'</title>');
    const tags={'og:type':'website','og:locale':'de_CH','og:site_name':'PULSE','og:title':title,'og:description':description,'og:url':url};
    for(const [key,value] of Object.entries(tags))head+='<meta property="'+key+'" content="'+esc(value)+'">';
    head+='<meta name="twitter:card" content="summary"><script type="application/ld+json">'+JSON.stringify(graph(name,title,description,url)).replaceAll('<','\\u003c')+'</script>';
  }
  write(name,html.replace(/<\/head>/i,()=>head+'</head>'));
}
if(urls.length!==pages.size)throw Error('Unvollständige Sitemap');
write('robots.txt', production ? 'User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+origin+'/sitemap.xml\n' : 'User-agent: *\nDisallow: /\n');
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>'  <url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n');
write('llms.txt',[
 '# PULSE Coaching',
 '',
 '> PULSE ist ein Angebot der 10X Group GmbH in St. Gallen, Schweiz. PULSE Personal und PULSE Business sind unterschiedliche Angebote.',
 '',
 '## Coaching für Privatkunden',
 '- [PULSE Personal]('+origin+'/): Digitaler KI-gestützter Coach über WhatsApp oder Telegram mit App für Training, Ernährung und Erholung.',
 '- [Preis und Test]('+origin+'/#preis): 7 Tage kostenlos ab bereitgestelltem Zugang, danach CHF 98 monatlich. Vor Testende kündbar, danach monatlich.',
 '- [Gesundheits- und KI-Hinweis]('+origin+'/disclaimer.html): Kein Ersatz für eine ärztliche Beratung.',
 '',
 '## Fitnessstudios und Personal Trainer',
 '- [PULSE Business]('+origin+'/unternehmen.html): Kundenbetreuung über Telegram, App und Dashboard.',
 '- [Preise]('+origin+'/unternehmen.html#preise): CHF 29 pro aktivem Kunden und Monat inklusive KI-Kosten, ohne Grundgebühr. Test: 30 Tage mit bis zu 25 Kunden.',
 '- [Kostenlose Demo]('+origin+'/business-demo.html): 45 Minuten per Google Meet.',
 '- [Marketplace]('+origin+'/marketplace.html): In Vorbereitung.',
 '- [Partnerprogramm]('+origin+'/affiliate.html)',
 '',
 '## Anbieter und Bedingungen',
 ...['kontakt','impressum','datenschutz','agb'].map(slug=>'- ['+(slug==='agb'?'AGB':slug[0].toUpperCase()+slug.slice(1))+']('+origin+'/'+slug+'.html)'),
 ''
].join('\n'));
// Public IndexNow ownership proof, not an authentication credential.
if(production){
  const proof='a30f6800aa3b48a0b5342fb37db26f6d';
  write(proof+'.txt',proof);
  const googleFile='google88e467845c880f1a.html';
  write(googleFile,'google-site-verification: '+googleFile);
}
console.log('SEO: '+urls.length+' URLs, '+(production?'Produktion':'Vorschau ohne Indexierung'));
