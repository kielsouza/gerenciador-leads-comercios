export const formatCurrency = (value) => {
  if (value === undefined || value === null || isNaN(value)) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};

export const formatPhone = (phoneStr) => {
  if (!phoneStr) return 'Não informado';
  const cleaned = phoneStr.replace(/\D/g, '');
  if (cleaned.length === 11) {
    return cleaned.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
  } else if (cleaned.length === 10) {
    return cleaned.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
  }
  return phoneStr;
};

export const getWhatsAppUrl = (phoneStr, businessName = '', niche = '') => {
  if (!phoneStr) return '#';
  let cleaned = phoneStr.replace(/\D/g, '');
  if (!cleaned.startsWith('55') && (cleaned.length === 10 || cleaned.length === 11)) {
    cleaned = '55' + cleaned;
  }
  const defaultMessage = encodeURIComponent(
    `Olá! Sou representante comercial e gostaria de apresentar uma oportunidade em ${niche || 'sua categoria de produtos'} para o ${businessName || 'seu estabelecimento'}. Podemos conversar?`
  );
  return `https://wa.me/${cleaned}?text=${defaultMessage}`;
};

export const formatCNPJ = (cnpj) => {
  if (!cnpj) return 'N/A';
  const cleaned = cnpj.replace(/\D/g, '');
  if (cleaned.length !== 14) return cnpj;
  return cleaned.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
};

export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};
