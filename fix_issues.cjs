const fs = require('fs');
const path = require('path');

function replaceFileContent(filePath, rules) {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf-8');
    for (const [search, replace] of rules) {
      if (typeof search === 'string') {
        content = content.split(search).join(replace);
      } else {
        content = content.replace(search, replace);
      }
    }
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`Updated ${filePath}`);
  }
}

// 1. Fix Sidebar scrolling
replaceFileContent(path.resolve('resources/js/components/Sidebar.vue'), [
  ['min-h-screen', 'h-screen sticky top-0 overflow-y-auto']
]);

// 2. Fix ScraperView comments and dark theme classes
replaceFileContent(path.resolve('resources/js/components/ScraperView.vue'), [
  [/\{\/\* /g, '<!-- '],
  [/ \*\/\}/g, ' -->'],
  [/\{\/\*(.*?)\*\/\}/g, '<!--$1-->'],
  ['bg-slate-900', 'bg-white'],
  ['bg-slate-800', 'bg-gray-50'],
  ['bg-slate-950', 'bg-gray-100'],
  ['text-slate-100', 'text-gray-900'],
  ['text-slate-200', 'text-gray-800'],
  ['text-slate-400', 'text-gray-600'],
  ['bg-cyan-950', 'bg-blue-50'],
  ['text-white', 'text-gray-900'],
  ['border-cyan-800/60', 'border-gray-200'],
  ['text-cyan-300', 'text-gray-800'],
  ['border-cyan-800', 'border-blue-200'],
  // Replace axios with scraperService
  [`import axios from 'axios';`, `import axios from 'axios';\nimport { scrapeGoogleMaps } from '../../../src/services/scraperService';`],
  [`const resp = await axios.post('/api/scrape', {
      nicheId: selectedNicheId.value,
      nicheName: currentNicheObj?.name,
      country: 'Brasil',
      state: state.value,
      city: city.value,
      neighborhood: neighborhood.value,
      radiusKm: radiusKm.value,
      hasWhatsAppOnly: hasWhatsAppOnly.value,
      minRating: minRating.value
    });`, `const leads = await scrapeGoogleMaps({
      nicheId: selectedNicheId.value,
      nicheName: currentNicheObj?.name,
      country: 'Brasil',
      state: state.value,
      city: city.value,
      neighborhood: neighborhood.value,
      radiusKm: radiusKm.value,
      hasWhatsAppOnly: hasWhatsAppOnly.value,
      minRating: minRating.value
    });`],
    [`resp.data.count`, `leads.length`],
    [`resp.data.leads`, `leads`],
    [`Falha na comunicação com backend PHP Laravel`, `Erro no Web Scraping simulado`],
    [`API Laravel Scraper (/api/scrape)`, `Motor de Scraping Local`]
]);

// 3. Fix App.vue background load 404
replaceFileContent(path.resolve('resources/js/App.vue'), [
  [`console.warn('Backend API offline or initial load:', err.message);`, `console.log('Backend Laravel offline - rodando carteira em memória.');`]
]);

console.log("Done fixing remaining issues.");
