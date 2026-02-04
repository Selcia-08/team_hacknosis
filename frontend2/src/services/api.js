const STORAGE_KEY = 'fair_dispatch_packages';
const DELAY_MS = 300;

const seedPackages = [
  {
    id: 'PKG-001',
    pickupLocation: 'Warehouse A, Anna Salai, Chennai',
    dropLocation: '456 T. Nagar, Suite 200, Chennai',
    numberOfPackages: 3,
    totalWeight: 18.5,
    packageType: 'standard',
    buildingType: 'commercial',
    floorNumber: 1,
    elevatorAvailable: 'yes',
    deliveryDate: '2026-02-10',
    deliveryTimeWindow: 'morning',
    routeDifficulty: 'easy',
    status: 'In Transit',
    createdAt: '2026-02-01T14:18:00.000Z',
  },
  {
    id: 'PKG-002',
    pickupLocation: 'Central Hub, Kodambakkam, Chennai',
    dropLocation: '789 Mylapore, Unit 5C, Chennai',
    numberOfPackages: 1,
    totalWeight: 12.0,
    packageType: 'fragile',
    buildingType: 'apartment',
    floorNumber: 5,
    elevatorAvailable: 'yes',
    deliveryDate: '2026-02-10',
    deliveryTimeWindow: 'afternoon',
    routeDifficulty: 'medium',
    status: 'Pending',
    createdAt: '2026-02-02T09:05:00.000Z',
  },
  {
    id: 'PKG-003',
    pickupLocation: 'Industrial Zone, Ambattur, Chennai',
    dropLocation: '321 Guindy, House 12, Chennai',
    numberOfPackages: 5,
    totalWeight: 35.2,
    packageType: 'standard',
    buildingType: 'house',
    floorNumber: 1,
    elevatorAvailable: 'no',
    deliveryDate: '2026-02-08',
    deliveryTimeWindow: 'flexible',
    routeDifficulty: 'hard',
    status: 'Delivered',
    createdAt: '2026-02-03T16:42:00.000Z',
  },
  {
    id: 'PKG-004',
    pickupLocation: 'Harbor Port Terminal, Besant Nagar, Chennai',
    dropLocation: '555 Marina Tower, 28th Floor, Chennai',
    numberOfPackages: 2,
    totalWeight: 28.7,
    packageType: 'standard',
    buildingType: 'commercial',
    floorNumber: 28,
    elevatorAvailable: 'yes',
    deliveryDate: '2026-02-09',
    deliveryTimeWindow: 'morning',
    routeDifficulty: 'very_hard',
    status: 'In Transit',
    createdAt: '2026-02-04T10:30:00.000Z',
  },
  {
    id: 'PKG-005',
    pickupLocation: 'Regional Distribution, Velachery, Chennai',
    dropLocation: '999 Alwarpet, Apt 402, Chennai',
    numberOfPackages: 1,
    totalWeight: 8.5,
    packageType: 'perishable',
    buildingType: 'apartment',
    floorNumber: 4,
    elevatorAvailable: 'yes',
    deliveryDate: '2026-02-10',
    deliveryTimeWindow: 'morning',
    routeDifficulty: 'easy',
    status: 'Pending',
    createdAt: '2026-02-05T11:00:00.000Z',
  },
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const loadPackages = () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedPackages));
    return [...seedPackages];
  }
  try {
    return JSON.parse(raw) || [];
  } catch (error) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seedPackages));
    return [...seedPackages];
  }
};

const savePackages = (packages) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(packages));
};

export const fetchPackages = async () => {
  await wait(DELAY_MS);
  return loadPackages();
};

export const createPackage = async (payload) => {
  await wait(DELAY_MS);
  const packages = loadPackages();
  const timestamp = new Date().toISOString();
  const newPackage = {
    ...payload,
    status: payload.status || 'Pending',
    createdAt: timestamp,
  };
  const updated = [newPackage, ...packages];
  savePackages(updated);
  return newPackage;
};

export const updatePackageStatus = async (id, status) => {
  await wait(DELAY_MS);
  const packages = loadPackages();
  const updated = packages.map((item) =>
    item.id === id ? { ...item, status } : item
  );
  savePackages(updated);
  return updated.find((item) => item.id === id);
};

export const deletePackage = async (id) => {
  await wait(DELAY_MS);
  const packages = loadPackages();
  const updated = packages.filter((item) => item.id !== id);
  savePackages(updated);
  return true;
};
