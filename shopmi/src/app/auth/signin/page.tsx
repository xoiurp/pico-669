import { AccountForms } from "@/components/auth/AccountForms";

// Login e cadastro na mesma tela (ver AccountForms). callbackUrl só aceita
// caminhos internos, para não virar redirecionamento aberto.
export default function Page({ searchParams }: { searchParams: { callbackUrl?: string } }) {
  const cb = searchParams.callbackUrl;
  const redirectTo = cb && cb.startsWith("/") && !cb.startsWith("//") ? cb : "/dashboard";
  return <AccountForms redirectTo={redirectTo} />;
}
