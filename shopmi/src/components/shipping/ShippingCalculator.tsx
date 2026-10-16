"use client";

import React, { useState, useCallback } from 'react';
import Image from 'next/image'; // Importar Image de next/image
import { IMaskInput } from 'react-imask'; // Importar IMaskInput
import axios from 'axios';
import { Button } from "@/components/ui/button";
import { Loader2 } from 'lucide-react'; // Ícone de carregamento
import { useCart, type ShippingOption } from '@/context/CartContext';

export default function ShippingCalculator() {
  const { selectedShipping, setSelectedShipping } = useCart();
  const [cep, setCep] = useState('');
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // const handleCepChange = (event: React.ChangeEvent<HTMLInputElement>) => { // REMOVIDO - NÃO UTILIZADO
  //   setCep(event.target.value);
  //   // Limpa opções e erros ao digitar novo CEP
  //   if (shippingOptions.length > 0) setShippingOptions([]);
  //   // Com react-imask, o valor já vem sem máscara se 'unmask' for true
  //   // if (shippingOptions.length > 0) setShippingOptions([]);
  //   // if (error) setError(null);
  // };

  // Função onAccept para react-imask
  const handleAccept = (value: string) => {
    setCep(value); // Atualiza o estado com o valor não mascarado
    if (shippingOptions.length > 0) setShippingOptions([]);
    if (error) setError(null);
  };

  const calculateShipping = useCallback(async () => {
    // A validação pode ser simplificada, pois react-imask ajuda a garantir o formato
    if (!cep || cep.length !== 8) { // Verifica se tem 8 dígitos (sem máscara)
      setError('Por favor, insira um CEP válido com 8 dígitos.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setShippingOptions([]); // Limpa opções anteriores
    setSelectedShipping(null); // Limpa a seleção anterior

    try {
      const response = await axios.post<ShippingOption[]>('/api/shipping/calculate', {
        cep: cep.replace('-', ''), // Envia CEP sem hífen
      });

      if (response.data && response.data.length > 0) {
        setShippingOptions(response.data);
      } else {
        setError('Nenhuma opção de frete encontrada para este CEP.');
      }
    } catch (err: unknown) { // Alterado para unknown
      let errorMessage = 'Erro ao calcular o frete. Tente novamente.';
      
      if (axios.isAxiosError(err) && err.response?.data) { // Verifica se é um erro do Axios
        const errorData = err.response.data;
        if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (errorData && typeof errorData === 'object' && 'error' in errorData) {
          errorMessage = (errorData as { error: string }).error;
          
          if ('details' in errorData && typeof (errorData as { details: string }).details === 'string') {
            errorMessage += `: ${(errorData as { details: string }).details}`;
          }
        }
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [cep, setSelectedShipping]); // Adicionado setSelectedShipping

  // Função para lidar com a seleção de uma opção de frete
  const handleSelectOption = (option: ShippingOption) => {
    setSelectedShipping(option);
  };

  // Função para formatar o prazo de entrega
  const formatDeliveryTime = (option: ShippingOption): string => {
    if (option.delivery_time !== undefined) {
      return `${option.delivery_time} dia${option.delivery_time !== 1 ? 's' : ''} útil${option.delivery_time !== 1 ? 's' : ''}`;
    }
    if (option.delivery_min !== undefined && option.delivery_max !== undefined) {
      if (option.delivery_min === option.delivery_max) {
        return `${option.delivery_min} dia${option.delivery_min !== 1 ? 's' : ''} útil${option.delivery_min !== 1 ? 's' : ''}`;
      }
      return `De ${option.delivery_min} a ${option.delivery_max} dias úteis`;
    }
    return 'Prazo não informado';
  };

  // Função para formatar preço
  const formatPrice = (price: string): string => {
    const numericPrice = parseFloat(price);
    if (isNaN(numericPrice)) return 'Preço inválido';
    return numericPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  return (
    <div className="text-[12px]">
      <p className="mb-2 lowercase text-black">calcular frete e prazo</p>
      <div className="flex items-stretch">
        <IMaskInput
          mask="00000-000"
          unmask={true} // Retorna o valor sem a máscara no onAccept
          value={cep} // O estado 'cep' agora armazena o valor não mascarado
          onAccept={handleAccept} // Usa onAccept para atualizar o estado
          disabled={isLoading}
          className="h-11 flex-1 border border-nav-border bg-white px-3 text-[16px] md:text-[13px] text-black outline-none transition-colors placeholder:text-grey focus:border-black disabled:cursor-not-allowed disabled:opacity-50"
          placeholder="digite seu cep"
          // Adiciona type="tel" para melhor experiência mobile
          type="tel"
          inputMode="numeric"
        />
        <Button
          onClick={calculateShipping}
          disabled={isLoading || !cep || cep.length !== 8} // Valida se tem 8 dígitos
          className="h-11 shrink-0 rounded-none border border-black bg-black px-6 text-[12px] lowercase text-white transition-colors hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'calcular'}
        </Button>
      </div>

      {error && <p className="mt-2 text-[12px] text-red-600">{error}</p>}

      {shippingOptions.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 lowercase text-grey">opções de entrega</p>
          <ul className="border-t border-nav-border">
            {shippingOptions.map((option) => (
              <li key={option.id} className="flex items-start gap-3 border-b border-nav-border py-3">
                <div className="flex h-5 items-center">
                  <input
                    id={`shipping-option-${option.id}`}
                    name="shipping-option"
                    type="radio"
                    className="h-3.5 w-3.5 border-nav-border accent-black"
                    checked={selectedShipping?.id === option.id}
                    onChange={() => handleSelectOption(option)}
                  />
                </div>
                <label htmlFor={`shipping-option-${option.id}`} className="flex w-full cursor-pointer items-center justify-between gap-3">
                  <span className="flex items-center text-black">
                    {option.company?.picture && (
                      <div className="relative mr-2 h-4 w-auto" style={{ maxWidth: '60px' }}>
                        <Image
                          src={option.company.picture}
                          alt={option.company.name || 'Logo da transportadora'}
                          fill
                          sizes="60px"
                          className="object-contain"
                        />
                      </div>
                    )}
                    <span className="lowercase">{option.name}</span>
                  </span>
                  <div className="shrink-0 text-right">
                    <div className="text-black">{formatPrice(option.price)}</div>
                    <div className="text-[11px] lowercase text-grey">{formatDeliveryTime(option)}</div>
                  </div>
                </label>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
