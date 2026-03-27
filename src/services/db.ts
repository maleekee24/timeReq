import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Student, Request, Admin, SystemSettings } from '../types';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string;
    email?: string;
    emailVerified?: boolean;
    isAnonymous?: boolean;
    tenantId?: string;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      providerInfo: []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const getStudents = async () => {
  try {
    const snapshot = await getDocs(collection(db, 'students'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'students');
    return [];
  }
};

export const subscribeStudents = (callback: (students: Student[]) => void) => {
  return onSnapshot(collection(db, 'students'), (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Student)));
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, 'students');
  });
};

export const addStudent = async (student: Omit<Student, 'id'>) => {
  try {
    await addDoc(collection(db, 'students'), student);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'students');
  }
};

export const deleteStudent = async (id: string) => {
  try {
    await deleteDoc(doc(db, 'students', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `students/${id}`);
  }
};

export const getRequests = async () => {
  try {
    const q = query(collection(db, 'requests'), orderBy('created_at', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Request));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'requests');
    return [];
  }
};

export const subscribeRequests = (callback: (requests: Request[]) => void) => {
  const q = query(collection(db, 'requests'), orderBy('created_at', 'desc'));
  return onSnapshot(q, (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Request)));
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, 'requests');
  });
};

export const addRequest = async (request: Omit<Request, 'id'>) => {
  try {
    await addDoc(collection(db, 'requests'), request);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'requests');
  }
};

export const updateRequest = async (id: string, data: Partial<Request>) => {
  try {
    await updateDoc(doc(db, 'requests', id), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `requests/${id}`);
  }
};

export const deleteRequest = async (id: string) => {
  try {
    await deleteDoc(doc(db, 'requests', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `requests/${id}`);
  }
};

export const getAdmins = async () => {
  try {
    const snapshot = await getDocs(collection(db, 'admins'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Admin));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'admins');
    return [];
  }
};

export const subscribeAdmins = (callback: (admins: Admin[]) => void) => {
  return onSnapshot(collection(db, 'admins'), (snapshot) => {
    callback(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Admin)));
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, 'admins');
  });
};

export const addAdmin = async (admin: Omit<Admin, 'id'>) => {
  try {
    await addDoc(collection(db, 'admins'), admin);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'admins');
  }
};

export const deleteAdmin = async (id: string) => {
  try {
    await deleteDoc(doc(db, 'admins', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${id}`);
  }
};

export const subscribeSettings = (callback: (settings: SystemSettings | null) => void) => {
  return onSnapshot(doc(db, 'settings', 'global'), (docSnap) => {
    if (docSnap.exists()) {
      callback({ id: docSnap.id, ...docSnap.data() } as SystemSettings);
    } else {
      callback(null);
    }
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, 'settings/global');
  });
};

export const saveSettings = async (settings: SystemSettings) => {
  try {
    await setDoc(doc(db, 'settings', 'global'), settings);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'settings/global');
  }
};
