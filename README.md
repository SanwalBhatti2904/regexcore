# RegexCore

> **Visual Regex & Text Pattern Studio**  
> A lightweight, privacy-first regex playground built with pure HTML, CSS, and Vanilla JavaScript.

RegexCore lets you test, inspect, replace, and explore regular expressions directly in your browser. Everything runs locally on your device — **your text and patterns never leave the browser.**

**[🚀 Live Demo](https://regexcore.netlify.app)**

---

## ✨ Features

### 🎯 Regex Workspace

- **Real-time Highlighting** — Instantly visualize regex matches with alternating neon highlights.
- **Three Workspace Modes**
  - **Highlight** — Visual match overlay.
  - **Replace** — Live replacement preview with `$1`, `$2`, and `$&` backreference support.
  - **Groups** — Inspect capture groups with JSON export.

### 📚 Pattern Tools

- **Pattern Library** — 11 ready-to-use patterns for common tasks such as:
  - Emails
  - URLs
  - IPv4 addresses
  - UUIDs
  - And more
- **Quick Utilities**
  - Extract URLs
  - Extract Emails
  - Strip HTML
  - Dedupe Lines
  - Sort Lines
  - Convert `camelCase` to `snake_case`

### 💾 Local-First Experience

- **Pattern History** — Automatically stores your last 50 patterns locally.
- **Import / Export** — Move your pattern history using JSON.
- **Privacy First** — No server-side processing and no external data transmission.
- **Zero Dependencies** — No frameworks, build tools, or `npm install` required.

### 📱 Responsive Design

Designed mobile-first and optimized for everything from **320px phones to 4K displays**.

---

## 🗂️ Project Structure

```text
regexcore/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── script.js
│   ├── engine.js
│   ├── utilities.js
│   └── storage.js
├── pages/
│   ├── reference.html
│   └── about.html
└── assets/
    └── favicon.svg
```

### 📁 File Overview

| File / Folder | Purpose |
|---|---|
| `index.html` | Main application interface |
| `css/style.css` | Mobile-first dark theme and responsive styling |
| `js/script.js` | Main application orchestrator and UI logic |
| `js/engine.js` | Regex compilation and rendering engine |
| `js/utilities.js` | Quick utilities and pattern library |
| `js/storage.js` | LocalStorage history and settings |
| `pages/reference.html` | Regex reference / cheat sheet |
| `pages/about.html` | About page |
| `assets/favicon.svg` | Application icon |

---

## 🚀 Getting Started

RegexCore is a pure frontend application, so **there is no build step**.

### 1. Get the project

Clone or download this repository.

### 2. Open the application

Open `index.html` directly in any modern web browser.

### 3. Recommended development setup

For a smoother local development experience, open the project in VS Code and use the **Live Server** extension.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + Enter` | Re-evaluate pattern |
| `Ctrl + H` | Open pattern history |
| `Ctrl + Shift + C` | Copy current output |
| `Ctrl + L` | Clear input text |
| `Alt + 1` | Switch to Highlight mode |
| `Alt + 2` | Switch to Replace mode |
| `Alt + 3` | Switch to Groups mode |
| `?` | Show shortcuts modal |
| `Esc` | Close dialogs / drawer |

> **Tip:** Press `?` outside an input field to quickly view the keyboard shortcuts inside the app.

---

## 🛠️ Tech Stack

| Technology | Usage |
|---|---|
| **HTML5** | Semantic structure and ARIA accessibility |
| **CSS3** | Custom properties, Grid, Flexbox, and responsive media queries |
| **Vanilla JavaScript** | ES6+, IIFE modules, and application logic |
| **LocalStorage** | Local pattern history and settings |

**No frameworks. No build tools. No dependencies.**

---

## 🔐 Privacy

RegexCore is designed with a **local-first and privacy-focused architecture**.

Your regex patterns and test text are processed inside your browser. The application does not require a backend server for its core functionality.

---

## 📄 License

This project is open source and available under the **MIT License**.

---

<div align="center">

### RegexCore

**Build • Test • Understand Regex**

[🚀 Open Live Demo](https://regexcore.netlify.app)

</div>
