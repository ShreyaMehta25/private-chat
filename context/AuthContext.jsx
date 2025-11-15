"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../lib/firebase";
import {
    onAuthStateChanged,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    // Firebase listener
    useEffect(() => {
        const unsub = onAuthStateChanged(auth, async (u) => {
            setUser(u);

            if (u) {
                const userDoc = await getDoc(doc(db, "users", u.uid));
                if (userDoc.exists()) {
                    setProfile(userDoc.data());
                } else {
                    await setDoc(doc(db, "users", u.uid), {
                        name: u.displayName || "",
                        email: u.email,
                        role: "user",
                        createdAt: Date.now(),
                    });
                    setProfile({
                        name: u.displayName || "",
                        email: u.email,
                        role: "user",
                    });
                }
            } else {
                setProfile(null);
            }

            setLoading(false);
        });

        return () => unsub();
    }, []);

    // signup
    async function signup({ name, email, password }) {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(res.user, { displayName: name });

        await setDoc(doc(db, "users", res.user.uid), {
            name,
            email,
            role: "user",
            createdAt: Date.now(),
        });
    }

    // login
    async function login({ email, password }) {
        return await signInWithEmailAndPassword(auth, email, password);
    }

    // logout
    function logout() {
        return signOut(auth);
    }

    return (
        <AuthContext.Provider value={{ user, profile, loading, signup, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
