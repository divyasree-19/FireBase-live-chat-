# Firebase Live Chat

A real-time group chat built with **React**, **TypeScript** and **Firebase**. Messages appear instantly in every open browser, and the app can receive **push notifications** through Firebase Cloud Messaging.

There's no custom backend: Firebase stores the messages and delivers the notifications.

## Features

- **Real-time messaging** with the Firebase Realtime Database. No refreshing or polling.
- **Chat bubbles:** the person you're sending as is on the right, and everyone else is on the left with their name, avatar and message time.
- **"Send as" switcher** for typing as several people from one browser, which is handy for testing. Older messages without a sender show as *Anonymous*.
- **Push notifications:** a toast while the tab is open, and a system notification when it's in the background.
- **Error messages** when a message can't be loaded or sent, for example because of database rules.

## Tech stack

| Part          | Tool                                          |
| ------------- | --------------------------------------------- |
| UI            | React 19, TypeScript, Ant Design              |
| Build tool    | Vite                                          |
| Database      | Firebase Realtime Database                    |
| Notifications | Firebase Cloud Messaging, react-hot-toast     |

## Project structure

```
├── public/
│   └── firebase-messaging-sw.js   # Service worker: shows notifications in the background
├── src/
│   ├── Firebase/firebase.ts       # Firebase setup, notification permission and token
│   ├── components/
│   │   ├── Chat.tsx               # Chat screen: live listener, sending, "Send as" profiles
│   │   └── Chat.css               # Chat styles
│   ├── App.tsx                    # Shows notification toasts and renders the chat
│   └── main.tsx                   # Entry point
├── database.rules.json            # Realtime Database security rules
├── firebase.json                  # Firebase CLI config
└── .firebaserc                    # Default Firebase project
```

## How it works

1. When you send a message, `push()` writes `{ text, createdAt, senderId, senderName }` to `chats/global/messages` in the Realtime Database.
2. Every open browser listens to that path with `onValue()`. Firebase sends each change to all of them, and React re-renders the list.
3. The "Send as" profiles are stored in the browser's `localStorage`. A message goes on the right when its `senderId` matches the selected profile.

## Getting started

### Requirements

- Node.js 20 or newer
- A Firebase project with **Realtime Database** and **Cloud Messaging** turned on

### 1. Install dependencies

```bash
npm install
```

### 2. Connect your Firebase project

The Firebase config is in `src/Firebase/firebase.ts` and `public/firebase-messaging-sw.js`. To use your own project, replace the `firebaseConfig` values, the `databaseURL` and the VAPID key in both files, and update the project ID in `.firebaserc`.

### 3. Publish the database rules

The database refuses all reads and writes until rules allow it. Publish the rules in `database.rules.json` in one of two ways:

- **Firebase Console:** go to Realtime Database → Rules, paste the rules in and click **Publish**.
- **Firebase CLI:**
  ```bash
  npm install -g firebase-tools
  firebase login
  firebase deploy --only database
  ```

### 4. Run the app

```bash
npm run dev
```

Open the URL Vite prints, usually http://localhost:5173.

To see two people chatting, open the app in a normal window and in an incognito window, or switch people with the **Send as** dropdown.

## Testing push notifications

1. Open the app and allow notifications.
2. Copy the device token printed in the browser console.
3. In the Firebase Console, go to **Messaging → Create campaign → Send test message** and paste the token.

## Scripts

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the dev server                 |
| `npm run build`   | Type-check and build for production  |
| `npm run preview` | Preview the production build         |
| `npm run lint`    | Run ESLint                           |

## Limitations

- **No login.** The database rules let anyone read and write the chat, and the people in "Send as" are only labels. Add Firebase Authentication and stricter rules before you use this for real.
- **Chat messages don't send push notifications.** That needs a backend, such as a Cloud Function that sends a notification whenever a message is added.
