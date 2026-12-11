import { AuthProvider } from "@/context/AuthContext";

// A sessão (NextAuth) só é carregada nas áreas com login; a vitrine não chama /api/auth/session.
export default function Layout({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
