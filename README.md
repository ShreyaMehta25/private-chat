Private Group Chat Application

A secure real-time group chat system built using Next.js (App Router) and Firebase.
The application supports anonymous group chats, admin-controlled group creation and deletion, and real-time messaging using Firestore.

This README includes complete instructions for teachers/evaluators to set up Firebase and run the project.

Features
Authentication

Email/Password login and signup using Firebase Authentication.

User profiles stored in Firestore.

Role-based access (user, admin).

Group Chat

Real-time chat using Firestore onSnapshot.

Anonymous aliasing inside groups (Member 1, Member 2, etc.).

Auto-scroll to latest message.

Timestamped messages.

## Role-Based Permissions

Admin:

Create groups

Delete groups

## Open groups and chat

User:

View available groups

## Join and chat inside groups

Admin Tools

Create new groups.

Delete existing groups including all subcollections (messages and members).

UI and Experience

Clean and responsive design.

Chat bubbles with contrasting colors.

Group list displayed in card layout.

Sticky navbar with essential options only.

Technologies Used

Next.js (App Router)

Firebase Authentication

Firebase Firestore

Realtime Firestore subscriptions

## Custom CSS styling

Project Structure
private-chat/
│
├── app/
│ ├── layout.tsx
│ ├── page.jsx
│ ├── login/page.jsx
│ ├── signup/page.jsx
│ ├── create-group/page.jsx
│ └── group/[id]/page.jsx
│
├── components/
│ └── Navbar.jsx
│
├── context/
│ └── AuthContext.jsx
│
├── lib/
│ └── firebase.js
│
├── public/
│
├── globals.css
├── .gitignore
├── package.json
└── README.md

---

Important Information for Evaluators

This project requires Firebase setup to run.
Environment variables and Firebase configuration are not included in the repository.

Please follow the setup steps below before running the project.

Firebase Setup (Required for Running the Project)

1. Create a Firebase Project

Go to https://console.firebase.google.com

Create a new project. Google Analytics is optional.

2. Enable Authentication

Navigate to:
Build → Authentication → Sign-in Method

Enable:

Email/Password

3. Enable Firestore Database

Navigate to:
Build → Firestore Database → Create Database

Choose:

Start in test mode

Default region

4. Register a Web App and Copy Config

In Firebase console:
Project Settings → Your Apps → Web App

Copy the Firebase configuration fields:

apiKey
authDomain
projectId
storageBucket
messagingSenderId
appId

5. Create .env.local

In the project root, create a file named .env.local.

Paste the config values:

NEXT_PUBLIC_FIREBASE_API_KEY=your_value
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_value
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_value
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_value
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_value
NEXT_PUBLIC_FIREBASE_APP_ID=your_value

This file is ignored by Git and must be created manually.

6. Set Firestore Security Rules

Navigate to:
Firestore Database→ Rules

Replace all rules with:

rules_version = '2';

service cloud.firestore {
match /databases/{database}/documents {

    // Users collection (profile)
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }

    // Groups collection
    match /groups/{groupId} {

      // Anyone logged in can read groups
      allow read: if request.auth != null;

      // Only admins can create or delete groups
      allow write: if request.auth != null &&
                   get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == "admin";

      // Messages inside group
      match /messages/{msgId} {
        allow read: if request.auth != null;
        allow write: if request.auth != null; // any member can send msg
      }

      // Members subcollection
      match /members/{memberId} {
        allow read: if request.auth != null;
        allow write: if request.auth != null; // joining group allowed
      }
    }

}
}

7. Promote a User to Admin (Compulsory)

Start the app.

Sign up with any email.

Go to Firestore → users collection.

Open the user document.

Change the value of role:

role: "admin"

This allows the admin user to create and delete groups.

Running the Project
Install dependencies:
npm install

Start development server:
npm run dev

App will run at:

http://localhost:3000

Testing Instructions
Test real-time chat:

Open the app in a normal browser window → User A.

Open in Incognito window → User B.

Login with two different accounts.

Both users join the same group.

Messages appear instantly for both users.

Test admin controls:

Admin sees a "Create Group" button on the Home page.

Admin sees a "Delete" button on each group.

Deleting a group removes:

group document

messages subcollection

members subcollection

Notes for Assessment

Environment variables are intentionally excluded and must be set up manually.

The application relies entirely on Firebase for authentication and database operations.

The project showcases integration with Firebase, real-time Firestore listeners, and role-based access control.

The design is intentionally simple and professional for clarity.
![Preview](image.png)
![Preview1](image-1.png)
