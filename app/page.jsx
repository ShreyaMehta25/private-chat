"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { db } from "../lib/firebase";
import {
    collection,
    onSnapshot,
    query,
    deleteDoc,
    doc,
    getDocs
} from "firebase/firestore";
import Link from "next/link";

export default function HomePage() {
    const { user, profile, loading } = useAuth();
    const [groups, setGroups] = useState([]);

    // Load groups
    useEffect(() => {
        const q = query(collection(db, "groups"));
        const unsub = onSnapshot(q, (snap) => {
            setGroups(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        });
        return () => unsub();
    }, []);

    if (loading) return <p>Loading...</p>;

    if (!user)
        return (
            <div style={{ padding: 20 }}>
                <h2>Welcome to Private Chat App</h2>
                <p>
                    <Link href="/login">Login</Link> or{" "}
                    <Link href="/signup">Signup</Link>
                </p>
            </div>
        );

    // DELETE GROUP FUNCTION (admin)
    async function deleteGroup(groupId) {
        const confirmDelete = confirm("Are you sure you want to delete this group?");
        if (!confirmDelete) return;

        try {
            // Delete all messages
            const messagesRef = collection(db, "groups", groupId, "messages");
            const messagesSnap = await getDocs(messagesRef);
            messagesSnap.forEach((m) => deleteDoc(m.ref));

            // Delete all members
            const membersRef = collection(db, "groups", groupId, "members");
            const membersSnap = await getDocs(membersRef);
            membersSnap.forEach((m) => deleteDoc(m.ref));

            // Delete group document
            await deleteDoc(doc(db, "groups", groupId));

            alert("Group deleted successfully!");
        } catch (error) {
            console.error("Delete error:", error);
            alert("Failed to delete group.");
        }
    }

    return (
        <div className="home-container">

            <div className="home-card">
                <h1 className="home-title">Hello, {profile?.name}</h1>
                <p className="home-role">Your Role: <span>{profile?.role}</span></p>

                {profile?.role === "admin" && (
                    <Link href="/create-group">
                        <button className="home-create-btn">Create New Group</button>
                    </Link>
                )}
            </div>

            <div className="home-groups-section">
                <h2 className="groups-title">Available Groups</h2>

                <div className="groups-list">
                    {groups.map((g) => (
                        <div key={g.id} className="group-card">
                            <div>
                                <h3>{g.title}</h3>
                                <p>Code: {g.code}</p>
                            </div>

                            <div className="group-card-actions">
                                <Link href={`/group/${g.id}`} className="group-open-btn">
                                    Open
                                </Link>

                                {profile?.role === "admin" && (
                                    <button
                                        className="group-delete-btn"
                                        onClick={() => deleteGroup(g.id)}
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
