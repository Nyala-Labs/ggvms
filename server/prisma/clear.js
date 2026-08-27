/**
 * Reset the database for a real launch.
 *
 * Deletes ALL transactional/demo data:
 *   volunteers, departments/programs links, events, registrations, assignments,
 *   documents, volunteer stories, issues, password-reset tokens
 *
 * Keeps:
 *   the admin user (login still works), departments, programs, roles
 *
 * Also rotates the admin password to a strong random one and prints it.
 *
 * Usage:  npm run db:clear
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@gg.com';

async function main() {
  console.log('🧹 Clearing demo / production data...');

  // Order matters — children first, then parents.
  await prisma.issueMessage.deleteMany();
  await prisma.profileChangeRequest.deleteMany();
  await prisma.volunteerStory.deleteMany();
  await prisma.assignment.deleteMany();
  await prisma.eventRegistration.deleteMany();
  await prisma.volunteerDepartment.deleteMany();
  await prisma.volunteerProgram.deleteMany();
  await prisma.volunteer.deleteMany();
  await prisma.event.deleteMany();
  await prisma.document.deleteMany();
  await prisma.issueReport.deleteMany();
  await prisma.passwordResetToken.deleteMany();

  console.log('✓ Deleted all volunteers, events, attendance, documents, stories, issues & reset tokens');
  console.log('✓ Kept reference lists: departments, programs, roles');

  // Rotate admin password to a strong random one.
  const password = crypto.randomBytes(18).toString('base64url').slice(0, 24);
  const passwordHash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { passwordHash },
    create: {
      email: ADMIN_EMAIL,
      name: 'Super Admin',
      passwordHash,
      role: 'SUPER_ADMIN',
    },
  });

  console.log(`✓ Admin account: ${admin.email}`);
  console.log('');
  console.log('  ⚠️  NEW ADMIN PASSWORD (save this now):');
  console.log(`      ${password}`);
  console.log('');

  const counts = await Promise.all([
    prisma.volunteer.count(),
    prisma.event.count(),
    prisma.assignment.count(),
    prisma.eventRegistration.count(),
  ]);
  const [volunteers, events, assignments, registrations] = counts;
  console.log(`Verify — volunteers: ${volunteers}, events: ${events}, assignments: ${assignments}, registrations: ${registrations}`);
  console.log('✅ Database is clean and ready for launch!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
