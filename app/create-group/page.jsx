"use client";

import Link from "next/link";
import CreateGroup from "../../components/CreateGroup";
import { useAuth } from "../../context/AuthContext";

export default function CreateGroupPage() {
    const { user, profile } = useAuth();

    if (!user)
        return (
            <div style={{ padding: 20 }}>
                <h2>Please log in first</h2>
                <Link href="/login">Go to Login</Link>
            </div>
        );

    if (profile?.role !== "admin")
        return (
            <div style={{ padding: 20 }}>
                <h2>Access Denied</h2>
                <p>Only admins can create groups.</p>
                <Link href="/">Go Back</Link>
            </div>
        );

    return (
        <div style={{ padding: 20 }}>
            <h2>Create New Group</h2>
            <CreateGroup />
        </div>
    );
}
