import { NextResponse } from 'next/server';
import { quote, SuperFreteError } from '@/lib/superfrete';

// POST /api/shipping/calculate  { cep: "13024091" } → ShippingQuote[]
// Usado pelo calculador de frete da página de produto.
export async function POST(request: Request) {
  let cep = '';
  try {
    const body = (await request.json()) as { cep?: unknown };
    cep = String(body.cep ?? '').replace(/\D/g, '');
  } catch {}

  if (cep.length !== 8) {
    return NextResponse.json({ error: 'CEP de destino inválido.' }, { status: 400 });
  }

  try {
    return NextResponse.json(await quote(cep));
  } catch (err) {
    if (err instanceof SuperFreteError) {
      console.error('[shipping/calculate] SuperFrete', err.status, err.body);
      // 400 = CEP recusado pelos Correios (não existe ou não atendido).
      if (err.status === 400) {
        return NextResponse.json({ error: 'CEP não encontrado. Confira o número digitado.' }, { status: 400 });
      }
    } else {
      console.error('[shipping/calculate]', err);
    }
    return NextResponse.json({ error: 'Não foi possível calcular o frete agora. Tente novamente.' }, { status: 502 });
  }
}
