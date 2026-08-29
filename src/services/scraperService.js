export async function scrapeLeads(params) {
  const { nicheName, nicheId, state, city, hasWhatsAppOnly } = params;

  // Dicionário de tags reais do OpenStreetMap para o Overpass API
  // Isso permite buscar a categoria exata (POIs) e retornar TODOS os registros mapeados
  const overpassTags = {
    cigarros: '["shop"="tobacco"]',
    insumos: '["shop"~"wholesale"]',
    bebidas: '["shop"~"beverages|alcohol"]',
    bebidas_alcoolicas: '["shop"~"alcohol|beverages"]',
    sorvetes: '["amenity"="ice_cream"]',
    padarias: '["shop"="bakery"]',
    mercados: '["shop"~"supermarket|convenience|grocery"]',
    restaurantes: '["amenity"~"restaurant|fast_food|cafe"]',
    acougues: '["shop"="butcher"]',
    farmacias: '["amenity"="pharmacy"]',
    construcao: '["shop"~"hardware|doityourself"]',
    postos: '["amenity"="fuel"]'
  };

  const tagFilter = overpassTags[nicheId] || '["shop"]'; // fallback genérico

  try {
    // 1. Obter o Bounding Box (Limites Geográficos) da cidade pelo Nominatim
    const geocodeUrl = new URL('https://nominatim.openstreetmap.org/search');
    geocodeUrl.searchParams.append('q', `${city}, ${state}, Brasil`);
    geocodeUrl.searchParams.append('format', 'json');
    geocodeUrl.searchParams.append('limit', '1');

    const geocodeRes = await fetch(geocodeUrl.toString(), {
      headers: { 'Accept-Language': 'pt-BR' }
    });

    if (!geocodeRes.ok) throw new Error('Falha ao localizar a cidade');
    const geocodeData = await geocodeRes.json();
    
    if (geocodeData.length === 0) {
      throw new Error(`Não foi possível encontrar a cidade: ${city}`);
    }

    // bbox array: [sul, norte, oeste, leste] -> Overpass usa: sul, oeste, norte, leste
    const bboxStr = geocodeData[0].boundingbox;
    const south = bboxStr[0];
    const north = bboxStr[1];
    const west = bboxStr[2];
    const east = bboxStr[3];
    const overpassBbox = `${south},${west},${north},${east}`;

    // 2. Fazer a query poderosa no Overpass API para trazer TODOS os registros
    const overpassQuery = `
      [out:json][timeout:25];
      (
        node${tagFilter}(${overpassBbox});
        way${tagFilter}(${overpassBbox});
      );
      out center tags;
    `;

    const overpassUrl = 'https://overpass-api.de/api/interpreter';
    const overpassRes = await fetch(overpassUrl, {
      method: 'POST',
      body: overpassQuery
    });

    if (!overpassRes.ok) {
      throw new Error('Falha ao processar os dados massivos do mapa');
    }

    const overpassData = await overpassRes.json();
    const leads = [];

    for (const el of overpassData.elements) {
      if (!el.tags) continue;
      
      const name = el.tags.name;
      if (!name) continue; // Ignora estabelecimentos sem nome registrado

      const phone = el.tags.phone || el.tags['contact:phone'] || el.tags['contact:whatsapp'] || null;
      const website = el.tags.website || el.tags['contact:website'] || el.tags['contact:instagram'] || null;

      let address = '';
      if (el.tags['addr:street']) {
        address = el.tags['addr:street'];
        if (el.tags['addr:housenumber']) address += `, ${el.tags['addr:housenumber']}`;
        if (el.tags['addr:suburb']) address += ` - ${el.tags['addr:suburb']}`;
      }

      let hasWhatsapp = false;
      let rawPhone = '';

      if (phone) {
        rawPhone = phone.replace(/[^0-9]/g, '');
        if (rawPhone.length >= 10 && rawPhone.slice(-9, -8) === '9') {
          hasWhatsapp = true;
        }
      } else {
        if (hasWhatsAppOnly) continue;
      }

      const lat = el.lat || el.center?.lat;
      const lon = el.lon || el.center?.lon;

      leads.push({
        id: 'overpass-' + el.id,
        name: name,
        niche: nicheName,
        niche_id: nicheId || '',
        phone: phone || 'Não informado',
        phone_raw: rawPhone,
        has_whatsapp: hasWhatsapp,
        email: website || 'Não informado',
        contact_person: 'Atendimento',
        address: address || 'Endereço não preenchido no mapa',
        neighborhood: el.tags['addr:suburb'] || '',
        city: el.tags['addr:city'] || city || '',
        state: state || '',
        country: 'Brasil',
        distance_km: 0,
        lat: parseFloat(lat),
        lon: parseFloat(lon),
        cnpj: 'N/A',
        rating: 5.0,
        reviews_count: 0,
        deal_value: 0,
        stage: 'Prospecção',
        source: 'OpenStreetMap (Overpass)',
        notes: []
      });
    }

    let filtered = leads;
    if (hasWhatsAppOnly) {
      filtered = filtered.filter(l => l.has_whatsapp);
    }

    return filtered;
  } catch (error) {
    throw new Error('Falha na busca massiva: ' + error.message);
  }
}
