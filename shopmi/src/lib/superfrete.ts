// Cotação de frete na SuperFrete (POST /api/v0/calculator).
// Docs: https://superfrete.readme.io — mesma integração usada na IWO.

const API_URL = process.env.SUPERFRETE_API_URL || 'https://api.superfrete.com';
// A SuperFrete exige User-Agent no formato "Nome da aplicação (email técnico)".
const USER_AGENT = process.env.SUPERFRETE_USER_AGENT || 'PICO (996.pico@gmail.com)';

// 1: PAC, 2: SEDEX, 17: Mini Envios. Loggi/Jadlog são ligados nas configurações do token.
const SERVICES = '1,2,17';

// Uma peça dobrada (mesmos valores que o cálculo do Melhor Envio usava).
const ITEM = { weight: 0.25, width: 12, height: 2, length: 17 };

export class SuperFreteError extends Error {
  constructor(message: string, public readonly status: number, public readonly body: unknown = null) {
    super(message);
    this.name = 'SuperFreteError';
  }
}

export type ShippingQuote = {
  id: number;
  name: string;
  price: string;
  delivery_min: number;
  delivery_max: number;
  company?: { id: number; name: string; picture: string };
};

type CalculatorRaw = Array<{
  id: number;
  name: string;
  price?: number;
  delivery_time?: number;
  delivery_range?: { min: number; max: number };
  company?: { id: number; name: string; picture: string };
  has_error?: boolean;
}>;

export async function quote(toPostalCode: string, quantity = 1): Promise<ShippingQuote[]> {
  const token = process.env.SUPERFRETE_TOKEN;
  if (!token) throw new SuperFreteError('SUPERFRETE_TOKEN não configurado', 503);

  const from = (process.env.SHIPPING_FROM_POSTAL_CODE || process.env.MELHOR_ENVIO_FROM_POSTAL_CODE || '').replace(/\D/g, '');
  if (from.length !== 8) throw new SuperFreteError('CEP de origem não configurado', 503);

  const res = await fetch(`${API_URL}/api/v0/calculator`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'User-Agent': USER_AGENT,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({
      from: { postal_code: from },
      to: { postal_code: toPostalCode.replace(/\D/g, '') },
      services: SERVICES,
      options: { own_hand: false, receipt: false, insurance_value: 0, use_insurance_value: false },
      products: [{ quantity, ...ITEM }],
    }),
    signal: AbortSignal.timeout(15_000),
    cache: 'no-store',
  });

  const text = await res.text();
  let body: unknown = text;
  try {
    body = JSON.parse(text);
  } catch {}
  if (!res.ok) throw new SuperFreteError(`SuperFrete calculator → ${res.status}`, res.status, body);
  if (!Array.isArray(body)) return [];

  return (body as CalculatorRaw)
    .filter((r) => !r.has_error && typeof r.price === 'number' && r.price > 0)
    .map((r) => ({
      id: r.id,
      name: r.name,
      price: String(r.price),
      delivery_min: r.delivery_range?.min ?? r.delivery_time ?? 0,
      delivery_max: r.delivery_range?.max ?? r.delivery_time ?? 0,
      company: r.company,
    }))
    .sort((a, b) => Number(a.price) - Number(b.price));
}
