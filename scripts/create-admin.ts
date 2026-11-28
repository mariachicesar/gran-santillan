// Usage: npm run create-admin -- dueño@correo.com "Nombre"
// Prompts for a password (min 10 chars) and creates or updates the admin user.
import { createInterface } from 'node:readline/promises';
import bcrypt from 'bcryptjs';
import { getDb } from '../src/lib/db/client';
import { adminUsers } from '../src/lib/db/schema';

async function main() {
  const [email, name] = process.argv.slice(2);
  if (!email || !name) {
    console.error('Uso: npm run create-admin -- correo@ejemplo.com "Nombre"');
    process.exit(1);
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const password = await rl.question('Contraseña (mínimo 10 caracteres): ');
  rl.close();
  if (password.length < 10) {
    console.error('La contraseña debe tener al menos 10 caracteres.');
    process.exit(1);
  }
  const db = await getDb();
  const passwordHash = await bcrypt.hash(password, 12);
  await db
    .insert(adminUsers)
    .values({ email: email.trim().toLowerCase(), name, passwordHash })
    .onConflictDoUpdate({ target: adminUsers.email, set: { name, passwordHash } });
  console.log(`Listo: ${email} puede entrar en /admin`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
