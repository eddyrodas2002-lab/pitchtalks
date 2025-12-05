import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create Categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'electronics' },
      update: {},
      create: {
        name: 'Electronics',
        slug: 'electronics',
        description: 'Electronic components and devices',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'hardware' },
      update: {},
      create: {
        name: 'Hardware',
        slug: 'hardware',
        description: 'Hardware components and equipment',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'software' },
      update: {},
      create: {
        name: 'Software',
        slug: 'software',
        description: 'Software solutions and applications',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'aerospace' },
      update: {},
      create: {
        name: 'Aerospace',
        slug: 'aerospace',
        description: 'Aerospace products and components',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'unmanned-systems' },
      update: {},
      create: {
        name: 'Unmanned Systems',
        slug: 'unmanned-systems',
        description: 'Drones, UAS, and autonomous systems',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'defense' },
      update: {},
      create: {
        name: 'Defense',
        slug: 'defense',
        description: 'Defense and military products',
      },
    }),
    prisma.category.upsert({
      where: { slug: 'communications' },
      update: {},
      create: {
        name: 'Communications',
        slug: 'communications',
        description: 'Communication equipment and systems',
      },
    }),
  ]);

  console.log('✅ Categories created');

  // Create Verification Standards
  const blueUAS = await prisma.verificationStandard.upsert({
    where: { slug: 'blue-uas' },
    update: {},
    create: {
      name: 'Blue UAS',
      slug: 'blue-uas',
      description: 'Department of Defense approved Unmanned Aircraft Systems that meet security and reliability standards',
      authority: 'Department of Defense',
      guidelines: 'Blue UAS products are approved by the DoD for use in government operations. They meet strict security, reliability, and supply chain requirements.',
    },
  });

  const itar = await prisma.verificationStandard.upsert({
    where: { slug: 'itar-compliant' },
    update: {},
    create: {
      name: 'ITAR Compliant',
      slug: 'itar-compliant',
      description: 'International Traffic in Arms Regulations compliance for defense-related products',
      authority: 'Department of State',
      guidelines: 'ITAR regulates the export and import of defense-related articles and services. ITAR-compliant products can be legally exported for defense purposes.',
    },
  });

  const dfars = await prisma.verificationStandard.upsert({
    where: { slug: 'dfars-compliant' },
    update: {},
    create: {
      name: 'DFARS Compliant',
      slug: 'dfars-compliant',
      description: 'Defense Federal Acquisition Regulation Supplement compliance',
      authority: 'Department of Defense',
      guidelines: 'DFARS compliance ensures products meet cybersecurity and supply chain security requirements for defense contracts.',
    },
  });

  console.log('✅ Verification standards created');

  // Create Companies
  const skydio = await prisma.company.upsert({
    where: { slug: 'skydio' },
    update: {},
    create: {
      name: 'Skydio',
      slug: 'skydio',
      description: 'Leading American drone manufacturer specializing in autonomous flight technology',
      website: 'https://www.skydio.com',
      headquartersLocation: 'Redwood City, California, USA',
      verificationStatus: 'verified',
      verifiedAt: new Date(),
    },
  });

  const parrot = await prisma.company.upsert({
    where: { slug: 'parrot' },
    update: {},
    create: {
      name: 'Parrot',
      slug: 'parrot',
      description: 'French-American drone manufacturer with US operations',
      website: 'https://www.parrot.com',
      headquartersLocation: 'Paris, France / San Francisco, USA',
      verificationStatus: 'verified',
      verifiedAt: new Date(),
    },
  });

  const lockheed = await prisma.company.upsert({
    where: { slug: 'lockheed-martin' },
    update: {},
    create: {
      name: 'Lockheed Martin',
      slug: 'lockheed-martin',
      description: 'American aerospace, defense, arms, security, and advanced technologies company',
      website: 'https://www.lockheedmartin.com',
      headquartersLocation: 'Bethesda, Maryland, USA',
      verificationStatus: 'verified',
      verifiedAt: new Date(),
    },
  });

  const boeing = await prisma.company.upsert({
    where: { slug: 'boeing' },
    update: {},
    create: {
      name: 'Boeing',
      slug: 'boeing',
      description: 'American multinational corporation that designs, manufactures, and sells airplanes, rotorcraft, rockets, satellites, and missiles',
      website: 'https://www.boeing.com',
      headquartersLocation: 'Arlington, Virginia, USA',
      verificationStatus: 'verified',
      verifiedAt: new Date(),
    },
  });

  const northrop = await prisma.company.upsert({
    where: { slug: 'northrop-grumman' },
    update: {},
    create: {
      name: 'Northrop Grumman',
      slug: 'northrop-grumman',
      description: 'American multinational aerospace and defense technology company',
      website: 'https://www.northropgrumman.com',
      headquartersLocation: 'Falls Church, Virginia, USA',
      verificationStatus: 'verified',
      verifiedAt: new Date(),
    },
  });

  const teal = await prisma.company.upsert({
    where: { slug: 'teal-drones' },
    update: {},
    create: {
      name: 'Teal Drones',
      slug: 'teal-drones',
      description: 'American drone manufacturer specializing in defense and security applications',
      website: 'https://www.tealdrones.com',
      headquartersLocation: 'Salt Lake City, Utah, USA',
      verificationStatus: 'verified',
      verifiedAt: new Date(),
    },
  });

  console.log('✅ Companies created');

  // Get category IDs
  const unmannedCategory = categories.find(c => c.slug === 'unmanned-systems')!;
  const aerospaceCategory = categories.find(c => c.slug === 'aerospace')!;
  const defenseCategory = categories.find(c => c.slug === 'defense')!;

  // Create Products
  // Blue UAS Products
  await prisma.product.upsert({
    where: { slug: 'skydio-x2d' },
    update: {},
    create: {
      name: 'Skydio X2D',
      slug: 'skydio-x2d',
      description: 'Professional-grade autonomous drone approved for Blue UAS program. Features advanced AI-powered obstacle avoidance and high-resolution imaging capabilities.',
      shortDescription: 'Blue UAS approved autonomous drone with AI obstacle avoidance',
      companyId: skydio.id,
      categoryId: unmannedCategory.id,
      productType: 'Hardware',
      industryTags: ['Defense', 'Government', 'Security'],
      verificationStatus: 'verified',
      verificationStandards: [blueUAS.id.toString()],
      verificationNotes: 'Officially listed on DoD Blue UAS approved list',
      externalProductUrl: 'https://www.skydio.com/skydio-x2d',
      useCases: ['Defense operations', 'Infrastructure inspection', 'Search and rescue', 'Public safety'],
      keyFeatures: ['AI-powered obstacle avoidance', '4K video', '30+ minute flight time', 'Weather resistant'],
      certifications: ['Blue UAS', 'ITAR Compliant'],
      isFeatured: true,
      verifiedAt: new Date(),
    },
  });

  await prisma.product.upsert({
    where: { slug: 'parrot-anafi-usa' },
    update: {},
    create: {
      name: 'Parrot Anafi USA',
      slug: 'parrot-anafi-usa',
      description: 'Blue UAS approved drone designed for American defense and government use. Features secure data transmission and NDAA compliant components.',
      shortDescription: 'Blue UAS approved secure drone for government use',
      companyId: parrot.id,
      categoryId: unmannedCategory.id,
      productType: 'Hardware',
      industryTags: ['Defense', 'Government'],
      verificationStatus: 'verified',
      verificationStandards: [blueUAS.id.toString()],
      verificationNotes: 'Officially listed on DoD Blue UAS approved list',
      externalProductUrl: 'https://www.parrot.com/us/drones/anafi-usa',
      useCases: ['Military operations', 'Government surveillance', 'Infrastructure monitoring'],
      keyFeatures: ['Secure data transmission', 'NDAA compliant', '32x zoom camera', '25 minute flight time'],
      certifications: ['Blue UAS', 'NDAA Compliant'],
      isFeatured: true,
      verifiedAt: new Date(),
    },
  });

  await prisma.product.upsert({
    where: { slug: 'teal-golden-eagle' },
    update: {},
    create: {
      name: 'Teal Golden Eagle',
      slug: 'teal-golden-eagle',
      description: 'Blue UAS approved tactical drone designed for defense applications. Features night vision capabilities and encrypted communications.',
      shortDescription: 'Blue UAS approved tactical defense drone',
      companyId: teal.id,
      categoryId: unmannedCategory.id,
      productType: 'Hardware',
      industryTags: ['Defense', 'Military'],
      verificationStatus: 'verified',
      verificationStandards: [blueUAS.id.toString()],
      verificationNotes: 'Officially listed on DoD Blue UAS approved list',
      externalProductUrl: 'https://www.tealdrones.com/golden-eagle',
      useCases: ['Tactical operations', 'Reconnaissance', 'Border security'],
      keyFeatures: ['Night vision', 'Encrypted communications', 'Rugged design', '30+ minute flight time'],
      certifications: ['Blue UAS', 'ITAR Compliant'],
      isFeatured: true,
      verifiedAt: new Date(),
    },
  });

  // Aerospace Products
  await prisma.product.upsert({
    where: { slug: 'f-35-lightning-ii' },
    update: {},
    create: {
      name: 'F-35 Lightning II',
      slug: 'f-35-lightning-ii',
      description: 'Fifth-generation multirole fighter aircraft manufactured by Lockheed Martin. Designed for air superiority, ground attack, and electronic warfare missions.',
      shortDescription: 'Advanced multirole fighter aircraft',
      companyId: lockheed.id,
      categoryId: aerospaceCategory.id,
      productType: 'Hardware',
      industryTags: ['Defense', 'Aerospace', 'Military'],
      verificationStatus: 'verified',
      verificationStandards: [itar.id.toString(), dfars.id.toString()],
      verificationNotes: 'Manufactured in US with ITAR and DFARS compliance',
      externalProductUrl: 'https://www.lockheedmartin.com/en-us/products/f-35.html',
      useCases: ['Air superiority', 'Ground attack', 'Electronic warfare', 'Reconnaissance'],
      keyFeatures: ['Stealth technology', 'Advanced avionics', 'Multi-role capability', 'Network-centric warfare'],
      certifications: ['ITAR Compliant', 'DFARS Compliant'],
      isFeatured: true,
      verifiedAt: new Date(),
    },
  });

  await prisma.product.upsert({
    where: { slug: 'f-15ex-eagle-ii' },
    update: {},
    create: {
      name: 'F-15EX Eagle II',
      slug: 'f-15ex-eagle-ii',
      description: 'Advanced multirole fighter aircraft manufactured by Boeing. Features modern avionics and enhanced capabilities for air superiority missions.',
      shortDescription: 'Advanced multirole fighter with modern avionics',
      companyId: boeing.id,
      categoryId: aerospaceCategory.id,
      productType: 'Hardware',
      industryTags: ['Defense', 'Aerospace', 'Military'],
      verificationStatus: 'verified',
      verificationStandards: [itar.id.toString(), dfars.id.toString()],
      verificationNotes: 'Manufactured in US facilities with full ITAR and DFARS compliance',
      externalProductUrl: 'https://www.boeing.com/defense/f-15ex/',
      useCases: ['Air superiority', 'Strike missions', 'Defense operations'],
      keyFeatures: ['Advanced radar', 'Weapons systems', 'Long range', 'High payload capacity'],
      certifications: ['ITAR Compliant', 'DFARS Compliant'],
      isFeatured: true,
      verifiedAt: new Date(),
    },
  });

  await prisma.product.upsert({
    where: { slug: 'b-21-raider' },
    update: {},
    create: {
      name: 'B-21 Raider',
      slug: 'b-21-raider',
      description: 'Next-generation stealth bomber developed by Northrop Grumman for the US Air Force. Designed for long-range strike missions.',
      shortDescription: 'Next-generation stealth bomber',
      companyId: northrop.id,
      categoryId: aerospaceCategory.id,
      productType: 'Hardware',
      industryTags: ['Defense', 'Aerospace', 'Military'],
      verificationStatus: 'verified',
      verificationStandards: [itar.id.toString(), dfars.id.toString()],
      verificationNotes: 'Developed and manufactured in US with full compliance',
      externalProductUrl: 'https://www.northropgrumman.com/what-we-do/air/b-21-raider/',
      useCases: ['Long-range strike', 'Strategic bombing', 'Nuclear deterrence'],
      keyFeatures: ['Stealth technology', 'Long range', 'Advanced sensors', 'Network connectivity'],
      certifications: ['ITAR Compliant', 'DFARS Compliant'],
      isFeatured: true,
      verifiedAt: new Date(),
    },
  });

  console.log('✅ Products created');

  // Create Guidelines
  await prisma.guideline.upsert({
    where: { slug: 'why-trust' },
    update: {},
    create: {
      title: 'Why Trust American-Made Products',
      slug: 'why-trust',
      content: 'American-made products offer superior supply chain security, reduced risk of foreign interference, and support for domestic manufacturing. This directory helps you find verified products that meet strict security and reliability standards.',
      category: 'trust',
      isPublished: true,
      orderIndex: 1,
    },
  });

  await prisma.guideline.upsert({
    where: { slug: 'verification-standards' },
    update: {},
    create: {
      title: 'Verification Standards',
      slug: 'verification-standards',
      content: 'Products in this directory are verified against established standards like Blue UAS, ITAR compliance, and DFARS requirements. Each product listing shows its verification status and applicable standards.',
      category: 'verification',
      isPublished: true,
      orderIndex: 2,
    },
  });

  await prisma.guideline.upsert({
    where: { slug: 'how-we-verify' },
    update: {},
    create: {
      title: 'How We Verify Products',
      slug: 'how-we-verify',
      content: 'Our verification process includes: 1) Company verification (location, ownership, manufacturing), 2) Product verification (specifications, certifications), 3) Standard compliance (Blue UAS, ITAR, DFARS, etc.), 4) Ongoing monitoring for changes.',
      category: 'verification',
      isPublished: true,
      orderIndex: 3,
    },
  });

  console.log('✅ Guidelines created');
  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

