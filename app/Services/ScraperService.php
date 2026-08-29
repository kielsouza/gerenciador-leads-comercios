<?php

namespace App\Services;

class ScraperService
{
    private $namePatterns = [
        'cigarros' => [
            'prefixes' => ['Tabacaria', 'Empório', 'Conveniência', 'Headshop', 'Charutaria', 'Banca & Tabacaria', 'Espaço Hookah', 'Ponto da Fumaça'],
            'suffixes' => ['Imperial', 'do Bairro', 'Express', 'Central', 'Vip', 'Ouro Verde', 'Premium', 'Prime', 'Redenção'],
            'avgValue' => 4500
        ],
        'insumos_alimenticios' => [
            'prefixes' => ['Distribuidora de Insumos', 'Alimentos & Ingredientes', 'Master Insumos', 'Nova Era Alimentos', 'Nutri Insumos', 'Atacado de Matéria-Prima'],
            'suffixes' => ['Brasil', 'Alimentares', 'do Sul', 'Paulista', 'Global', 'União', 'Real', 'Integração'],
            'avgValue' => 12000
        ],
        'bebidas' => [
            'prefixes' => ['Distribuidora de Bebidas', 'Depósito de Bebidas', 'Ponto das Bebidas', 'Central das Bebidas', 'Disk Bebidas', 'Gole Gelado'],
            'suffixes' => ['São José', 'Nossa Senhora', '24h', 'Express', 'Pop', 'Show', 'do Vale', 'Paz'],
            'avgValue' => 8500
        ],
        'bebidas_alcoolicas' => [
            'prefixes' => ['Adega', 'Empório dos Vinhos', 'Boutique do Destilado', 'Cervejaria & Adega', 'Depósito Alcoólico', 'Pub & Adega', 'Mestre Cervejeiro'],
            'suffixes' => ['Gourmet', 'Reserva', 'Vintage', 'do Barão', 'Dom Pedro', 'Baroneza', 'Santa Clara', 'Exclusiva'],
            'avgValue' => 15000
        ],
        'sorvetes' => [
            'prefixes' => ['Sorveteria', 'Açaí & Companhia', 'Gelateria', 'Point do Açaí', 'Estação do Gelato', 'Picolé & Cia', 'Frutos do Brasil'],
            'suffixes' => ['Tropicana', 'Mix', 'Tropical', 'Sabor Real', 'Delícia', 'Neve', 'Gelada', 'Sabor Supremo'],
            'avgValue' => 6200
        ],
        'padarias' => [
            'prefixes' => ['Padaria & Confeitaria', 'Panificadora', 'Empório do Pão', 'Casa de Pães', 'Pão Doce', 'Sabor do Pão'],
            'suffixes' => ['São Paulo', 'Santo Antônio', 'Central', 'Vila Nova', 'Sol Nascente', 'Estrela', 'Delícia da Serra'],
            'avgValue' => 9000
        ],
        'mercados' => [
            'prefixes' => ['Mercado', 'Mercearia', 'Mini Mercado', 'Supermercado', 'Armazém', 'Empório da Economia'],
            'suffixes' => ['Popular', 'Familiar', 'Bom Preço', 'da Praça', 'União', 'Aliança', 'Nossa Terra'],
            'avgValue' => 18000
        ],
        'restaurantes' => [
            'prefixes' => ['Restaurante', 'Lanchonete', 'Grelhados & Cia', 'Pizzaria & Bar', 'Hamburgueria', 'Cantina'],
            'suffixes' => ['Sabor & Arte', 'do Chefe', 'Espaço Gourmet', 'Divino Sabor', 'Bela Vista', 'Ponto Certo'],
            'avgValue' => 7500
        ],
        'acougues' => [
            'prefixes' => ['Açougue', 'Casa de Carnes', 'Boutique da Carne', 'Corte Nobre', 'Frigorífico Varejo'],
            'suffixes' => ['Prime', 'Boibom', 'do Gaúcho', 'Nelore', 'Angus', 'do Bairro', 'Tradição'],
            'avgValue' => 14000
        ],
        'farmacias' => [
            'prefixes' => ['Drogaria', 'Farmácia', 'Perfumaria & Drogaria', 'Pharma', 'Farmácia de Manipulação'],
            'suffixes' => ['Saúde', 'Popular', 'São Francisco', 'Vida', 'Bem Estar', 'Economia', 'Mais Saúde'],
            'avgValue' => 11000
        ],
        'construcao' => [
            'prefixes' => ['Material de Construção', 'Ferragens & Ferramentas', 'Depósito de Construção', 'Casa & Tintas'],
            'suffixes' => ['Obra Certa', 'Construsilva', 'Pioneiro', 'Mega Obra', 'Construtop', 'Forte'],
            'avgValue' => 22000
        ],
        'postos' => [
            'prefixes' => ['Posto de Combustível', 'Auto Posto', 'Posto & Conveniência', 'Posto Serviço'],
            'suffixes' => ['Rede Rota', 'Express', 'Cruzeiro', 'Sete Estrelas', 'Presidente', 'Caminho Seguro'],
            'avgValue' => 16000
        ]
    ];

    public function scrape($params)
    {
        $nicheName = $params['nicheName'] ?? 'Comércio';
        $state = $params['state'] ?? '';
        $city = $params['city'] ?? '';
        $neighborhood = $params['neighborhood'] ?? '';
        
        $hasWhatsAppOnly = filter_var($params['hasWhatsAppOnly'] ?? false, FILTER_VALIDATE_BOOLEAN);
        $minRating = (float)($params['minRating'] ?? 0); // OSM doesn't have ratings naturally, we'll bypass or mock this

        // 1. Montar a query de busca (ex: "Farmácia, Moema, São Paulo")
        $queryParts = [$nicheName];
        if (!empty($neighborhood)) {
            $queryParts[] = $neighborhood;
        }
        $queryParts[] = $city;
        $queryParts[] = $state;
        $queryParts[] = 'Brasil';

        $searchQuery = implode(', ', $queryParts);

        // 2. Chamar a API pública do Nominatim (OpenStreetMap)
        $url = "https://nominatim.openstreetmap.org/search?" . http_build_query([
            'q' => $searchQuery,
            'format' => 'json',
            'addressdetails' => 1,
            'extratags' => 1,
            'limit' => 40
        ]);

        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, 1);
        // O Nominatim exige um User-Agent válido de acordo com a política de uso gratuito
        curl_setopt($ch, CURLOPT_USERAGENT, 'GerenciadorDeLeadsApp/1.0 (contato@seusite.com)');
        
        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);

        if ($httpCode !== 200) {
            throw new \Exception("Erro na API do OpenStreetMap. Código HTTP: {$httpCode}");
        }

        $places = json_decode($response, true) ?? [];
        $leads = [];

        foreach ($places as $place) {
            $name = $place['name'] ?? null;
            if (empty($name)) {
                // Se não tem nome (apenas uma rua, por ex), ignorar
                continue;
            }

            // Os dados de contato ficam nas extratags no OSM
            $phone = $place['extratags']['phone'] ?? $place['extratags']['contact:phone'] ?? null;
            $website = $place['extratags']['website'] ?? $place['extratags']['contact:website'] ?? null;

            // Tratamento de endereço
            $addressParts = [];
            if (isset($place['address']['road'])) $addressParts[] = $place['address']['road'];
            if (isset($place['address']['house_number'])) $addressParts[] = $place['address']['house_number'];
            $address = implode(', ', $addressParts);
            if (empty($address)) $address = $place['display_name'] ?? '';

            // Detectar WhatsApp (heuristic)
            $hasWhatsapp = false;
            $rawPhone = '';
            if ($phone) {
                $rawPhone = preg_replace('/[^0-9]/', '', $phone);
                // Celulares BR geralmente têm 10-11 digitos e o 3º digito é 9
                if (strlen($rawPhone) >= 10 && substr($rawPhone, -9, 1) === '9') {
                    $hasWhatsapp = true;
                }
            } else {
                // Se o usuário exigiu apenas WhatsApp e não tem telefone, pulamos
                if ($hasWhatsAppOnly) continue;
            }

            $leads[] = [
                'id' => 'osm-' . ($place['place_id'] ?? uniqid()),
                'name' => $name,
                'niche' => $nicheName,
                'niche_id' => $params['nicheId'] ?? '',
                'phone' => $phone ?: 'Não informado',
                'phone_raw' => $rawPhone,
                'has_whatsapp' => $hasWhatsapp,
                'email' => $website ?: 'Não informado',
                'contact_person' => 'Atendimento',
                'address' => $address,
                'neighborhood' => $place['address']['suburb'] ?? $neighborhood,
                'city' => $place['address']['city'] ?? $place['address']['town'] ?? $city,
                'state' => $state,
                'country' => 'Brasil',
                'distance_km' => 0,
                'cnpj' => 'N/A',
                'rating' => 5.0, // OpenStreetMap não possui rating
                'reviews_count' => 0,
                'deal_value' => 0,
                'stage' => 'Prospecção',
                'source' => 'OpenStreetMap (Nominatim)',
                'notes' => []
            ];
        }

        if ($hasWhatsAppOnly) {
            $leads = array_filter($leads, fn($l) => $l['has_whatsapp']);
        }

        return array_values($leads);
    }
}
