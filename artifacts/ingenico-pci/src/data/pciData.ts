// All static data for the Ingenico PCI compliance tool

import ipp320Img from '@assets/iPP320_1773878220112.png';
import isc250Img from '@assets/isc250_1773878220112.png';
import ismp4Img from '@assets/iSMP4_(2)_1774035599486.png';
import lane3600Img from '@assets/Lane3600_1774036398376.png';
import lane7000Img from '@assets/Lane7000_1774037978076.png';
import link2500Img from '@assets/Link2500LE_1774039317640.png';
import desk2600Img from '@assets/Desk2600_1773878220112.jpg';
import cloverCompactImg from '@assets/Compact_1775659098598.png';
import cloverMiniImg from '@assets/Mini_1775659098598.webp';
import cloverFlexPocketImg from '@assets/Flex_Pocket_1775659098598.png';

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
    imageUrl: ipp320Img,
  },
  {
    id: 'iSC Touch 250',
    name: 'iSC 250 / Touch',
    description: 'Multimedia Smart Terminal',
    imageUrl: isc250Img,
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
    imageUrl: ismp4Img,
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
    'iSC Touch 250': [
      'ISC250-01P2193B', 'ISC250-01P2395C'
    ],
    'iSMP4': [] as string[],
    'iCT220/iCT250': [
      'ICT220-11P2196', 'ICT220-11P2372', 'ICT220-11P2444', 'ICT220-11P2711', 'ICT220-11P3044',
      'ICT250-11P2198', 'ICT250-11P2416', 'ICT250-11P2446', 'ICT250-11P2713', 'ICT250-11P3095'
    ]
  },
  v4: {
    'iPP320/iPP350': [
      'IPP320-31P3495', 'IPP320-31P3497',
      'IPP350-31P3491', 'IPP350-31P3493'
    ],
    'iSC Touch 250': [
      'ISC250-31P2592A', 'ISC250-31P2592B', 'ISC250-31P3774A', 'ISC250-31P3774B', 'ISC250-31P2592'
    ],
    'iSMP4': ['IMP627-11P3554C', 'IMP627-11T3553C', 'IMP627-11T3902U', 'IMP657-11P3556C'],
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
  showRootCertNote?: boolean;
}

export const COMPLIANCE_DATA: ComplianceRecord[] = [
  // v3 — all device families: April 30, 2026
  {
    deviceMatch: ['iPP320/iPP350'],
    version: 'v3',
    devicesRaw: 'Ingenico, iPP310, iPP320, iPP350 (4-20184)',
    app: 'CardPointe Integrated Terminal',
    lastValidDate: 'N/A',
    nonComplianceDate: 'April 30 2026',
    showRootCertNote: true
  },
  {
    deviceMatch: ['iCT220/iCT250'],
    version: 'v3',
    devicesRaw: 'Ingenico, ICT220, ICT250 (4-20196)',
    app: 'CardPointe Retail Terminal',
    lastValidDate: 'N/A',
    nonComplianceDate: 'April 30 2026'
  },
  {
    deviceMatch: ['iSC Touch 250'],
    version: 'v3',
    devicesRaw: 'Ingenico, iSC Touch 250 (4-30062)',
    app: 'CardPointe Integrated Terminal',
    lastValidDate: 'N/A',
    nonComplianceDate: 'April 30 2026'
  },

  // v4 — all device families: November 13, 2027
  {
    deviceMatch: ['iPP320/iPP350'],
    version: 'v4',
    devicesRaw: 'Ingenico, iPP320, iPP350, iPP310, iPP315 (4-30176)',
    app: 'CIT 1.6.x',
    lastValidDate: 'N/A',
    nonComplianceDate: 'November 13 2027',
    showRootCertNote: true
  },
  {
    deviceMatch: ['iSC Touch 250'],
    version: 'v4',
    devicesRaw: 'Ingenico, iSC Touch 250 (4-30132)',
    app: 'CardPointe Integrated Terminal',
    lastValidDate: 'N/A',
    nonComplianceDate: 'November 13 2027',
    showRootCertNote: true
  },
  {
    deviceMatch: ['iSMP4'],
    version: 'v4',
    devicesRaw: 'Ingenico, iSMP4 (4-30220)',
    app: 'CardPointe Integrated Terminal',
    lastValidDate: 'N/A',
    nonComplianceDate: 'November 13 2027',
    showRootCertNote: true
  }
];

export interface RecommendedDeviceInfo {
  name: string;
  imageUrl: string;
  brand: 'Ingenico TETRA Series' | 'Clover Series';
}

export const RECOMMENDED_DEVICES: Record<string, RecommendedDeviceInfo> = {
  'Lane3600': {
    name: 'Lane3600',
    imageUrl: lane3600Img,
    brand: 'Ingenico TETRA Series',
  },
  'Lane3600 (confirm with CardConnect)': {
    name: 'Lane3600',
    imageUrl: lane3600Img,
    brand: 'Ingenico TETRA Series',
  },
  'Lane7000 / Lane8000': {
    name: 'Lane7000 / Lane8000',
    imageUrl: lane7000Img,
    brand: 'Ingenico TETRA Series',
  },
  'Link2500 LE': {
    name: 'Link2500 LE',
    imageUrl: link2500Img,
    brand: 'Ingenico TETRA Series',
  },
  'Desk2600*': {
    name: 'Desk2600',
    imageUrl: desk2600Img,
    brand: 'Ingenico TETRA Series',
  },
  'Desk2600* (confirm with CardConnect)': {
    name: 'Desk2600',
    imageUrl: desk2600Img,
    brand: 'Ingenico TETRA Series',
  },
  'Clover Compact': {
    name: 'Clover Compact',
    imageUrl: cloverCompactImg,
    brand: 'Clover Series',
  },
  'Clover Mini': {
    name: 'Clover Mini',
    imageUrl: cloverMiniImg,
    brand: 'Clover Series',
  },
  'Clover Flex Pocket': {
    name: 'Clover Flex Pocket',
    imageUrl: cloverFlexPocketImg,
    brand: 'Clover Series',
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
  return 'Lane3600 (confirm with CardConnect)';
};

export const getRecommendedDevices = (partNumber: string, family: DeviceFamily): RecommendedDeviceInfo[] => {
  const primary = RECOMMENDED_DEVICES[getRecommendedDevice(partNumber, family)];
  let cloverKey: string;
  if (family === 'iSMP4') cloverKey = 'Clover Flex Pocket';
  else if (family === 'iSC Touch 250') cloverKey = 'Clover Mini';
  else cloverKey = 'Clover Compact';
  const clover = RECOMMENDED_DEVICES[cloverKey];
  return primary ? (clover ? [primary, clover] : [primary]) : [];
};

export const getComplianceData = (partNumber: string): ComplianceRecord[] => {
  const partRecord = partMap.get(partNumber);
  if (!partRecord) return [];

  return COMPLIANCE_DATA.filter(row => {
    // Row must match the device family and one of the versions supported by this part number
    return row.deviceMatch.includes(partRecord.family) && partRecord.versions.includes(row.version);
  });
};
