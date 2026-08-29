export const exportToCSV = (leads, filename = 'leads_exportados_laravel.csv') => {
  if (!leads || leads.length === 0) return;

  const headers = [
    'Nome do Estabelecimento',
    'Nicho de Venda',
    'Telefone',
    'WhatsApp',
    'E-mail',
    'Responsável/Contato',
    'Endereço',
    'Bairro',
    'Cidade',
    'Estado',
    'Distância (km)',
    'CNPJ',
    'Avaliação',
    'Status Funil',
    'Valor Estimado (R$)'
  ];

  const rows = leads.map(l => [
    `"${(l.name || '').replace(/"/g, '""')}"`,
    `"${(l.niche || '').replace(/"/g, '""')}"`,
    `"${(l.phone || '').replace(/"/g, '""')}"`,
    `"${(l.has_whatsapp || l.hasWhatsApp) ? 'Sim' : 'Não'}"`,
    `"${(l.email || '').replace(/"/g, '""')}"`,
    `"${(l.contact_person || l.contactPerson || '').replace(/"/g, '""')}"`,
    `"${(l.address || '').replace(/"/g, '""')}"`,
    `"${(l.neighborhood || '').replace(/"/g, '""')}"`,
    `"${(l.city || '').replace(/"/g, '""')}"`,
    `"${(l.state || '').replace(/"/g, '""')}"`,
    `"${l.distance_km || l.distanceKm || 0}"`,
    `"${l.cnpj || ''}"`,
    `"${l.rating || 0}"`,
    `"${l.stage || 'Prospecção'}"`,
    `"${l.deal_value || l.dealValue || 0}"`
  ]);

  const csvContent = '\uFEFF' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
