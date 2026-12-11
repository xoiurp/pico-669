'use client';

import React from 'react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { brand } from "@/brand";
import { AccountForms } from '@/components/auth/AccountForms';
import { 
  User, 
  Package, 
  MapPin, 
  Settings, 
  LogOut,
  ShoppingBag,
  Heart,
  CreditCard,
  Bell
} from 'lucide-react';

export default function DashboardPage() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-dark mx-auto"></div>
          <p className="mt-4 text-brand-text">Carregando...</p>
        </div>
      </div>
    );
  }

  // Deslogado: convida a entrar ou criar conta aqui mesmo.
  if (!session) return <AccountForms redirectTo="/dashboard" />;

  if (session.user.role !== 'CLIENT') {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4 text-center">
        <p className="text-[13px] text-grey">você está logado como administrador.</p>
        <Link prefetch={false} href="/admin" className="h-11 px-8 grid place-items-center bg-black text-[13px] lowercase text-white hover:opacity-80">
          ir para o painel admin
        </Link>
      </div>
    );
  }

  const handleSignOut = () => {
    signOut({ callbackUrl: '/' });
  };

  return (
    <div className="min-h-screen bg-brand-bg-subtle">
      {/* Header do Dashboard */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Link prefetch={false} href="/" className="flex items-center">
                <img
                  src="/logo.svg"
                  alt={brand.name}
                  className="h-8 w-auto mr-4"
                />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-brand-dark">Minha Conta</h1>
                <p className="text-sm text-brand-text">Bem-vindo, {session.user.name}!</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Link prefetch={false} href="/">
                <Button variant="outline" size="sm">
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Continuar Comprando
                </Button>
              </Link>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Conteúdo Principal */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card de Perfil */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <User className="h-5 w-5 text-brand-dark" />
                <span>Meu Perfil</span>
              </CardTitle>
              <CardDescription>
                Gerencie suas informações pessoais
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <p><strong>Nome:</strong> {session.user.name}</p>
                <p><strong>Email:</strong> {session.user.email}</p>
                <p className="text-brand-text-light">Clique para editar suas informações</p>
              </div>
              <Link prefetch={false} href="/dashboard/profile" className="block mt-4">
                <Button className="w-full bg-brand-dark hover:bg-black" size="sm">
                  Editar Perfil
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Card de Pedidos */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Package className="h-5 w-5 text-brand-dark" />
                <span>Meus Pedidos</span>
              </CardTitle>
              <CardDescription>
                Acompanhe seus pedidos e histórico
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-4">
                <Package className="h-12 w-12 text-brand-border mx-auto mb-2" />
                <p className="text-sm text-brand-text-light mb-4">
                  Você ainda não fez nenhum pedido
                </p>
              </div>
              <Link prefetch={false} href="/dashboard/orders" className="block">
                <Button className="w-full" variant="outline" size="sm">
                  Ver Pedidos
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Card de Endereços */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-brand-dark" />
                <span>Meus Endereços</span>
              </CardTitle>
              <CardDescription>
                Gerencie seus endereços de entrega
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-4">
                <MapPin className="h-12 w-12 text-brand-border mx-auto mb-2" />
                <p className="text-sm text-brand-text-light mb-4">
                  Nenhum endereço cadastrado
                </p>
              </div>
              <Link prefetch={false} href="/dashboard/addresses" className="block">
                <Button className="w-full" variant="outline" size="sm">
                  Gerenciar Endereços
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Card de Lista de Desejos */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Heart className="h-5 w-5 text-brand-dark" />
                <span>Lista de Desejos</span>
              </CardTitle>
              <CardDescription>
                Produtos que você salvou para depois
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-4">
                <Heart className="h-12 w-12 text-brand-border mx-auto mb-2" />
                <p className="text-sm text-brand-text-light mb-4">
                  Sua lista está vazia
                </p>
              </div>
              <Link prefetch={false} href="/dashboard/wishlist" className="block">
                <Button className="w-full" variant="outline" size="sm">
                  Ver Lista
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Card de Métodos de Pagamento */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CreditCard className="h-5 w-5 text-brand-dark" />
                <span>Pagamento</span>
              </CardTitle>
              <CardDescription>
                Gerencie seus métodos de pagamento
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-4">
                <CreditCard className="h-12 w-12 text-brand-border mx-auto mb-2" />
                <p className="text-sm text-brand-text-light mb-4">
                  Nenhum cartão salvo
                </p>
              </div>
              <Link prefetch={false} href="/dashboard/payment" className="block">
                <Button className="w-full" variant="outline" size="sm">
                  Gerenciar Cartões
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Card de Configurações */}
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5 text-brand-dark" />
                <span>Configurações</span>
              </CardTitle>
              <CardDescription>
                Preferências e notificações
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Notificações por email</span>
                  <div className="w-8 h-4 bg-brand-border rounded-full"></div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">SMS de pedidos</span>
                  <div className="w-8 h-4 bg-brand-border rounded-full"></div>
                </div>
              </div>
              <Link prefetch={false} href="/dashboard/settings" className="block mt-4">
                <Button className="w-full" variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  Configurar
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Seção de Ações Rápidas */}
        <div className="mt-12">
          <h2 className="text-xl font-semibold text-brand-dark mb-6">Ações Rápidas</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link prefetch={false} href="/shop">
              <Button className="w-full h-16 bg-brand-dark hover:bg-black">
                <ShoppingBag className="h-6 w-6 mr-2" />
                Comprar Agora
              </Button>
            </Link>
            <Link prefetch={false} href="/dashboard/orders">
              <Button variant="outline" className="w-full h-16">
                <Package className="h-6 w-6 mr-2" />
                Rastrear Pedido
              </Button>
            </Link>
            <Link prefetch={false} href="/dashboard/addresses">
              <Button variant="outline" className="w-full h-16">
                <MapPin className="h-6 w-6 mr-2" />
                Novo Endereço
              </Button>
            </Link>
            <Link prefetch={false} href="/support">
              <Button variant="outline" className="w-full h-16">
                <Bell className="h-6 w-6 mr-2" />
                Suporte
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
} 