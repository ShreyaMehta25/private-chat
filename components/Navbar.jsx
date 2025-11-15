"use client";

import Link from "next/link";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();

    return (
        <nav className="navbar">
            <div className="navbar-left">
                <Link href="/" className="nav-logo">PrivateChat</Link>
                {user && <Link href="/" className="nav-link">Home</Link>}
            </div>

            <div className="navbar-right">
                {user ? (
                    <button onClick={logout} className="logout-btn">Logout</button>
                ) : (
                    <>
                        <Link href="/login" className="nav-link">Login</Link>
                        <Link href="/signup" className="nav-link">Signup</Link>
                    </>
                )}
            </div>
        </nav>
    );
}
