
import { useState, useEffect, useCallback } from 'react';

export interface UserProfile {
  name: string;
  email: string;
  picture: string;
}

declare global {
  interface Window {
    google: any;
  }
}

export const useAuth = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load user from local storage on mount to persist session
  useEffect(() => {
    const storedUser = localStorage.getItem('auth_user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to parse user", e);
      }
    }
    setIsLoading(false);
  }, []);

  const handleLogin = useCallback((userProfile: UserProfile) => {
    setUser(userProfile);
    localStorage.setItem('auth_user', JSON.stringify(userProfile));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem('auth_user');
    if (window.google?.accounts?.id) {
      try {
        window.google.accounts.id.disableAutoSelect();
      } catch (e) {
        // Ignore error if Google SDK isn't loaded
      }
    }
  }, []);

  // Function to trigger simulation login manually (Fallback)
  const loginAsGuest = useCallback(() => {
     handleLogin({
        name: "Demo User",
        email: "demo@example.com",
        picture: "https://lh3.googleusercontent.com/a/ACg8ocIq8d-sWcae_qW5rW87-l=s96-c"
      });
  }, [handleLogin]);

  const initGoogleAuth = useCallback((buttonElementId: string) => {
    const CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;
    
    // If no client ID, we don't init the Google SDK button. 
    // The UI will rely on the fallback button calling 'loginAsGuest'.
    if (!CLIENT_ID) return;

    const initializeGsi = () => {
      if (!window.google || !window.google.accounts) return;
      
      try {
        window.google.accounts.id.initialize({
            client_id: CLIENT_ID,
            callback: (response: any) => {
            try {
                const payload = JSON.parse(atob(response.credential.split('.')[1]));
                handleLogin({
                name: payload.name,
                email: payload.email,
                picture: payload.picture
                });
            } catch (error) {
                console.error("Auth Error:", error);
            }
            }
        });

        window.google.accounts.id.renderButton(
            document.getElementById(buttonElementId),
            { theme: "outline", size: "large", width: "100%", shape: "pill" }
        );
      } catch (e) {
        console.error("Google Sign In Init Error", e);
      }
    };

    // Retry mechanism for script loading in case it's not ready yet
    if (window.google && window.google.accounts) {
        initializeGsi();
    } else {
        const intervalId = setInterval(() => {
            if (window.google && window.google.accounts) {
                initializeGsi();
                clearInterval(intervalId);
            }
        }, 100);
        // Timeout after 3 seconds to stop checking
        setTimeout(() => clearInterval(intervalId), 3000);
    }

  }, [handleLogin]);

  return {
    user,
    isLoading,
    logout,
    initGoogleAuth,
    loginAsGuest
  };
};
