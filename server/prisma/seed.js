import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const daysFromNow = (days, hour = 9) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

async function main() {
  console.log('🌱 Seeding Generasi Gemilang VMS...');

  // --- Admin user ---
  const adminEmail = 'admin@gg.com';
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'Super Admin',
      passwordHash: await bcrypt.hash('changeme123', 10),
      role: 'SUPER_ADMIN',
    },
  });
  console.log(`✓ Admin: ${admin.email} / changeme123`);

  // --- Departments ---
  const departmentNames = ['CLP', 'Admin', 'Corporate', 'Events', 'Media', 'Fundraising'];
  const departments = {};
  for (const name of departmentNames) {
    departments[name] = await prisma.department.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} department` },
    });
  }
  console.log(`✓ ${departmentNames.length} departments`);

  // --- Programs ---
  const programNames = [
    'Tuition Programme',
    'Reading Circle',
    'Career Mentorship',
    'Community Day',
    'Leadership Camp',
  ];
  const programs = {};
  for (const name of programNames) {
    programs[name] = await prisma.program.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} program` },
    });
  }
  console.log(`✓ ${programNames.length} programs`);

  // --- Roles ---
  const roleNames = [
    'CLP Volunteer',
    'Admin Support',
    'Facilitator',
    'General Helper',
    'Team Lead',
    'Emcee',
  ];
  const roles = {};
  for (const name of roleNames) {
    roles[name] = await prisma.role.upsert({
      where: { name },
      update: {},
      create: { name, description: `${name} role` },
    });
  }
  console.log(`✓ ${roleNames.length} roles`);

  // --- Sample volunteers (idempotent via IC number) ---
  const volunteerSeeds = [
    {
      fullName: 'Aisyah binti Rahman', preferredName: 'Aisyah', icNumber: '010101-10-1001',
      email: 'aisyah.rahman@example.com', phone: '012-3456789', volunteerType: 'STUDENT',
      status: 'ACTIVE', sourceOfAwareness: 'Instagram', shirtReceived: true,
      orientationDate: daysFromNow(-60), departments: ['CLP', 'Events'], programs: ['Tuition Programme'],
    },
    {
      fullName: 'Lim Wei Jie', preferredName: 'Wei Jie', icNumber: '000202-14-2002',
      email: 'weijie.lim@example.com', phone: '013-5556677', volunteerType: 'STUDENT',
      status: 'ACTIVE', sourceOfAwareness: 'Friend', shirtReceived: true,
      orientationDate: daysFromNow(-45), departments: ['Events', 'Media'], programs: ['Leadership Camp'],
    },
    {
      fullName: 'Priya d/o Murugan', preferredName: 'Priya', icNumber: '990303-10-3003',
      email: 'priya.murugan@example.com', phone: '014-8889900', volunteerType: 'INDIVIDUAL',
      status: 'ACTIVE', sourceOfAwareness: 'Facebook', shirtReceived: false,
      orientationDate: daysFromNow(-20), departments: ['Fundraising', 'Admin'], programs: ['Community Day'],
    },
    {
      fullName: 'Tan Mei Ling', preferredName: 'Mei Ling', icNumber: '980404-14-4004',
      email: 'meiling.tan@example.com', phone: '016-1231234', volunteerType: 'STUDENT',
      status: 'PENDING', sourceOfAwareness: 'Website', shirtReceived: false,
      departments: ['Corporate'], programs: ['Career Mentorship'],
    },
    {
      fullName: 'Muhammad Hafiz bin Zulkifli', preferredName: 'Hafiz', icNumber: '970505-10-5005',
      email: 'hafiz.zulkifli@example.com', phone: '017-4567890', volunteerType: 'CORPORATE',
      company: 'Petronas', status: 'ACTIVE', sourceOfAwareness: 'Corporate Partner',
      shirtReceived: true, orientationDate: daysFromNow(-120), departments: ['Corporate'],
      programs: ['Career Mentorship', 'Reading Circle'],
    },
    {
      fullName: 'Siti Nurhaliza binti Ismail', preferredName: 'Siti', icNumber: '960606-10-6006',
      email: 'siti.ismail@example.com', phone: '019-2223344', volunteerType: 'INDIVIDUAL',
      status: 'INACTIVE', sourceOfAwareness: 'Radio', shirtReceived: true,
      orientationDate: daysFromNow(-200), departments: ['Media'], programs: ['Reading Circle'],
    },
    {
      fullName: 'Nurul Aina binti Hassan', preferredName: 'Aina', icNumber: '010707-10-7007',
      email: 'aina.hassan@example.com', phone: '011-7778899', volunteerType: 'STUDENT',
      status: 'ACTIVE', sourceOfAwareness: 'Instagram', shirtReceived: true,
      orientationDate: daysFromNow(-10), departments: ['CLP', 'Admin'], programs: ['Tuition Programme', 'Community Day'],
    },
    {
      fullName: 'Raj Kumar a/l Selvam', preferredName: 'Raj', icNumber: '950808-10-8008',
      email: 'raj.selvam@example.com', phone: '018-3334455', volunteerType: 'CORPORATE',
      company: 'Maybank', status: 'ACTIVE', sourceOfAwareness: 'Corporate Partner',
      shirtReceived: true, orientationDate: daysFromNow(-90), departments: ['Fundraising', 'Corporate'],
      programs: ['Leadership Camp'],
    },
  ];

  const volunteers = [];
  for (const seed of volunteerSeeds) {
    const v = await prisma.volunteer.upsert({
      where: { icNumber: seed.icNumber },
      update: {},
      create: {
        fullName: seed.fullName,
        preferredName: seed.preferredName,
        icNumber: seed.icNumber,
        email: seed.email,
        phone: seed.phone,
        volunteerType: seed.volunteerType,
        company: seed.company || null,
        status: seed.status,
        sourceOfAwareness: seed.sourceOfAwareness,
        shirtReceived: seed.shirtReceived,
        orientationDate: seed.orientationDate,
        departments: { create: seed.departments.map((name) => ({ departmentId: departments[name].id })) },
        programs: { create: seed.programs.map((name) => ({ programId: programs[name].id })) },
      },
    });
    volunteers.push(v);
  }
  console.log(`✓ ${volunteers.length} sample volunteers`);

  // --- Demo events ---
  const demoTitles = ['Back-to-School Drive', 'Community Clean-Up Day', 'Reading Circle Session', 'Career Day @ SMK Seri Gemilang'];
  await prisma.event.deleteMany({ where: { title: { in: demoTitles } } });

  const events = [];
  events.push(
    await prisma.event.create({
      data: {
        title: 'Back-to-School Drive',
        description: 'Collecting and packing school supplies for underprivileged students.',
        startDate: daysFromNow(5, 9),
        endDate: daysFromNow(5, 15),
        location: 'GG Community Hall, Kuala Lumpur',
        maxVolunteers: 20,
        departmentId: departments['Events'].id,
        programId: programs['Community Day'].id,
      },
    }),
    await prisma.event.create({
      data: {
        title: 'Community Clean-Up Day',
        description: 'Morning riverbank clean-up with the local community.',
        startDate: daysFromNow(12, 8),
        endDate: daysFromNow(12, 12),
        location: 'Sungai Klang Riverbank',
        maxVolunteers: 30,
        departmentId: departments['CLP'].id,
        programId: programs['Community Day'].id,
      },
    }),
    await prisma.event.create({
      data: {
        title: 'Reading Circle Session',
        description: 'Weekly reading session with primary school children.',
        startDate: daysFromNow(20, 16),
        endDate: daysFromNow(20, 18),
        location: 'Library, PPR Seri Cempaka',
        maxVolunteers: 10,
        departmentId: departments['Media'].id,
        programId: programs['Reading Circle'].id,
      },
    }),
    await prisma.event.create({
      data: {
        title: 'Career Day @ SMK Seri Gemilang',
        description: 'Career mentorship booths for Form 4 & 5 students.',
        startDate: daysFromNow(30, 8),
        endDate: daysFromNow(30, 14),
        location: 'SMK Seri Gemilang',
        maxVolunteers: 25,
        departmentId: departments['Corporate'].id,
        programId: programs['Career Mentorship'].id,
      },
    }),
  );
  console.log(`✓ ${events.length} demo events`);

  // --- Registrations & assignments for demo data (only for ACTIVE seeded volunteers) ---
  // NOTE: matrix indexes reference the ORIGINAL `volunteers` array order (0..7).
  const isActive = (v) => !!v && v.status === 'ACTIVE';

  // Registrations for upcoming events
  const regMatrix = [
    [0, 0], [0, 1], [0, 2],
    [1, 0], [1, 3],
    [2, 0], [2, 2],
    [3, 1], [3, 3],
    [4, 2], [4, 3],
    [6, 0], [6, 1],
    [7, 3],
  ];
  for (const [vi, ei] of regMatrix) {
    const volunteer = volunteers[vi]; // original array order — NOT the filtered list
    if (!isActive(volunteer)) continue;
    await prisma.eventRegistration.upsert({
      where: { volunteerId_eventId: { volunteerId: volunteer.id, eventId: events[ei].id } },
      update: {},
      create: { volunteerId: volunteer.id, eventId: events[ei].id, status: 'CONFIRMED' },
    });
  }

  // Past events with logged hours (for charts)
  const pastEvents = [
    {
      title: 'Tuition Programme - Term 1 (Demo)',
      startDate: daysFromNow(-40, 15),
      endDate: daysFromNow(-40, 17),
      departmentId: departments['CLP'].id,
      programId: programs['Tuition Programme'].id,
      location: 'GG Learning Centre',
      maxVolunteers: 8,
    },
    {
      title: 'Leadership Camp (Demo)',
      startDate: daysFromNow(-70, 9),
      endDate: daysFromNow(-67, 17),
      departmentId: departments['Events'].id,
      programId: programs['Leadership Camp'].id,
      location: 'Kem Bina Jaya, Port Dickson',
      maxVolunteers: 15,
    },
    {
      title: 'Raya Food Drive (Demo)',
      startDate: daysFromNow(-95, 9),
      endDate: daysFromNow(-95, 13),
      departmentId: departments['Fundraising'].id,
      programId: programs['Community Day'].id,
      location: 'GG Office',
      maxVolunteers: 12,
    },
  ];
  const pastEventRecords = [];
  for (const pe of pastEvents) {
    await prisma.event.deleteMany({ where: { title: pe.title } });
    pastEventRecords.push(await prisma.event.create({ data: pe }));
  }

  // Assignments (hours) across past events
  const hourMatrix = [
    // [volunteerIdx, eventIdx, roleName, hours]  (volunteerIdx = ORIGINAL array index)
    [0, 0, 'Facilitator', 4],
    [1, 0, 'General Helper', 3],
    [2, 0, 'Admin Support', 5],
    [6, 0, 'Facilitator', 4],
    [0, 1, 'Team Lead', 12],
    [1, 1, 'Facilitator', 10],
    [4, 1, 'General Helper', 8],
    [7, 1, 'Team Lead', 14],
    [2, 2, 'General Helper', 4],
    [4, 2, 'Admin Support', 5],
    [6, 2, 'Facilitator', 6],
    [7, 2, 'General Helper', 3],
    [1, 2, 'Emcee', 4],
  ];
  for (const [vi, ei, roleName, hours] of hourMatrix) {
    const volunteer = volunteers[vi]; // original array order — NOT the filtered list
    if (!isActive(volunteer)) continue;
    const event = pastEventRecords[ei];
    const role = roles[roleName];
    await prisma.assignment.upsert({
      where: { volunteerId_eventId_roleId: { volunteerId: volunteer.id, eventId: event.id, roleId: role.id } },
      update: { hoursLogged: hours },
      create: {
        volunteerId: volunteer.id,
        eventId: event.id,
        roleId: role.id,
        hoursLogged: hours,
        notes: 'Demo data',
        loggedAt: event.startDate,
      },
    });
  }

  // --- Demo documents & stories ---
  await prisma.document.createMany({
    data: [
      {
        title: 'Volunteer Handbook 2026',
        description: 'Everything you need to know about volunteering with GG.',
        fileUrl: '#',
        fileType: 'pdf',
        isShared: true,
      },
      {
        title: 'Event Run Sheet Template',
        description: 'Standard run sheet for all GG events.',
        fileUrl: '#',
        fileType: 'docx',
        isShared: true,
      },
    ],
    skipDuplicates: true,
  });

  await prisma.volunteerStory.createMany({
    data: [
      {
        volunteerId: volunteers[0]?.id || null,
        title: 'Why I Volunteer with GG',
        content: 'Every Saturday I help with the Tuition Programme and it reminds me why I started — seeing the kids grow is priceless.',
        isPublished: true,
      },
      {
        volunteerId: volunteers[4]?.id || null,
        title: 'From Corporate Desk to Community',
        content: 'My company sent me to a Career Day and I never left. Mentoring students is the most rewarding part of my month.',
        isPublished: true,
      },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Seed complete!');
  console.log('   Login:  admin@gg.com / changeme123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
