import { PrismaClient, Role, Grade, Condition, ISPM15, LoadMethod, PhotoAngle, ComplianceSeverity, ComplianceType } from '@prisma/client'
import * as fs from 'fs'
import * as path from 'path'
import * as crypto from 'crypto'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Clean existing data
  await prisma.audit.deleteMany()
  await prisma.freightRequest.deleteMany()
  await prisma.inquiryMessage.deleteMany()
  await prisma.inquiry.deleteMany()
  await prisma.complianceFlag.deleteMany()
  await prisma.listingPhoto.deleteMany()
  await prisma.listing.deleteMany()
  await prisma.account.deleteMany()
  await prisma.company.deleteMany()
  await prisma.inviteCode.deleteMany()
  await prisma.postcode.deleteMany()

  console.log('Cleaned existing data')

  // Seed postcodes from CSV
  const csvPath = path.join(__dirname, 'postcode-seed.csv')
  const csvData = fs.readFileSync(csvPath, 'utf-8')
  const lines = csvData.split('\n').slice(1) // Skip header

  for (const line of lines) {
    if (!line.trim()) continue
    const [country, code, lat, lon] = line.split(',')
    await prisma.postcode.create({
      data: {
        country: country.trim(),
        code: code.trim(),
        lat: parseFloat(lat),
        lon: parseFloat(lon),
      },
    })
  }
  console.log(`Seeded ${lines.length} postcodes`)

  // Create invite codes
  const inviteCodes = [
    { code: 'ADMIN2024', role: Role.admin, maxUses: 5 },
    { code: 'SELLER2024', role: Role.seller, maxUses: 20 },
    { code: 'BUYER2024', role: Role.buyer, maxUses: 20 },
  ]

  for (const invite of inviteCodes) {
    await prisma.inviteCode.create({ data: invite })
  }
  console.log('Created invite codes')

  // Create companies
  const companies = [
    {
      id: 'comp-1',
      legalName: 'Deutsche Paletten GmbH',
      vat: 'DE123456789',
      address: 'Industriestraße 45, 10115 Berlin, Germany',
      epalLicenseNo: 'DE-EPAL-001234',
      licenseDocUrl: 'https://example.com/license-de-001234.pdf',
      verified: true,
      country: 'DE',
    },
    {
      id: 'comp-2',
      legalName: 'EuroPallets Polska Sp. z o.o.',
      vat: 'PL9876543210',
      address: 'ul. Przemysłowa 12, 00-001 Warszawa, Poland',
      epalLicenseNo: 'PL-EPAL-005678',
      licenseDocUrl: 'https://example.com/license-pl-005678.pdf',
      verified: true,
      country: 'PL',
    },
    {
      id: 'comp-3',
      legalName: 'NL Pallet Solutions BV',
      vat: 'NL123456789B01',
      address: 'Havenweg 89, 1011 AB Amsterdam, Netherlands',
      epalLicenseNo: null,
      verified: false,
      country: 'NL',
    },
    {
      id: 'comp-4',
      legalName: 'Holz & Paletten Berlin GmbH',
      vat: 'DE987654321',
      address: 'Hauptstraße 100, 10707 Berlin, Germany',
      epalLicenseNo: 'DE-EPAL-002345',
      verified: true,
      country: 'DE',
    },
    {
      id: 'comp-5',
      legalName: 'Kraków Wood Trading',
      vat: 'PL1122334455',
      address: 'ul. Kolejowa 5, 30-001 Kraków, Poland',
      epalLicenseNo: null,
      verified: false,
      country: 'PL',
    },
    {
      id: 'comp-buyer-1',
      legalName: 'Amsterdam Logistics BV',
      vat: 'NL999888777B01',
      address: 'Kade 23, 1012 AB Amsterdam, Netherlands',
      country: 'NL',
      verified: true,
    },
    {
      id: 'comp-buyer-2',
      legalName: 'Hamburg Import Export GmbH',
      vat: 'DE555666777',
      address: 'Hafenstraße 78, 20095 Hamburg, Germany',
      country: 'DE',
      verified: true,
    },
    {
      id: 'comp-buyer-3',
      legalName: 'Warsaw Distribution Sp. z o.o.',
      vat: 'PL4455667788',
      address: 'ul. Magazynowa 34, 00-695 Warszawa, Poland',
      country: 'PL',
      verified: false,
    },
  ]

  for (const company of companies) {
    await prisma.company.create({ data: company })
  }
  console.log('Created companies')

  // Create accounts
  const accounts = [
    {
      id: 'acc-admin-1',
      name: 'Admin User',
      email: 'admin@epal-marketplace.local',
      role: Role.admin,
      phone: '+49 30 12345678',
      country: 'DE',
    },
    {
      id: 'acc-seller-1',
      name: 'Hans Mueller',
      email: 'hans@deutsche-paletten.de',
      role: Role.seller,
      phone: '+49 30 11111111',
      companyId: 'comp-1',
      country: 'DE',
    },
    {
      id: 'acc-seller-2',
      name: 'Piotr Kowalski',
      email: 'piotr@europallets.pl',
      role: Role.seller,
      phone: '+48 22 2222222',
      companyId: 'comp-2',
      country: 'PL',
    },
    {
      id: 'acc-seller-3',
      name: 'Jan de Vries',
      email: 'jan@nlpallet.nl',
      role: Role.seller,
      phone: '+31 20 3333333',
      companyId: 'comp-3',
      country: 'NL',
    },
    {
      id: 'acc-seller-4',
      name: 'Klaus Schmidt',
      email: 'klaus@holzpaletten.de',
      role: Role.seller,
      phone: '+49 30 44444444',
      companyId: 'comp-4',
      country: 'DE',
    },
    {
      id: 'acc-seller-5',
      name: 'Anna Nowak',
      email: 'anna@krakow-wood.pl',
      role: Role.seller,
      phone: '+48 12 5555555',
      companyId: 'comp-5',
      country: 'PL',
    },
    {
      id: 'acc-buyer-1',
      name: 'Peter van der Berg',
      email: 'peter@amsterdam-logistics.nl',
      role: Role.buyer,
      phone: '+31 20 6666666',
      companyId: 'comp-buyer-1',
      country: 'NL',
    },
    {
      id: 'acc-buyer-2',
      name: 'Friedrich Weber',
      email: 'friedrich@hamburg-import.de',
      role: Role.buyer,
      phone: '+49 40 7777777',
      companyId: 'comp-buyer-2',
      country: 'DE',
    },
    {
      id: 'acc-buyer-3',
      name: 'Katarzyna Wiśniewska',
      email: 'katarzyna@warsaw-dist.pl',
      role: Role.buyer,
      phone: '+48 22 8888888',
      companyId: 'comp-buyer-3',
      country: 'PL',
    },
  ]

  for (const account of accounts) {
    await prisma.account.create({ data: account })
  }
  console.log('Created accounts')

  // Create listings
  const listings = [
    {
      id: 'list-1',
      companyId: 'comp-1',
      grade: Grade.A,
      condition: Condition.new,
      ispm15: ISPM15.ht,
      qtyAvailable: 1000,
      minOrder: 100,
      pricePerUnit: 12.50,
      incVat: false,
      loadMethod: LoadMethod.bundled,
      stackHeightCm: 180,
      leadTimeDays: 3,
      pickupPostcode: '10115',
      pickupLat: 52.5200,
      pickupLon: 13.4050,
      deliveryRadiusKm: 100,
      deliveryOffered: true,
      title: 'Grade A New EUR1 Pallets - ISPM-15 HT',
      description: 'Brand new Grade A EUR1 pallets with heat treatment. Perfect for export.',
      status: 'active',
    },
    {
      id: 'list-2',
      companyId: 'comp-1',
      grade: Grade.B,
      condition: Condition.repaired,
      ispm15: ISPM15.none,
      qtyAvailable: 500,
      minOrder: 50,
      pricePerUnit: 7.80,
      incVat: false,
      loadMethod: LoadMethod.bundled,
      stackHeightCm: 200,
      leadTimeDays: 2,
      pickupPostcode: '10707',
      pickupLat: 52.4952,
      pickupLon: 13.3017,
      deliveryRadiusKm: 50,
      deliveryOffered: false,
      title: 'Grade B Repaired EUR1 Pallets',
      description: 'Quality repaired pallets for domestic use.',
      status: 'active',
    },
    {
      id: 'list-3',
      companyId: 'comp-2',
      grade: Grade.A,
      condition: Condition.new,
      ispm15: ISPM15.mb,
      qtyAvailable: 2000,
      minOrder: 200,
      pricePerUnit: 13.00,
      incVat: true,
      loadMethod: LoadMethod.bundled,
      stackHeightCm: 180,
      leadTimeDays: 5,
      pickupPostcode: '00-001',
      pickupLat: 52.2297,
      pickupLon: 21.0122,
      deliveryRadiusKm: 150,
      deliveryOffered: true,
      title: 'Premium Grade A EUR1 - MB Treatment',
      description: 'Premium quality new pallets with methyl bromide treatment.',
      status: 'active',
    },
    {
      id: 'list-4',
      companyId: 'comp-2',
      grade: Grade.C,
      condition: Condition.used,
      ispm15: ISPM15.none,
      qtyAvailable: 800,
      minOrder: 100,
      pricePerUnit: 5.50,
      incVat: true,
      loadMethod: LoadMethod.loose,
      leadTimeDays: 1,
      pickupPostcode: '30-001',
      pickupLat: 50.0647,
      pickupLon: 19.9450,
      deliveryRadiusKm: 30,
      deliveryOffered: false,
      title: 'Grade C Used EUR1 Pallets - Budget',
      description: 'Economic option for light-duty applications.',
      status: 'active',
    },
    {
      id: 'list-5',
      companyId: 'comp-3',
      grade: Grade.A,
      condition: Condition.new,
      ispm15: ISPM15.ht,
      qtyAvailable: 600,
      minOrder: 50,
      pricePerUnit: 11.90,
      incVat: true,
      loadMethod: LoadMethod.bundled,
      stackHeightCm: 160,
      leadTimeDays: 4,
      pickupPostcode: '1011',
      pickupLat: 52.3740,
      pickupLon: 4.8897,
      deliveryRadiusKm: 80,
      deliveryOffered: true,
      title: 'New Grade A EUR1 Amsterdam',
      description: 'Fresh production, ready for immediate dispatch.',
      status: 'pending', // Pending verification due to missing license
    },
    {
      id: 'list-6',
      companyId: 'comp-4',
      grade: Grade.B,
      condition: Condition.used,
      ispm15: ISPM15.none,
      qtyAvailable: 350,
      minOrder: 50,
      pricePerUnit: 6.20,
      incVat: false,
      loadMethod: LoadMethod.loose,
      leadTimeDays: 1,
      pickupPostcode: '20095',
      pickupLat: 53.5511,
      pickupLon: 10.0066,
      deliveryRadiusKm: 40,
      deliveryOffered: false,
      title: 'Grade B Used EUR1 Hamburg',
      description: 'Good condition used pallets.',
      status: 'active',
    },
    {
      id: 'list-7',
      companyId: 'comp-4',
      grade: Grade.A,
      condition: Condition.repaired,
      ispm15: ISPM15.ht,
      qtyAvailable: 450,
      minOrder: 100,
      pricePerUnit: 9.50,
      incVat: false,
      loadMethod: LoadMethod.bundled,
      stackHeightCm: 190,
      leadTimeDays: 3,
      pickupPostcode: '40210',
      pickupLat: 51.2277,
      pickupLon: 6.7735,
      deliveryRadiusKm: 70,
      deliveryOffered: true,
      title: 'Grade A Repaired EUR1 - HT Certified',
      description: 'Professional repairs with heat treatment.',
      status: 'active',
    },
    {
      id: 'list-8',
      companyId: 'comp-5',
      grade: Grade.B,
      condition: Condition.repaired,
      ispm15: ISPM15.none,
      qtyAvailable: 300,
      minOrder: 50,
      pricePerUnit: 6.80,
      incVat: true,
      loadMethod: LoadMethod.bundled,
      leadTimeDays: 2,
      pickupPostcode: '50-001',
      pickupLat: 51.1079,
      pickupLon: 17.0385,
      deliveryRadiusKm: 50,
      deliveryOffered: false,
      title: 'Grade B Repaired EUR1 Wrocław',
      description: 'Standard repaired pallets.',
      status: 'active',
    },
    {
      id: 'list-9',
      companyId: 'comp-5',
      grade: Grade.C,
      condition: Condition.used,
      ispm15: ISPM15.none,
      qtyAvailable: 700,
      minOrder: 100,
      pricePerUnit: 4.90,
      incVat: true,
      loadMethod: LoadMethod.loose,
      leadTimeDays: 1,
      pickupPostcode: '60-001',
      pickupLat: 52.4064,
      pickupLon: 16.9252,
      deliveryRadiusKm: 25,
      deliveryOffered: false,
      title: 'Grade C Used EUR1 Bulk',
      description: 'Bulk quantity available for immediate pickup.',
      status: 'active',
    },
    {
      id: 'list-10',
      companyId: 'comp-1',
      grade: Grade.A,
      condition: Condition.new,
      ispm15: ISPM15.ht,
      qtyAvailable: 1500,
      minOrder: 150,
      pricePerUnit: 12.80,
      incVat: false,
      loadMethod: LoadMethod.bundled,
      stackHeightCm: 180,
      leadTimeDays: 4,
      pickupPostcode: '80331',
      pickupLat: 48.1351,
      pickupLon: 11.5820,
      deliveryRadiusKm: 120,
      deliveryOffered: true,
      title: 'Grade A New EUR1 Munich - HT',
      description: 'High quality new pallets from Munich facility.',
      status: 'active',
    },
    {
      id: 'list-11',
      companyId: 'comp-2',
      grade: Grade.B,
      condition: Condition.repaired,
      ispm15: ISPM15.none,
      qtyAvailable: 400,
      minOrder: 50,
      pricePerUnit: 7.20,
      incVat: true,
      loadMethod: LoadMethod.bundled,
      leadTimeDays: 2,
      pickupPostcode: '80-001',
      pickupLat: 54.3520,
      pickupLon: 18.6466,
      deliveryRadiusKm: 60,
      deliveryOffered: false,
      title: 'Grade B Repaired EUR1 Gdańsk',
      description: 'Professionally repaired pallets.',
      status: 'active',
    },
    {
      id: 'list-12',
      companyId: 'comp-3',
      grade: Grade.B,
      condition: Condition.used,
      ispm15: ISPM15.none,
      qtyAvailable: 550,
      minOrder: 75,
      pricePerUnit: 6.50,
      incVat: true,
      loadMethod: LoadMethod.loose,
      leadTimeDays: 1,
      pickupPostcode: '3011',
      pickupLat: 51.9225,
      pickupLon: 4.4792,
      deliveryRadiusKm: 45,
      deliveryOffered: true,
      title: 'Grade B Used EUR1 Rotterdam',
      description: 'Quality used pallets from port facility.',
      status: 'active',
    },
    {
      id: 'list-13',
      companyId: 'comp-4',
      grade: Grade.A,
      condition: Condition.new,
      ispm15: ISPM15.ht,
      qtyAvailable: 900,
      minOrder: 100,
      pricePerUnit: 13.20,
      incVat: false,
      loadMethod: LoadMethod.bundled,
      stackHeightCm: 170,
      leadTimeDays: 5,
      pickupPostcode: '50667',
      pickupLat: 50.9375,
      pickupLon: 6.9599,
      deliveryRadiusKm: 90,
      deliveryOffered: true,
      title: 'Grade A New EUR1 Cologne - Export Ready',
      description: 'Export-ready pallets with full documentation.',
      status: 'active',
    },
    {
      id: 'list-14',
      companyId: 'comp-5',
      grade: Grade.A,
      condition: Condition.repaired,
      ispm15: ISPM15.ht,
      qtyAvailable: 250,
      minOrder: 50,
      pricePerUnit: 9.80,
      incVat: true,
      loadMethod: LoadMethod.bundled,
      stackHeightCm: 185,
      leadTimeDays: 3,
      pickupPostcode: '70-001',
      pickupLat: 53.4285,
      pickupLon: 14.5528,
      deliveryRadiusKm: 55,
      deliveryOffered: false,
      title: 'Grade A Repaired EUR1 Szczecin - HT',
      description: 'Premium repairs with heat treatment certification.',
      status: 'active',
    },
    {
      id: 'list-15',
      companyId: 'comp-1',
      grade: Grade.C,
      condition: Condition.used,
      ispm15: ISPM15.none,
      qtyAvailable: 1200,
      minOrder: 150,
      pricePerUnit: 5.20,
      incVat: false,
      loadMethod: LoadMethod.loose,
      leadTimeDays: 1,
      pickupPostcode: '60306',
      pickupLat: 50.1109,
      pickupLon: 8.6821,
      deliveryRadiusKm: 35,
      deliveryOffered: false,
      title: 'Grade C Used EUR1 Frankfurt - Bulk Sale',
      description: 'Large quantity available for bulk buyers.',
      status: 'active',
    },
  ]

  for (const listing of listings) {
    await prisma.listing.create({ data: listing })
  }
  console.log('Created listings')

  // Create listing photos
  const photos = [
    // Listing 1 - Complete set
    {
      listingId: 'list-1',
      angle: PhotoAngle.stamp_left_epal,
      url: 'http://localhost:9000/epal-photos/list-1-epal.jpg',
      imageHash: crypto.createHash('sha256').update('list-1-epal').digest('hex'),
      exif: { make: 'Canon', model: 'EOS 5D', dateTime: '2024-01-15 10:30:00' },
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.1').digest('hex'),
    },
    {
      listingId: 'list-1',
      angle: PhotoAngle.stamp_right_eur,
      url: 'http://localhost:9000/epal-photos/list-1-eur.jpg',
      imageHash: crypto.createHash('sha256').update('list-1-eur').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.1').digest('hex'),
    },
    {
      listingId: 'list-1',
      angle: PhotoAngle.center_block,
      url: 'http://localhost:9000/epal-photos/list-1-block.jpg',
      imageHash: crypto.createHash('sha256').update('list-1-block').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.1').digest('hex'),
    },
    {
      listingId: 'list-1',
      angle: PhotoAngle.top_view,
      url: 'http://localhost:9000/epal-photos/list-1-top.jpg',
      imageHash: crypto.createHash('sha256').update('list-1-top').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.1').digest('hex'),
    },
    {
      listingId: 'list-1',
      angle: PhotoAngle.bundle_marking,
      url: 'http://localhost:9000/epal-photos/list-1-bundle.jpg',
      imageHash: crypto.createHash('sha256').update('list-1-bundle').digest('hex'),
      exif: { ImageDescription: 'IPPC HT Bundle' },
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.1').digest('hex'),
    },
    // Listing 2 - Missing center_block (should trigger flag)
    {
      listingId: 'list-2',
      angle: PhotoAngle.stamp_left_epal,
      url: 'http://localhost:9000/epal-photos/list-2-epal.jpg',
      imageHash: crypto.createHash('sha256').update('list-2-epal').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.1').digest('hex'),
    },
    {
      listingId: 'list-2',
      angle: PhotoAngle.stamp_right_eur,
      url: 'http://localhost:9000/epal-photos/list-2-eur.jpg',
      imageHash: crypto.createHash('sha256').update('list-2-eur').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.1').digest('hex'),
    },
    // Listing 3 - Complete
    {
      listingId: 'list-3',
      angle: PhotoAngle.stamp_left_epal,
      url: 'http://localhost:9000/epal-photos/list-3-epal.jpg',
      imageHash: crypto.createHash('sha256').update('list-3-epal').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.2').digest('hex'),
    },
    {
      listingId: 'list-3',
      angle: PhotoAngle.stamp_right_eur,
      url: 'http://localhost:9000/epal-photos/list-3-eur.jpg',
      imageHash: crypto.createHash('sha256').update('list-3-eur').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.2').digest('hex'),
    },
    {
      listingId: 'list-3',
      angle: PhotoAngle.center_block,
      url: 'http://localhost:9000/epal-photos/list-3-block.jpg',
      imageHash: crypto.createHash('sha256').update('list-3-block').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.2').digest('hex'),
    },
    {
      listingId: 'list-3',
      angle: PhotoAngle.top_view,
      url: 'http://localhost:9000/epal-photos/list-3-top.jpg',
      imageHash: crypto.createHash('sha256').update('list-3-top').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.2').digest('hex'),
    },
    {
      listingId: 'list-3',
      angle: PhotoAngle.bundle_marking,
      url: 'http://localhost:9000/epal-photos/list-3-bundle.jpg',
      imageHash: crypto.createHash('sha256').update('list-3-bundle').digest('hex'),
      exif: { ImageDescription: 'IPPC MB Bundle' },
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.2').digest('hex'),
    },
    // Listing 4 - Minimal photos
    {
      listingId: 'list-4',
      angle: PhotoAngle.stamp_left_epal,
      url: 'http://localhost:9000/epal-photos/list-4-epal.jpg',
      imageHash: crypto.createHash('sha256').update('list-4-epal').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.2').digest('hex'),
    },
    {
      listingId: 'list-4',
      angle: PhotoAngle.top_view,
      url: 'http://localhost:9000/epal-photos/list-4-top.jpg',
      imageHash: crypto.createHash('sha256').update('list-4-top').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.2').digest('hex'),
    },
    // Listing 5 - Complete but missing ISPM15 proof (should trigger flag)
    {
      listingId: 'list-5',
      angle: PhotoAngle.stamp_left_epal,
      url: 'http://localhost:9000/epal-photos/list-5-epal.jpg',
      imageHash: crypto.createHash('sha256').update('list-5-epal').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.3').digest('hex'),
    },
    {
      listingId: 'list-5',
      angle: PhotoAngle.stamp_right_eur,
      url: 'http://localhost:9000/epal-photos/list-5-eur.jpg',
      imageHash: crypto.createHash('sha256').update('list-5-eur').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.3').digest('hex'),
    },
    {
      listingId: 'list-5',
      angle: PhotoAngle.center_block,
      url: 'http://localhost:9000/epal-photos/list-5-block.jpg',
      imageHash: crypto.createHash('sha256').update('list-5-block').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.3').digest('hex'),
    },
    {
      listingId: 'list-5',
      angle: PhotoAngle.top_view,
      url: 'http://localhost:9000/epal-photos/list-5-top.jpg',
      imageHash: crypto.createHash('sha256').update('list-5-top').digest('hex'),
      uploaderIpHash: crypto.createHash('sha256').update('192.168.1.3').digest('hex'),
    },
  ]

  for (const photo of photos) {
    await prisma.listingPhoto.create({ data: photo })
  }
  console.log('Created listing photos')

  // Create compliance flags
  const flags = [
    {
      listingId: 'list-2',
      type: ComplianceType.missing_stamp,
      severity: ComplianceSeverity.high,
      message: 'Repaired pallet missing center block photo showing producer code and repair nail',
      resolved: false,
    },
    {
      listingId: 'list-4',
      type: ComplianceType.missing_angle,
      severity: ComplianceSeverity.med,
      message: 'Missing stamp_right_eur and center_block photos',
      resolved: false,
    },
    {
      listingId: 'list-5',
      type: ComplianceType.inconsistent_ispm15,
      severity: ComplianceSeverity.med,
      message: 'ISPM-15 HT treatment claimed but no bundle photo with IPPC/HT marking found',
      resolved: false,
    },
    {
      listingId: 'list-5',
      type: ComplianceType.missing_angle,
      severity: ComplianceSeverity.med,
      message: 'Missing bundle_marking photo required for ISPM-15 verification',
      resolved: false,
    },
  ]

  for (const flag of flags) {
    await prisma.complianceFlag.create({ data: flag })
  }
  console.log('Created compliance flags')

  // Create inquiries
  const inquiries = [
    {
      id: 'inq-1',
      listingId: 'list-1',
      buyerCompanyId: 'comp-buyer-1',
      buyerAccountId: 'acc-buyer-1',
      message: 'Interested in 200 units. Can you deliver to Amsterdam?',
      qtyRequested: 200,
      deliveryNeeded: true,
      status: 'open' as const,
    },
    {
      id: 'inq-2',
      listingId: 'list-3',
      buyerCompanyId: 'comp-buyer-2',
      buyerAccountId: 'acc-buyer-2',
      message: 'Need 500 pallets urgently. What is your best price?',
      qtyRequested: 500,
      deliveryNeeded: false,
      status: 'open' as const,
    },
    {
      id: 'inq-3',
      listingId: 'list-7',
      buyerCompanyId: 'comp-buyer-3',
      buyerAccountId: 'acc-buyer-3',
      message: 'Please provide freight quote to Warsaw.',
      qtyRequested: 150,
      deliveryNeeded: true,
      status: 'open' as const,
    },
  ]

  for (const inquiry of inquiries) {
    await prisma.inquiry.create({ data: inquiry })
  }
  console.log('Created inquiries')

  // Create inquiry messages
  const messages = [
    {
      inquiryId: 'inq-1',
      senderId: 'acc-seller-1',
      message: 'Yes, we can deliver to Amsterdam. Delivery cost would be €150 for 200 units. Lead time 5 days.',
    },
    {
      inquiryId: 'inq-1',
      senderId: 'acc-buyer-1',
      message: 'That works for us. Can you send a formal quote?',
    },
    {
      inquiryId: 'inq-2',
      senderId: 'acc-seller-2',
      message: 'For 500 units we can offer €12.50 per unit (excl. VAT). Available for pickup in 3 days.',
    },
  ]

  for (const message of messages) {
    await prisma.inquiryMessage.create({ data: message })
  }
  console.log('Created inquiry messages')

  // Create freight requests
  const freightRequests = [
    {
      inquiryId: 'inq-3',
      fromPostcode: '40210',
      toPostcode: '00-001',
      stacks: 6,
      estWeightKg: 3600,
      status: 'new' as const,
    },
  ]

  for (const freight of freightRequests) {
    await prisma.freightRequest.create({ data: freight })
  }
  console.log('Created freight requests')

  // Create audit entries
  const audits = [
    {
      entity: 'Listing',
      entityId: 'list-1',
      action: 'CREATE',
      actorId: 'acc-seller-1',
      meta: { status: 'active' },
    },
    {
      entity: 'Listing',
      entityId: 'list-2',
      action: 'CREATE',
      actorId: 'acc-seller-1',
      meta: { status: 'active' },
    },
    {
      entity: 'ComplianceFlag',
      entityId: 'list-2',
      action: 'FLAG_CREATED',
      actorId: 'acc-admin-1',
      meta: { type: 'missing_stamp', severity: 'high' },
    },
  ]

  for (const audit of audits) {
    await prisma.audit.create({ data: audit })
  }
  console.log('Created audit entries')

  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error('Seed error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
