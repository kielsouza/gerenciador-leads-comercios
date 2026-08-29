export const BRAZIL_STATES = [
  { uf: 'SP', name: 'São Paulo' },
  { uf: 'RJ', name: 'Rio de Janeiro' },
  { uf: 'MG', name: 'Minas Gerais' },
  { uf: 'PR', name: 'Paraná' },
  { uf: 'RS', name: 'Rio Grande do Sul' },
  { uf: 'SC', name: 'Santa Catarina' },
  { uf: 'BA', name: 'Bahia' },
  { uf: 'PE', name: 'Pernambuco' },
  { uf: 'CE', name: 'Ceará' },
  { uf: 'GO', name: 'Goiás' },
  { uf: 'DF', name: 'Distrito Federal' },
  { uf: 'ES', name: 'Espírito Santo' },
];

export const CITIES_BY_UF = {
  SP: ['São Paulo', 'Campinas', 'Guarulhos', 'São Bernardo do Campo', 'Santo André', 'Ribeirão Preto', 'Osasco', 'Sorocaba', 'Santos'],
  RJ: ['Rio de Janeiro', 'Niterói', 'São Gonçalo', 'Duque de Caxias', 'Nova Iguaçu', 'Petrópolis'],
  MG: ['Belo Horizonte', 'Uberlândia', 'Contagem', 'Juiz de Fora', 'Betim'],
  PR: ['Curitiba', 'Londrina', 'Maringá', 'Ponta Grossa', 'Cascavel'],
  RS: ['Porto Alegre', 'Caxias do Sul', 'Canoas', 'Pelotas'],
  SC: ['Florianópolis', 'Joinville', 'Blumenau', 'São José'],
  BA: ['Salvador', 'Feira de Santana', 'Vitória da Conquista'],
  PE: ['Recife', 'Jaboatão dos Guararapes', 'Olinda'],
  CE: ['Fortaleza', 'Caucaia', 'Juazeiro do Norte'],
  GO: ['Goiânia', 'Aparecida de Goiânia', 'Anápolis'],
  DF: ['Brasília', 'Taguatinga', 'Ceilândia'],
  ES: ['Vitória', 'Vila Velha', 'Serra'],
};

export const NEIGHBORHOODS_BY_CITY = {
  'São Paulo': ['Moema', 'Pinheiros', 'Itaim Bibi', 'Vila Mariana', 'Tatuapé', 'Jardins', 'Santana', 'Santo Amaro', 'Lapa', 'Perdizes', 'Mooca'],
  'Rio de Janeiro': ['Copacabana', 'Ipanema', 'Barra da Tijuca', 'Botafogo', 'Tijuca', 'Centro', 'Leblon'],
  'Belo Horizonte': ['Savassi', 'Lourdes', 'Centro', 'Pampulha', 'Buritis'],
  'Curitiba': ['Batel', 'Centro', 'Água Verde', 'Bigorrilho'],
  'Porto Alegre': ['Moinhos de Vento', 'Petrópolis', 'Centro Histórico', 'Menino Deus'],
  'Campinas': ['Cambuí', 'Taquaral', 'Barão Geraldo', 'Castelo'],
};

export const RADIUS_OPTIONS = [
  { value: 1, label: '1 km (Vizinhança Imediata)' },
  { value: 3, label: '3 km (Bairro Operacional)' },
  { value: 5, label: '5 km (Centro Urbano)' },
  { value: 10, label: '10 km (Raio Regional)' },
  { value: 25, label: '25 km (Região Metropolitana)' },
  { value: 50, label: '50 km (Polo de Distribuição)' },
];
