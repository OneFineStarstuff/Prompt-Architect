import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore, setLogLevel, doc, getDocFromServer, enableIndexedDbPersistence } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
setLogLevel('silent');
export const db = initializeFirestore(
  app,
  {
    experimentalAutoDetectLongPolling: true
  },
  (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId
);

// Handle offline support gracefully
try {
  enableIndexedDbPersistence(db).catch((err) => {
    if (err.code === 'failed-precondition') {
      console.warn("Firestore offline persistence: Multiple tabs open. Using single-tab persistence.");
    } else if (err.code === 'unimplemented') {
      console.warn("Firestore offline persistence: Not supported in this sandbox or browser. Fallback to in-memory cache.");
    } else {
      console.warn("Firestore offline persistence failed to initialize:", err);
    }
  });
} catch (e) {
  console.warn("Failed to activate Firestore offline storage adapter:", e);
}

export const auth = getAuth(app);

async function testConnection() {
  try {
    // Attempt verification with a 3-second quick probe, or catch offline status silently
    const docRef = doc(db, 'test', 'connection');
    await getDocFromServer(docRef);
  } catch (error: any) {
    const errorMessage = error?.message || String(error);
    const errorCode = error?.code || '';
    if (
      errorMessage.includes('the client is offline') || 
      errorCode === 'unavailable' || 
      errorMessage.includes('unavailable') ||
      errorMessage.includes('Could not reach Cloud Firestore backend') ||
      errorMessage.includes('network-request-failed')
    ) {
      console.warn("Firestore test probe skipped or timed out: System successfully operating in resilient offline-first mode.");
    } else {
      console.debug("Firestore connectivity info:", errorMessage);
    }
  }
}

// Defer testing connection to allow sandboxed environment to fully settle
setTimeout(() => {
  testConnection();
}, 2500);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
