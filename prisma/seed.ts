import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const COLOMBIA_PRICE_EFFECTIVE_FROM = new Date('2026-03-12T00:00:00.000Z');

const CREDIT_PACKAGES = [
  {
    code: 'PKG_15',
    name: 'Paquete 15 Creditos',
    description: 'Paquete inicial para uso ocasional',
    creditsAmount: 15,
    sortOrder: 1,
    countryCode: 'CO',
    currencyCode: 'COP',
    amountMinor: 5000,
  },
  {
    code: 'PKG_35',
    name: 'Paquete 35 Creditos',
    description: 'Mejor valor para usuarios frecuentes',
    creditsAmount: 35,
    sortOrder: 2,
    countryCode: 'CO',
    currencyCode: 'COP',
    amountMinor: 10000,
  },
  {
    code: 'PKG_80',
    name: 'Paquete 80 Creditos',
    description: 'Ideal para usuarios activos',
    creditsAmount: 80,
    sortOrder: 3,
    countryCode: 'CO',
    currencyCode: 'COP',
    amountMinor: 20000,
  },
  {
    code: 'PKG_220',
    name: 'Paquete 220 Creditos',
    description: 'Paquete con valor preferente para mayor uso',
    creditsAmount: 220,
    sortOrder: 4,
    countryCode: 'CO',
    currencyCode: 'COP',
    amountMinor: 50000,
  },
  {
    code: 'PKG_500',
    name: 'Paquete 500 Creditos',
    description: 'Maximo ahorro por compra para usuarios intensivos',
    creditsAmount: 500,
    sortOrder: 5,
    countryCode: 'CO',
    currencyCode: 'COP',
    amountMinor: 100000,
  },
] as const;

const CREDIT_USAGE_RULES = [
  {
    serviceKey: 'CLEANING',
    displayName: 'Cleaning',
    description: 'Solicitar servicio de limpieza',
    creditsRequired: 1,
  },
  {
    serviceKey: 'DELIVERY',
    displayName: 'Delivery',
    description: 'Solicitar servicio de delivery',
    creditsRequired: 1,
  },
  {
    serviceKey: 'TRANSPORT',
    displayName: 'Transport',
    description: 'Solicitar servicio de transporte',
    creditsRequired: 1,
  },
] as const;

const WORKER_BADGE_CATALOG = [
  {
    code: 'STARTER',
    label: 'Inicio',
    description: 'Insignia inicial al crear y verificar la cuenta de worker.',
    category: 'ONBOARDING',
    roleScope: 'ANY',
    icon: 'shield_outlined',
    color: '#10A3A9',
    sortOrder: 1,
    requirements: {
      type: 'system',
      trigger: 'account_verified',
    },
  },
  {
    code: 'PROFILE_VERIFIED',
    label: 'Perfil verificado',
    description: 'Se obtiene al completar toda la informacion y documentos del perfil worker.',
    category: 'VERIFICATION',
    roleScope: 'ANY',
    icon: 'verified_rounded',
    color: '#0F766E',
    sortOrder: 2,
    requirements: {
      type: 'all_required_documents_uploaded',
      requiredDocumentTypes: [
        'ID_FRONT',
        'ID_BACK',
        'LIABILITY_DOCUMENT',
        'ARL_OR_SOCIAL_SECURITY',
      ],
    },
  },
  {
    code: 'TOP_RATING_48',
    label: 'Top 4.8+',
    description: 'Reconoce workers con calificacion promedio igual o mayor a 4.8.',
    category: 'RATING',
    roleScope: 'ANY',
    icon: 'star_rounded',
    color: '#F59E0B',
    sortOrder: 3,
    requirements: {
      type: 'minimum_rating',
      minRating: 4.8,
      minReviews: 10,
    },
  },
  {
    code: 'FAST_RESPONSE',
    label: 'Respuesta rapida',
    description: 'Reconoce workers con tiempo de respuesta consistente y bajo.',
    category: 'RESPONSIVENESS',
    roleScope: 'ANY',
    icon: 'flash_on_rounded',
    color: '#6366F1',
    sortOrder: 4,
    requirements: {
      type: 'maximum_response_minutes',
      maxResponseMinutes: 5,
      minAcceptedRequests: 10,
    },
  },
  {
    code: 'ROLE_TRANSPORTISTA',
    label: 'Transportista',
    description: 'Se obtiene al adoptar el rol de transportista y completar el proceso de verificacion.',
    category: 'ROLE',
    roleScope: 'TRANSPORTISTA',
    icon: 'directions_car_filled_rounded',
    color: '#10A3A9',
    sortOrder: 10,
    requirements: {
      type: 'worker_role',
      workerRole: 'transportista',
    },
  },
  {
    code: 'TRANSPORTISTA_SEGURO_VERIFICADO',
    label: 'Seguro verificado',
    description: 'Se obtiene al adjuntar los documentos de seguro del vehiculo.',
    category: 'VERIFICATION',
    roleScope: 'TRANSPORTISTA',
    icon: 'verified_user_rounded',
    color: '#334155',
    sortOrder: 11,
    requirements: {
      type: 'transport_insurance_uploaded',
    },
  },
  {
    code: 'TRANSPORTISTA_DISTINCION',
    label: 'Distincion transportista',
    description: 'Distincion al cumplir documentacion y validaciones del rol transportista.',
    category: 'REPUTATION',
    roleScope: 'TRANSPORTISTA',
    icon: 'workspace_premium_rounded',
    color: '#F59E0B',
    sortOrder: 12,
    requirements: {
      type: 'role_milestone',
      workerRole: 'transportista',
      requiresVerification: true,
    },
  },
  {
    code: 'ROLE_PROFESIONAL',
    label: 'Profesional',
    description: 'Se obtiene al completar toda la informacion del perfil profesional.',
    category: 'ROLE',
    roleScope: 'PROFESIONAL',
    icon: 'groups_rounded',
    color: '#10A3A9',
    sortOrder: 20,
    requirements: {
      type: 'worker_role',
      workerRole: 'profesional',
    },
  },
  {
    code: 'PROFESIONAL_CERTIFICADO',
    label: 'Profesional certificado',
    description: 'Se obtiene al adjuntar certificaciones adicionales relacionadas con el rol.',
    category: 'VERIFICATION',
    roleScope: 'PROFESIONAL',
    icon: 'verified_user_rounded',
    color: '#334155',
    sortOrder: 21,
    requirements: {
      type: 'additional_certifications_uploaded',
      workerRole: 'profesional',
    },
  },
  {
    code: 'PROFESIONAL_EXPERTO_5Y',
    label: 'Experto 5+ anos',
    description: 'Distincion para profesionales con mas de 5 anos de experiencia.',
    category: 'EXPERIENCE',
    roleScope: 'PROFESIONAL',
    icon: 'emoji_events_rounded',
    color: '#F59E0B',
    sortOrder: 22,
    requirements: {
      type: 'minimum_experience_years',
      minExperienceYears: 5,
      workerRole: 'profesional',
    },
  },
  {
    code: 'ROLE_TECNICO',
    label: 'Tecnico',
    description: 'Se obtiene al completar la verificacion base del perfil tecnico.',
    category: 'ROLE',
    roleScope: 'TECNICO',
    icon: 'handyman_rounded',
    color: '#10A3A9',
    sortOrder: 30,
    requirements: {
      type: 'worker_role',
      workerRole: 'tecnico',
    },
  },
  {
    code: 'TECNICO_CERTIFICADO',
    label: 'Tecnico certificado',
    description: 'Se obtiene al adjuntar certificaciones tecnicas adicionales.',
    category: 'VERIFICATION',
    roleScope: 'TECNICO',
    icon: 'verified_user_rounded',
    color: '#334155',
    sortOrder: 31,
    requirements: {
      type: 'additional_certifications_uploaded',
      workerRole: 'tecnico',
    },
  },
  {
    code: 'TECNICO_EXPERTO_5Y',
    label: 'Tecnico 5+ anos',
    description: 'Distincion para tecnicos con mas de 5 anos de experiencia.',
    category: 'EXPERIENCE',
    roleScope: 'TECNICO',
    icon: 'workspace_premium_rounded',
    color: '#94A3B8',
    sortOrder: 32,
    requirements: {
      type: 'minimum_experience_years',
      minExperienceYears: 5,
      workerRole: 'tecnico',
    },
  },
  {
    code: 'ROLE_EMPIRICO',
    label: 'Empirico',
    description: 'Se obtiene al completar la validacion del perfil empirico.',
    category: 'ROLE',
    roleScope: 'EMPIRICO',
    icon: 'engineering_rounded',
    color: '#10A3A9',
    sortOrder: 40,
    requirements: {
      type: 'worker_role',
      workerRole: 'empirico',
    },
  },
  {
    code: 'EMPIRICO_TRAYECTORIA_5Y',
    label: 'Trayectoria 5+ anos',
    description: 'Distincion para trabajadores empiricos con mas de 5 anos de experiencia.',
    category: 'EXPERIENCE',
    roleScope: 'EMPIRICO',
    icon: 'workspace_premium_rounded',
    color: '#F59E0B',
    sortOrder: 41,
    requirements: {
      type: 'minimum_experience_years',
      minExperienceYears: 5,
      workerRole: 'empirico',
    },
  },
] as const;

function buildPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL is not defined');
  }

  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

async function seedCreditPackages(prisma: PrismaClient): Promise<void> {
  for (const item of CREDIT_PACKAGES) {
    const creditPackage = await prisma.creditPackage.upsert({
      where: { code: item.code },
      update: {
        name: item.name,
        description: item.description,
        creditsAmount: item.creditsAmount,
        isActive: true,
        sortOrder: item.sortOrder,
      },
      create: {
        code: item.code,
        name: item.name,
        description: item.description,
        creditsAmount: item.creditsAmount,
        isActive: true,
        sortOrder: item.sortOrder,
      },
      select: { id: true, code: true },
    });

    await prisma.creditPackagePrice.upsert({
      where: {
        packageId_countryCode_currencyCode_effectiveFrom: {
          packageId: creditPackage.id,
          countryCode: item.countryCode,
          currencyCode: item.currencyCode,
          effectiveFrom: COLOMBIA_PRICE_EFFECTIVE_FROM,
        },
      },
      update: {
        amountMinor: item.amountMinor,
        isActive: true,
        effectiveTo: null,
      },
      create: {
        packageId: creditPackage.id,
        countryCode: item.countryCode,
        currencyCode: item.currencyCode,
        amountMinor: item.amountMinor,
        isActive: true,
        effectiveFrom: COLOMBIA_PRICE_EFFECTIVE_FROM,
        effectiveTo: null,
      },
    });
  }
}

async function seedCreditUsageRules(prisma: PrismaClient): Promise<void> {
  for (const item of CREDIT_USAGE_RULES) {
    await prisma.creditUsageRule.upsert({
      where: { serviceKey: item.serviceKey },
      update: {
        displayName: item.displayName,
        description: item.description,
        creditsRequired: item.creditsRequired,
        isActive: true,
      },
      create: {
        serviceKey: item.serviceKey,
        displayName: item.displayName,
        description: item.description,
        creditsRequired: item.creditsRequired,
        isActive: true,
      },
    });
  }
}

async function seedWorkerBadgeCatalog(prisma: PrismaClient): Promise<void> {
  for (const item of WORKER_BADGE_CATALOG) {
    await prisma.badgeCatalog.upsert({
      where: { code: item.code },
      update: {
        label: item.label,
        description: item.description,
        category: item.category,
        roleScope: item.roleScope,
        icon: item.icon,
        color: item.color,
        isActive: true,
        sortOrder: item.sortOrder,
        requirements: item.requirements,
      },
      create: {
        code: item.code,
        label: item.label,
        description: item.description,
        category: item.category,
        roleScope: item.roleScope,
        icon: item.icon,
        color: item.color,
        isActive: true,
        sortOrder: item.sortOrder,
        requirements: item.requirements,
      },
    });
  }
}

async function main(): Promise<void> {
  const prisma = buildPrismaClient();

  try {
    await prisma.$connect();
    await seedCreditPackages(prisma);
    await seedCreditUsageRules(prisma);
    await seedWorkerBadgeCatalog(prisma);
    console.log('Credits and worker badges catalog seeded successfully');
  } finally {
    await prisma.$disconnect();
  }
}

void main().catch((error) => {
  console.error('Catalog seed failed');
  console.error(error);
  process.exitCode = 1;
});
