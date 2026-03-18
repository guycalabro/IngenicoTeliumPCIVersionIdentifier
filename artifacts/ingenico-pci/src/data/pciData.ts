// All static data for the Ingenico PCI compliance tool

export type DeviceFamily = 'iPP320/iPP350' | 'iSC Touch 250' | 'iCT220/iCT250' | 'iSMP4';
export type PCIVersion = 'v3' | 'v4';
export type Processor = 'RapidConnect North' | 'RapidConnect South' | '3rd Party';

export interface DeviceInfo {
  id: DeviceFamily;
  name: string;
  description: string;
  imageUrl: string;
}

export const DEVICES: DeviceInfo[] = [
  {
    id: 'iPP320/iPP350',
    name: 'iPP320 / iPP350',
    description: 'Countertop PIN Pads',
    imageUrl: 'https://www.barcodesinc.com/media/catalog/product/cache/9ae97951248877eaf8c69ad5e4e58826/4/a/8/d/4a8de60d36a0ae400ac508d38e9cdb1a43ca33f9_ipp320.jpg',
  },
  {
    id: 'iSC Touch 250',
    name: 'iSC Touch 250',
    description: 'Multimedia Smart Terminal',
    imageUrl: 'https://www.barcodesinc.com/media/catalog/product/cache/9ae97951248877eaf8c69ad5e4e58826/a/3/8/9/a3899d29dac98d3af8efb00addce836e69648148_isc250.jpg',
  },
  {
    id: 'iCT220/iCT250',
    name: 'iCT220 / iCT250',
    description: 'Integrated Countertop Terminal',
    imageUrl: 'https://www.barcodesinc.com/media/catalog/product/cache/9ae97951248877eaf8c69ad5e4e58826/a/1/8/9/a18999aae122daa4039796e6ad10ba02b1eeaa75_ict220.jpg',
  },
  {
    id: 'iSMP4',
    name: 'iSMP4',
    description: 'Mobile Wireless Terminal',
    imageUrl: 'https://www.barcodesinc.com/media/catalog/product/cache/9ae97951248877eaf8c69ad5e4e58826/b/1/a/7/b1a7bccd066c142737e277bf883ed8e80d349ead_ismp4.jpg',
  },
];

export const PROCESSORS: { id: Processor; name: string }[] = [
  { id: 'RapidConnect North', name: 'RapidConnect North' },
  { id: 'RapidConnect South', name: 'RapidConnect South' },
  { id: '3rd Party', name: '3rd Party (North/North, Vantiv, TSYS...)' },
];

export interface PartNumberRecord {
  part: string;
  family: DeviceFamily;
  versions: PCIVersion[];
}

// Raw string arrays to build the map
// Note: iSC Touch 250 and iSMP4 v3 hardware part numbers are NOT included here because
// the CSV compliance table has no v3 P2PE application entries for those device families.
// iCT220/iCT250 has no v4 part numbers listed in the CSV.
const rawPartNumbers = {
  v3: {
    'iPP320/iPP350': [
      'IPP320-11P2391', 'IPP320-11P2507', 'IPP320-11P2639', 'IPP320-11P3286', 'IPP320-11P3608',
      'IPP350-11P1912', 'IPP350-11P1914'
    ],
    'iSC Touch 250': [] as string[],
    'iSMP4': [] as string[],
    'iCT220/iCT250': [
      'ICT220-11P2196', 'ICT220-11P2372', 'ICT220-11P2444', 'ICT220-11P2711', 'ICT220-11P3044',
      'ICT250-11P2198', 'ICT250-11P2416', 'ICT250-11P2446', 'ICT250-11P2713', 'ICT250-11P3095'
    ]
  },
  v4: {
    'iPP320/iPP350': [
      'IPP320-11P2391', 'IPP320-31P3495', 'IPP320-31P3497',
      'IPP350-11P1912', 'IPP350-11P1914', 'IPP350-31P3491', 'IPP350-31P3493'
    ],
    'iSC Touch 250': [
      'ISC250-31P2592B', 'ISC250-31P3774A', 'ISC250-31P3774B', 'ISC250-31P2592'
    ],
    'iSMP4': ['IMP627-11P3554C', 'IMP657-11P3556C'],
    'iCT220/iCT250': [] as string[]
  }
};

// Compile into a flat, searchable map. Handles duplicates across versions.
const partMap = new Map<string, PartNumberRecord>();

function registerPart(version: PCIVersion, family: DeviceFamily, parts: string[]) {
  parts.forEach(part => {
    if (partMap.has(part)) {
      const existing = partMap.get(part)!;
      if (!existing.versions.includes(version)) {
        existing.versions.push(version);
      }
    } else {
      partMap.set(part, { part, family, versions: [version] });
    }
  });
}

Object.entries(rawPartNumbers.v3).forEach(([family, parts]) => registerPart('v3', family as DeviceFamily, parts));
Object.entries(rawPartNumbers.v4).forEach(([family, parts]) => registerPart('v4', family as DeviceFamily, parts));

export const PART_NUMBERS = Array.from(partMap.values()).sort((a, b) => a.part.localeCompare(b.part));

export interface ComplianceRecord {
  deviceMatch: DeviceFamily[];
  version: PCIVersion;
  devicesRaw: string;
  app: string;
  lastValidDate: string;
  nonComplianceDate: string | null;
}

export const COMPLIANCE_DATA: ComplianceRecord[] = [
  // v3 Rules
  {
    deviceMatch: ['iPP320/iPP350'],
    version: 'v3',
    devicesRaw: 'Ingenico, iPP310, iPP320, iPP350 (4-20184)',
    app: 'CIT 1.6.x (CardPointe Integrated)',
    lastValidDate: 'May 17 2027 + 180 days',
    nonComplianceDate: 'April 30 2026'
  },
  {
    deviceMatch: ['iPP320/iPP350'],
    version: 'v3',
    devicesRaw: 'Ingenico, iPP310, iPP320, iPP350 (4-20184)',
    app: 'PANpad 5.2.x',
    lastValidDate: 'September 6 2026 + 180 days',
    nonComplianceDate: 'April 30 2026'
  },
  {
    deviceMatch: ['iPP320/iPP350'],
    version: 'v3',
    devicesRaw: 'Ingenico, iPP310, iPP320, iPP350 (4-20184)',
    app: 'PANpad 5.3.x',
    lastValidDate: 'August 5 2028 + 180 days',
    nonComplianceDate: 'April 30 2026'
  },
  {
    deviceMatch: ['iCT220/iCT250'],
    version: 'v3',
    devicesRaw: 'Ingenico, ICT220, ICT250 (4-20196)',
    app: 'CRT 2.3.x (CardPointe Retail)',
    lastValidDate: 'May 10 2027 + 180 days',
    nonComplianceDate: 'April 30 2026'
  },

  // v4 Rules
  {
    deviceMatch: ['iPP320/iPP350'],
    version: 'v4',
    devicesRaw: 'Ingenico, iPP320, iPP350, iPP310, iPP315 (4-30176)',
    app: 'PANpad 5.2.x',
    lastValidDate: 'September 6 2026 + 180 days',
    nonComplianceDate: 'March 5 2027'
  },
  {
    deviceMatch: ['iSC Touch 250'],
    version: 'v4',
    devicesRaw: 'Ingenico, iSC Touch 250 (4-30132)',
    app: 'PANpad 5.2.x',
    lastValidDate: 'September 6 2026 + 180 days',
    nonComplianceDate: 'March 5 2027'
  },
  {
    deviceMatch: ['iPP320/iPP350'],
    version: 'v4',
    devicesRaw: 'Ingenico, iPP320, iPP350, iPP310, iPP315 (4-30176)',
    app: 'PANpad 5.3.x',
    lastValidDate: 'Aug 5 2028 + 180 days',
    nonComplianceDate: 'February 1 2029'
  },
  {
    deviceMatch: ['iSC Touch 250'],
    version: 'v4',
    devicesRaw: 'Ingenico, iSC Touch 250 (4-30132)',
    app: 'PANpad 5.3.x',
    lastValidDate: 'Aug 5 2028 + 180 days',
    nonComplianceDate: 'February 1 2029'
  },
  {
    deviceMatch: ['iPP320/iPP350'],
    version: 'v4',
    devicesRaw: 'Ingenico, iPP320, iPP350, iPP310, iPP315 (4-30176)',
    app: 'CRT 3.1.x (CardPointe Retail)',
    lastValidDate: 'N/A - see CRT 4.0.x',
    nonComplianceDate: null
  },
  {
    deviceMatch: ['iPP320/iPP350'],
    version: 'v4',
    devicesRaw: 'Ingenico, iPP320, iPP350, iPP310, iPP315 (4-30176)',
    app: 'CRT 4.0.x (CardPointe Retail)',
    lastValidDate: '16 Jun 2028 + 180 days',
    nonComplianceDate: 'December 13 2028'
  },
  {
    deviceMatch: ['iPP320/iPP350'],
    version: 'v4',
    devicesRaw: 'Ingenico, iPP320, iPP350, iPP310, iPP315 (4-30176)',
    app: 'CIT 1.6.x',
    lastValidDate: 'May 17 2027 + 180 days',
    nonComplianceDate: 'November 13 2027'
  },
  {
    deviceMatch: ['iSC Touch 250'],
    version: 'v4',
    devicesRaw: 'Ingenico, iSC Touch 250 (4-30132)',
    app: 'CIT 1.6.x',
    lastValidDate: 'May 17 2027 + 180 days',
    nonComplianceDate: 'November 13 2027'
  },
  {
    deviceMatch: ['iSMP4'],
    version: 'v4',
    devicesRaw: 'Ingenico, iSMP4 (4-30220)',
    app: 'CIT 1.6.x',
    lastValidDate: 'May 17 2027 + 180 days',
    nonComplianceDate: 'November 13 2027'
  },
  {
    deviceMatch: ['iPP320/iPP350'],
    version: 'v4',
    devicesRaw: 'Ingenico, iPP320, iPP350, iPP310, iPP315 (4-30176)',
    app: 'CIT 2.0.x',
    lastValidDate: 'Apr 19 2026 + 180 days',
    nonComplianceDate: 'October 16 2026'
  },
  {
    deviceMatch: ['iSC Touch 250'],
    version: 'v4',
    devicesRaw: 'Ingenico, iSC Touch 250 (4-30132)',
    app: 'CIT 2.0.x',
    lastValidDate: 'Apr 19 2026 + 180 days',
    nonComplianceDate: 'October 16 2026'
  },
  {
    deviceMatch: ['iSMP4'],
    version: 'v4',
    devicesRaw: 'Ingenico, iSMP4 (4-30220)',
    app: 'CIT 2.0.x',
    lastValidDate: 'Apr 19 2026 + 180 days',
    nonComplianceDate: 'October 16 2026'
  }
];

export interface RecommendedDeviceInfo {
  name: string;
  imageUrl: string;
}

export const RECOMMENDED_DEVICES: Record<string, RecommendedDeviceInfo> = {
  'Lane3600': {
    name: 'Lane3600',
    imageUrl: 'https://www.barcodesinc.com/media/catalog/product/cache/9ae97951248877eaf8c69ad5e4e58826/l/a/n/e/lane3600_1.jpg',
  },
  'Lane3600 (confirm with CardConnect)': {
    name: 'Lane3600',
    imageUrl: 'https://www.barcodesinc.com/media/catalog/product/cache/9ae97951248877eaf8c69ad5e4e58826/l/a/n/e/lane3600_1.jpg',
  },
  'Lane7000 / Lane8000': {
    name: 'Lane7000 / Lane8000',
    imageUrl: 'https://www.barcodesinc.com/media/catalog/product/cache/9ae97951248877eaf8c69ad5e4e58826/5/a/6/c/5a6ca50abe8d4750128cf1c0f01cda9c66e9f778_lane7000.jpg',
  },
  'Link2500 LE': {
    name: 'Link2500 LE',
    imageUrl: 'https://www.barcodesinc.com/media/catalog/product/cache/9ae97951248877eaf8c69ad5e4e58826/3/8/8/b/388b4a39466c2b283377f1e1764fc6fb1c2e15fe_link2500.jpg',
  },
  'Desk2600*': {
    name: 'Desk2600',
    imageUrl: 'https://www.discountcreditcardsupply.com/cdn/shop/files/desk2600main.png',
  },
  'Desk2600* (confirm with CardConnect)': {
    name: 'Desk2600',
    imageUrl: 'https://www.discountcreditcardsupply.com/cdn/shop/files/desk2600main.png',
  },
};

export const getRecommendedDevice = (partNumber: string, family: DeviceFamily): string => {
  if (family === 'iPP320/iPP350') {
    if (partNumber.startsWith('IPP320')) return 'Lane3600';
    if (partNumber.startsWith('IPP350')) return 'Lane3600 (confirm with CardConnect)';
    return 'Lane3600 (confirm with CardConnect)';
  }
  if (family === 'iSC Touch 250') return 'Lane7000 / Lane8000';
  if (family === 'iSMP4') return 'Link2500 LE';
  if (family === 'iCT220/iCT250') {
    if (partNumber.startsWith('ICT220')) return 'Desk2600*';
    if (partNumber.startsWith('ICT250')) return 'Desk2600* (confirm with CardConnect)';
    return 'Desk2600* (confirm with CardConnect)';
  }
  return 'Contact CardConnect Support';
};

export const getComplianceData = (partNumber: string): ComplianceRecord[] => {
  const partRecord = partMap.get(partNumber);
  if (!partRecord) return [];

  return COMPLIANCE_DATA.filter(row => {
    // Row must match the device family and one of the versions supported by this part number
    return row.deviceMatch.includes(partRecord.family) && partRecord.versions.includes(row.version);
  });
};
