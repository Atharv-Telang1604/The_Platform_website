import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/client';
import { firebaseSignUp, firebaseSignIn, firebaseSignInWithGoogle, firebaseSignOut } from '../config/firebase';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    try {
      await firebaseSignOut();
    } catch (e) {
      console.warn('Firebase signout note:', e);
    }
    localStorage.removeItem('token');
    setUser(null);
  }, []);

  const loginWithUserData = useCallback((token, userData) => {
    localStorage.setItem('token', token);
    setUser(userData);
  }, []);

  // Standard Sign Up (Name, Email, Phone, Password)
  const registerUser = async ({ name, email, phone, password }) => {
    let fbUser = { uid: `uid_${Date.now()}`, token: `token_${Date.now()}` };
    try {
      fbUser = await firebaseSignUp(email, password);
    } catch (fbErr) {
      console.warn('Firebase sign up warning (proceeding to backend Supabase register):', fbErr.message);
    }

    // Always sync user profile to backend & Supabase DB
    const res = await api.register({
      name,
      email,
      phone,
      password,
      firebaseUid: fbUser?.uid || `uid_${Date.now()}`,
      idToken: fbUser?.token || `token_${Date.now()}`,
    });

    loginWithUserData(res.token, res.user);
    return res.user;
  };

  // Standard Login (Email/Phone, Password)
  const loginUser = async ({ email, password }) => {
    let fbUser = null;
    try {
      if (email.includes('@')) {
        fbUser = await firebaseSignIn(email, password);
      }
    } catch (fbErr) {
      console.warn('Firebase sign in warning (proceeding to backend Supabase login):', fbErr.message);
    }

    const res = await api.login({
      email,
      password,
      firebaseUid: fbUser?.uid,
      idToken: fbUser?.token,
    });

    loginWithUserData(res.token, res.user);
    return res.user;
  };

  // Firebase Google Sign In
  const loginWithGoogle = async () => {
    try {
      const googleRes = await firebaseSignInWithGoogle();
      const res = await api.googleLogin({
        email: googleRes.email,
        name: googleRes.displayName || googleRes.email.split('@')[0],
        googleId: googleRes.uid,
        credential: googleRes.token,
      });
      loginWithUserData(res.token, res.user);
      return res.user;
    } catch (err) {
      throw err;
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    api.getMe()
      .then((res) => setUser(res.user))
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, [logout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login: loginWithUserData,
        registerUser,
        loginUser,
        loginWithGoogle,
        logout,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
