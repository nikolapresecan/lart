import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

import {
  getIdTokenResult,
  onIdTokenChanged,
  reload,
} from 'firebase/auth';

import { auth } from '../firebase/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState({
    user: null,
    isAdmin: false,
    loading: true,
  });

  useEffect(() => {
    let active = true;
    let requestId = 0;

    const unsubscribe = onIdTokenChanged(
      auth,
      async (user) => {
        const currentRequest = ++requestId;

        if (!user) {
          if (active && currentRequest === requestId) {
            setSession({
              user: null,
              isAdmin: false,
              loading: false,
            });
          }

          return;
        }

        setSession({
          user: null,
          isAdmin: false,
          loading: true,
        });

        try {
          const result = await getIdTokenResult(user);

          if (
            active &&
            currentRequest === requestId &&
            auth.currentUser?.uid === user.uid
          ) {
            setSession({
              user,
              isAdmin:
                user.emailVerified === true &&
                result.claims.admin === true,
              loading: false,
            });
          }
        } catch {
          if (
            active &&
            currentRequest === requestId
          ) {
            setSession({
              user: null,
              isAdmin: false,
              loading: false,
            });
          }
        }
      }
    );

    return () => {
      active = false;
      requestId += 1;
      unsubscribe();
    };
  }, []);

  const refreshSession = useCallback(async () => {
    const user = auth.currentUser;

    if (!user) {
      setSession({
        user: null,
        isAdmin: false,
        loading: false,
      });

      return false;
    }

    try {
      await reload(user);

      const result = await getIdTokenResult(
        user,
        true
      );

      if (auth.currentUser?.uid !== user.uid) {
        return false;
      }

      const isAdmin =
        user.emailVerified === true &&
        result.claims.admin === true;

      setSession({
        user,
        isAdmin,
        loading: false,
      });

      return isAdmin;
    } catch {
      if (auth.currentUser?.uid === user.uid) {
        setSession({
          user,
          isAdmin: false,
          loading: false,
        });
      }

      return false;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...session,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    );
  }

  return context;
}