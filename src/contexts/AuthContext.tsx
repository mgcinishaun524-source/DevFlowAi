import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<void>;
  loginSandbox: (displayName?: string, email?: string, isCreatorUser?: boolean) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          
          if (!userDoc.exists()) {
            const defaultName = firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User';
            const newUser: User = {
              uid: firebaseUser.uid,
              email: firebaseUser.email!,
              displayName: defaultName,
              photoURL: firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(defaultName)}&background=0f172a&color=06b6d4`,
              createdAt: serverTimestamp(),
            };
            await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
            setUser(newUser);
          } else {
            const data = userDoc.data() as User;
            // Merge updated display name if Firestore didn't have it yet
            if (!data.displayName && firebaseUser.displayName) {
              data.displayName = firebaseUser.displayName;
              await setDoc(doc(db, 'users', firebaseUser.uid), { displayName: firebaseUser.displayName }, { merge: true });
            }
            setUser(data);
          }
        } catch (dbError) {
          console.warn('Firestore database unreachable or permissions locked, initiating offline core:', dbError);
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email || 'operator@devflow.local',
            displayName: firebaseUser.displayName || 'Default Operator',
            photoURL: firebaseUser.photoURL,
          });
        }
      } else {
        // Check for local sandbox override session
        const storedSandboxUser = localStorage.getItem('devflow_sandbox_user');
        if (storedSandboxUser) {
          setUser(JSON.parse(storedSandboxUser));
        } else {
          setUser(null);
        }
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const loginWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUpWithEmail = async (email: string, password: string, displayName: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName });
    
    // Explicitly seed the user document in Firestore on signup to ensure instant profile data
    const newUser: User = {
      uid: userCredential.user.uid,
      email: userCredential.user.email!,
      displayName: displayName,
      photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0f172a&color=06b6d4`,
      createdAt: serverTimestamp(),
    };
    await setDoc(doc(db, 'users', userCredential.user.uid), newUser);
    setUser(newUser);
  };

  const loginSandbox = async (
    displayName = 'Chief Architect Mgcini Shaun',
    email = 'mgcinishaun524@gmail.com',
    isCreatorUser = true
  ) => {
    const sandboxUser: User = {
      uid: 'devflow-sandbox-id-999',
      email,
      displayName,
      photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=0f172a&color=06b6d4`,
    };
    
    localStorage.setItem('devflow_sandbox_user', JSON.stringify(sandboxUser));
    if (isCreatorUser) {
      localStorage.setItem('devflow_is_creator', 'true');
    } else {
      localStorage.removeItem('devflow_is_creator');
    }
    setUser(sandboxUser);
  };

  const logout = async () => {
    localStorage.removeItem('devflow_sandbox_user');
    localStorage.removeItem('devflow_is_creator');
    await signOut(auth).catch(() => {});
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, loginWithEmail, signUpWithEmail, loginSandbox, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
