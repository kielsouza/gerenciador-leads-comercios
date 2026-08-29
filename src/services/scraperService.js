export async function scrapeLeads(params) {
  const { nicheName, nicheId, state, city, neighborhood, hasWhatsAppOnly } = params;

  // Dicionário de palavras-chave simples para o Nominatim (que não entende nomes longos)
  const keywordMap = {
    cigarros: 'tabacaria',
    insumos: 'atacadista alimentos',
    bebidas: 'distribuidora de bebidas',
    bebidas_alcoolicas: 'adega',
    sorvetes: 'sorveteria',
    padarias: 'padaria',
    mercados: 'supermercado',
    restaurantes: 'restaurante',
    acougues: 'açougue',
    farmacias: 'farmácia',
    construcao: 'material de construção',
    postos: 'posto de combustível'
  };

  const searchKeyword = keywordMap[nicheId] || nicheName.split(',')[0];

  // Montar uma query bem simples e direta
  const queryParts = [searchKeyword];
  if (neighborhood) queryParts.push(neighborhood);
  if (city) queryParts.push(city);
  if (state) queryParts.push(state);

  const searchQuery = queryParts.join(', ');

  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.searchParams.append('q', searchQuery);
  url.searchParams.append('format', 'json');
  url.searchParams.append('addressdetails', '1');
  url.searchParams.append('extratags', '1');
  url.searchParams.append('limit', '40');

  try {
    const response = await fetch(url.toString(), {
      headers: {
        'Accept-Language': 'pt-BR'
      }
    });

    if (!response.ok) {
      throw new Error(`Erro na API do OpenStreetMap. Código: ${response.status}`);
    }

    const places = await response.json();
    const leads = [];

    for (const place of places) {
      const name = place.name;
      if (!name) continue;

      const phone = place.extratags?.phone || place.extratags?.['contact:phone'] || null;
      const website = place.extratags?.website || place.extratags?.['contact:website'] || null;

      let address = '';
      if (place.address) {
        const parts = [];
        if (place.address.road) parts.push(place.address.road);
        if (place.address.house_number) parts.push(place.address.house_number);
        address = parts.join(', ');
      }
      if (!address) address = place.display_name || '';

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

      leads.push({
        id: 'osm-' + (place.place_id || Math.random().toString(36).substr(2, 9)),
        name: name,
        niche: nicheName,
        niche_id: nicheId || '',
        phone: phone || 'Não informado',
        phone_raw: rawPhone,
        has_whatsapp: hasWhatsapp,
        email: website || 'Não informado',
        contact_person: 'Atendimento',
        address: address,
        neighborhood: place.address?.suburb || neighborhood || '',
        city: place.address?.city || place.address?.town || city || '',
        state: state || '',
        country: 'Brasil',
        distance_km: 0,
        cnpj: 'N/A',
        rating: 5.0,
        reviews_count: 0,
        deal_value: 0,
        stage: 'Prospecção',
        source: 'OpenStreetMap API (Front-end)',
        notes: []
      });
    }

    let filtered = leads;
    if (hasWhatsAppOnly) {
      filtered = filtered.filter(l => l.has_whatsapp);
    }

    return filtered;
  } catch (error) {
    throw new Error('Falha ao conectar com o OpenStreetMap: ' + error.message);
  }
}
