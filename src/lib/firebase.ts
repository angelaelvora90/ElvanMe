import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('https://www.googleapis.com/auth/forms.body');
googleProvider.addScope(
  'https://www.googleapis.com/auth/forms.responses.readonly'
);
googleProvider.addScope('https://www.googleapis.com/auth/spreadsheets');

let isSigningIn = false;
let cachedAccessToken: string | null = null;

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
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export function initAuth(
  onUserChange: (user: User | null, accessToken: string | null) => void
) {
  return onAuthStateChanged(auth, (user) => {
    if (user) {
      if (!isSigningIn) {
        onUserChange(user, cachedAccessToken);
      }
    } else {
      cachedAccessToken = null;
      onUserChange(null, null);
    }
  });
}

export async function googleSignIn(): Promise<{
  user: User;
  accessToken: string | null;
}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    cachedAccessToken = credential?.accessToken ?? null;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
}

export function getAccessToken(): string | null {
  return cachedAccessToken;
}

export async function logout(): Promise<void> {
  await auth.signOut();
  cachedAccessToken = null;
}

export async function syncUserProfileToFirestore(user: User, phone?: string) {
  if (!user.emailVerified || !user.email) return;
  const path = `users/${user.uid}`;
  try {
    const safeName = (
      user.displayName ||
      user.email.split('@')[0] ||
      'Client NTACE'
    ).slice(0, 100);
    await setDoc(
      doc(db, 'users', user.uid),
      {
        uid: user.uid,
        displayName: safeName,
        email: user.email.slice(0, 160),
        ...(phone ? { phone: phone.slice(0, 32) } : {}),
        notificationSms: true,
        notificationEmail: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function syncOrderToFirestore(order: {
  trackingCode: string;
  userId: string;
  customerName: string;
  status: 'received' | 'sketching' | 'designing' | 'review' | 'delivered';
  paymentMethod: 'orange_money' | 'mtn_momo' | 'free_cv';
  totalAmountXaf: number;
  estimatedDelivery: string;
}) {
  const path = `orders/${order.trackingCode}`;
  try {
    await setDoc(doc(db, 'orders', order.trackingCode), {
      trackingCode: order.trackingCode,
      userId: order.userId,
      customerName: order.customerName.slice(0, 120),
      status: order.status,
      paymentMethod: order.paymentMethod,
      totalAmountXaf: order.totalAmountXaf,
      estimatedDelivery: order.estimatedDelivery.slice(0, 64),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function syncNotificationToFirestore(notif: {
  id: string;
  userId: string;
  title: string;
  body: string;
  category: 'order' | 'payment' | 'promo' | 'support';
  trackingCode?: string;
}) {
  const safeId = notif.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `notifications/${safeId}`;
  try {
    await setDoc(doc(db, 'notifications', safeId), {
      userId: notif.userId,
      title: notif.title.slice(0, 120),
      body: notif.body.slice(0, 400),
      category: notif.category,
      ...(notif.trackingCode
        ? { trackingCode: notif.trackingCode.slice(0, 32) }
        : {}),
      isRead: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function markFirestoreNotificationRead(notifId: string) {
  const safeId = notifId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  const path = `notifications/${safeId}`;
  try {
    await updateDoc(doc(db, 'notifications', safeId), {
      isRead: true,
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Firestore doc may correspond to a SQL-only record; ignore silently.
  }
}
