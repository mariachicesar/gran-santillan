import { LoginForm } from './LoginForm';

export default function LoginPage() {
  return (
    <main className="mx-auto mt-10 max-w-sm">
      <h1 className="font-display text-4xl">Entrar</h1>
      <p className="mt-2 text-sm text-crema/60">Administración de El Gran Santillán</p>
      <LoginForm />
    </main>
  );
}
