import {
  collection,
  doc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { initialBusinessData } from '../data/initialData';
import type {
  BusinessState,
  Product,
  Order,
  RawMaterial,
  ProductionBatch,
  Distributor,
  Expense,
  Review,
  School,
  StockMovement,
  RawMaterialMovement,
  Supplier,
  Delivery,
  TaxRecord,
  Promotion,
  AuditLog,
  Notification,
  ContentPage,
  Attendance,
} from '../types';

export const COLLECTIONS = {
  PRODUCTS: 'products',
  ORDERS: 'orders',
  RAW_MATERIALS: 'rawMaterials',
  PRODUCTION_BATCHES: 'productionBatches',
  DISTRIBUTORS: 'distributors',
  EXPENSES: 'expenses',
  REVIEWS: 'reviews',
  SCHOOLS: 'schools',
  SUPPLIERS: 'suppliers',
  DELIVERIES: 'deliveries',
  STOCK_MOVEMENTS: 'stockMovements',
  RAW_MATERIAL_MOVEMENTS: 'rawMaterialMovements',
  TAX_RECORDS: 'taxRecords',
  PROMOTIONS: 'promotions',
  AUDIT_LOGS: 'auditLogs',
  NOTIFICATIONS: 'notifications',
  CONTENT_PAGES: 'contentPages',
  ATTENDANCE: 'attendance',
  USERS: 'users',
} as const;

export async function initializeFirestoreData(): Promise<void> {
  const path = COLLECTIONS.PRODUCTS;
  try {
    const snap = await getDocs(collection(db, path));
    if (snap.empty) {
      console.log('Seeding initial business data to Firestore...');
      // Seed products
      for (const prod of initialBusinessData.products) {
        await setDoc(doc(db, COLLECTIONS.PRODUCTS, prod.id), prod);
      }
      // Seed orders
      for (const ord of initialBusinessData.orders) {
        await setDoc(doc(db, COLLECTIONS.ORDERS, ord.id), ord);
      }
      // Seed raw materials
      for (const raw of initialBusinessData.rawMaterials) {
        await setDoc(doc(db, COLLECTIONS.RAW_MATERIALS, raw.id), raw);
      }
      // Seed production batches
      for (const batch of initialBusinessData.productionBatches) {
        await setDoc(doc(db, COLLECTIONS.PRODUCTION_BATCHES, batch.id), batch);
      }
      // Seed distributors
      for (const dist of initialBusinessData.distributors) {
        await setDoc(doc(db, COLLECTIONS.DISTRIBUTORS, dist.id), dist);
      }
      // Seed expenses
      for (const exp of initialBusinessData.expenses) {
        await setDoc(doc(db, COLLECTIONS.EXPENSES, exp.id), exp);
      }
      // Seed reviews
      for (const rev of initialBusinessData.reviews) {
        await setDoc(doc(db, COLLECTIONS.REVIEWS, rev.id), rev);
      }
      // Seed schools
      for (const sch of initialBusinessData.schools) {
        await setDoc(doc(db, COLLECTIONS.SCHOOLS, sch.id), sch);
      }
      // Seed suppliers
      for (const sup of initialBusinessData.suppliers) {
        await setDoc(doc(db, COLLECTIONS.SUPPLIERS, sup.id), sup);
      }
      // Seed deliveries
      for (const del of initialBusinessData.deliveries) {
        await setDoc(doc(db, COLLECTIONS.DELIVERIES, del.id), del);
      }
      // Seed promotions
      for (const promo of initialBusinessData.promotions) {
        await setDoc(doc(db, COLLECTIONS.PROMOTIONS, promo.id), promo);
      }
      console.log('Initial business data successfully seeded.');
    }
  } catch (error) {
    console.warn('Could not auto-seed initial data, proceeding with fallback state:', error);
  }
}

export function subscribeToCollection<T>(
  collectionName: string,
  onData: (items: T[]) => void,
  onError?: (error: any) => void
) {
  return onSnapshot(
    collection(db, collectionName),
    (snapshot) => {
      const items: T[] = [];
      snapshot.forEach((docSnap) => {
        items.push({ ...docSnap.data(), id: docSnap.id } as T);
      });
      onData(items);
    },
    (error) => {
      console.error(`Snapshot error in ${collectionName}:`, error);
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.GET, collectionName);
    }
  );
}

// Write helper functions
export async function addFirestoreDoc<T extends { id: string }>(
  collectionName: string,
  data: T
): Promise<void> {
  const path = `${collectionName}/${data.id}`;
  try {
    await setDoc(doc(db, collectionName, data.id), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateFirestoreDoc(
  collectionName: string,
  id: string,
  data: Partial<any>
): Promise<void> {
  const path = `${collectionName}/${id}`;
  try {
    await updateDoc(doc(db, collectionName, id), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFirestoreDoc(
  collectionName: string,
  id: string
): Promise<void> {
  const path = `${collectionName}/${id}`;
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
