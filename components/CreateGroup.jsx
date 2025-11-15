"use client";

import { useState } from "react";
import { db } from "../lib/firebase";
import { addDoc, collection } from "firebase/firestore";

export default function CreateGroup() {
    const [title, setTitle] = useState("");
    const [msg, setMsg] = useState("");

    function generateCode() {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    async function handleCreateGroup(e) {
        e.preventDefault();
        setMsg("");

        try {
            const code = generateCode();

            await addDoc(collection(db, "groups"), {
                title,
                code,
                createdAt: Date.now(),
            });

            setMsg("Group created successfully!Go to Home");
            setTitle("");
        } catch (err) {
            console.error(err);
            setMsg("Error creating group");
        }
    }

    return (
        <form onSubmit={handleCreateGroup} style={{ display: "flex", gap: 10, flexDirection: "column", maxWidth: 400 }}>
            <input
                placeholder="Group title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
            />
            <button type="submit">Create Group</button>

            {msg && <p>{msg}</p>}
        </form>
    );
}
