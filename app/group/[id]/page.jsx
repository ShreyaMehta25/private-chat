"use client";

import React from "react";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../../context/AuthContext";
import {
    doc,
    getDoc,
    collection,
    setDoc,
    getDocs,
    addDoc,
    query,
    orderBy,
    onSnapshot,
} from "firebase/firestore";
import { db } from "../../../lib/firebase";

export default function GroupChatPage({ params }) {
    // ✅ unwrap async params
    const resolvedParams = React.use(params);
    const { id } = resolvedParams;
    const { user, loading } = useAuth();

    const [group, setGroup] = useState(null);
    const [alias, setAlias] = useState(null);
    const [messages, setMessages] = useState([]);
    const [text, setText] = useState("");

    const bottomRef = useRef();
    const router = useRouter();

    // Load group info
    useEffect(() => {
        async function loadGroup() {
            const gRef = doc(db, "groups", id);
            const gSnap = await getDoc(gRef);

            if (!gSnap.exists()) {
                alert("Group not found");
                router.push("/");
                return;
            }

            setGroup({ id, ...gSnap.data() });
        }

        loadGroup();
    }, [id, router]);

    // Add user to group members if new + assign alias
    useEffect(() => {
        if (!user) return;

        async function joinGroup() {
            const memberRef = doc(db, "groups", id, "members", user.uid);
            const mSnap = await getDoc(memberRef);

            // If user is new → assign alias
            if (!mSnap.exists()) {
                const allMembers = await getDocs(collection(db, "groups", id, "members"));
                const nextNum = allMembers.size + 1;

                await setDoc(memberRef, {
                    alias: `Member ${nextNum}`,
                    joinedAt: Date.now(),
                });

                setAlias(`Member ${nextNum}`);
            } else {
                setAlias(mSnap.data().alias);
            }
        }

        joinGroup();
    }, [user, id]);

    // Load messages live
    useEffect(() => {
        const q = query(
            collection(db, "groups", id, "messages"),
            orderBy("createdAt", "asc")
        );

        const unsub = onSnapshot(q, (snap) => {
            setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() })));

            setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
        });

        return () => unsub();
    }, [id]);

    if (loading || !group) return <p>Loading...</p>;
    if (!user) return <p>Please login</p>;

    // Send message
    async function sendMessage(e) {
        e.preventDefault();
        if (!text.trim()) return;

        await addDoc(collection(db, "groups", id, "messages"), {
            text: text.trim(),
            alias: alias || "Member",
            uid: user.uid,
            createdAt: Date.now(),
        });

        setText("");
    }

    return (
        <div className="chat-wrapper">

            <h2 className="chat-header">{group.title}</h2>
            <p className="chat-subtitle">Group Code: {group.code}</p>

            <div className="chat-box">
                {messages.map((m) => (
                    <div key={m.id} className="mb-10">
                        <div className="chat-meta">
                            {m.alias} — {new Date(m.createdAt).toLocaleString()}
                        </div>

                        <div className={`chat-message ${m.uid === user.uid ? "me" : "other"}`}>
                            {m.text}
                        </div>
                    </div>
                ))}

                <div ref={bottomRef} />
            </div>

            <form onSubmit={sendMessage} className="chat-input-row">
                <input
                    placeholder="Type your message..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                />
                <button type="submit">Send</button>
            </form>
        </div>
    );
}
