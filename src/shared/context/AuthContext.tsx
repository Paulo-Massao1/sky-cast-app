/*
 * Author: Noah Stelmack
 * Date: December 5, 2026
 * Time Spent Creating: Way too long, I need more coffee
 * Description: This is the custom AuthContext and hook that can be used anywhere in the app to access authentication state and functionality
 *              Through the use of AuthProvider component. Prevents us from re-writing supabase calls everything for Auth.
 */

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../config/supabase";

type AuthContextType = {
  session: Session | null;
  user: User | null;
  guest: boolean;
  loading: boolean;
  continueAsGuest: () => void;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

//This is the component that you can use to wrap the rootlayout
//It is in charge of holding the authentication state
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [guest, setGuest] = useState(false);
  const [loading, setLoading] = useState(true);

    //This useEffect will listen for authentication changes
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);

      if (nextSession !== null) {
        setGuest(false);
      } else {
        setGuest(false);
      }

      setLoading(false);
    });

    //Grabs a supabase session
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.log("Session error:", error.message);
      }

      setSession(data.session);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  //Simple guest functionality to bypass auth
  const continueAsGuest = () => {
    setGuest(true);
  };

  //Signs out, and clears guest access
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.log("Sign out error:", error.message);
      return;
    }

    setSession(null);
    setGuest(false);
  };

  const value: AuthContextType = {
    session,
    user: session?.user ?? null,
    guest,
    loading,
    continueAsGuest,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

//THIS IS THE HOOK! USE IT WISELY!
export function useAuth() {
    const context = useContext(AuthContext);

    //must be inside the AuthProvider component to work. The whole damn app is wrapped by it in the RootLayout, so that should not be an issue
    if (context === undefined) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    return context;
}