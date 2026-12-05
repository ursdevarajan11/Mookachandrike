# 🌺 ಮೂಕಚಂದ್ರಿಕೆ – ಜ್ಞಾನಪೀಠ (Mookachandrike – Jnanapeetha)

> *"ಜ್ಞಾನದ ದೀಪ ಬೆಳಗಿಸೋಣ; ಕನ್ನಡದ ಕಂಪನ್ನು ಎಲ್ಲೆಡೆ ಹರಡೋಣ!"* 🌼

**🌐 Live Demo:** [https://mookachandrike.netlify.app](https://mookachandrike.netlify.app)

A Kannada literary community web application built with **React 19**, **Vite**, and **React Router**. Designed as a digital home for Kannada literature enthusiasts, the platform brings together community writings, cultural activities, photo galleries, member accounts, and an administrative management interface—all tailored for Kannada readers and writers.

---

## ✨ Features

### Public & Member Experience
- **ಮುಖಪುಟ (Home):** Community introduction, welcome message, and highlights.
- **ಸಾಹಿತ್ಯ ಮತ್ತು ಬರಹಗಳು (Writings):** Browse community literary pieces and submit writings with file attachment support.
- **ನಮ್ಮ ಚಟುವಟಿಕೆಗಳು (Activities):** Literary programs, competitions, and Kannada celebrations.
- **ಚಿತ್ರಸಂಪುಟ (Gallery):** Community memories, posters, and photographs.
- **ಸಂಪರ್ಕಿಸಿ (Contact):** Community contact details and inquiry access.
- **ಸದಸ್ಯರ ಖಾತೆ (Member Pages & Protected Routes):** Member-only views protected through client-side route guards and authentication context.

### Admin Experience
- **ನಿರ್ವಾಹಕರ ಪುಟ (Admin Dashboard):** Dedicated administrative routes and management views for overseeing community content, submissions, and notifications.

---

## 🛠️ Tech Stack

- **Framework:** React 19
- **Build Tool:** Vite
- **Routing:** React Router
- **State Management:** React Context API (`AuthContext`, `DataContext`)
- **Client-Side Storage:** Browser Storage & IndexedDB (for writing attachments)
- **Deployment:** Netlify
- **Language & Typography:** Kannada Unicode support

---

## 📁 Architecture & Key Files

| File | Responsibility |
| :--- | :--- |
| `package.json` | Project dependencies and npm scripts (`dev`, `lint`, `build`) |
| `App.jsx` | Application router connecting public pages, member-protected routes, admin routes, and shared context providers |
| `PublicPages.jsx` | Homepage, writings, activities, gallery, contact, and member-facing pages |
| `AdminPages.jsx` | Admin dashboard and community content management pages |
| `AuthContext.jsx` | Member and admin authentication state and login/logout logic |
| `DataContext.jsx` | Centralized management of site content and user notifications |
| `writingAttachmentStore.js` | IndexedDB wrapper for storing and retrieving writing attachments |
| `initialKannadaData.js` | Seeded initial Kannada content and demo account data |

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- npm

### Run Locally

```bash
# 1. Clone the repository
git clone [https://github.com/](https://github.com/)<your-github-username>/Mookachandrike.git

# 2. Navigate into the project folder
cd Mookachandrike

# 3. Install dependencies
npm install

# 4. Start the Vite development server
npm run dev
```

### Validation & Production Build

```bash
# Run ESLint checks
npm run lint

# Build for production
npm run build
```

---

## ⚠️ Important Notes & Current Limitations

This repository currently runs as a **frontend browser-only prototype/demo**:

1. **Local-Only Persistence:** Accounts, content, and notifications are stored locally in the browser (with writing attachments saved in **IndexedDB**). Data does not sync across different users, browsers, or devices.
2. **Admin Access on a Fresh Browser:** The seeded data in `initialKannadaData.js` currently includes a demo member account but **no default admin account**. Both admin login and recovery expect an existing admin record in browser storage, and the login screen does not currently include an admin registration flow.
3. **Security Notice:** Authentication checks, recovery flows, and demo credentials currently live in frontend source code. **Do not use the demo credentials or this client-only setup to protect real private data in a live deployment.**
4. **Testing:** `npm run lint` and `npm run build` pass cleanly; automated unit and end-to-end test suites have not been added yet.

---

## 🗺️ Roadmap for Live Deployment

- [ ] Integrate a real backend and database (such as Firebase Auth + Firestore or Supabase) for multi-user synchronization.
- [ ] Enforce server-side role-based access control (RBAC) for admin routes and moderation actions.
- [ ] Move all credentials and configuration keys to environment variables (`.env`) and remove hardcoded demo passwords.
- [ ] Add automated tests (Vitest / React Testing Library) for authentication, routing, and IndexedDB storage.

---

## 📬 Contact & Community

- **Live Website:** [https://mookachandrike.netlify.app](https://mookachandrike.netlify.app)
- **Email:** `mookachandrike@gmail.com`

---

*ಇಂತಿ ನಿಮ್ಮ, **ಮೂಕಚಂದ್ರಿಕೆ – ಜ್ಞಾನಪೀಠ*** ❤️
