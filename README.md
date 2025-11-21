# User Management System

A professional React application developed as **Assignment 2** to demonstrate advanced React hooks, efficient data fetching patterns, and responsive UI design. This project acts as a dashboard for managing users and viewing their associated posts.

## 🚀 Features

*   **User List**: Fetches and displays a list of users from the API.
*   **Search & Filter**: Real-time search functionality with **debouncing** to filter users by name or email efficiently.
*   **Detailed View**: Interactive user selection to view full profile details (Address, Company, Website).
*   **Posts Fetching**: Automatically fetches user posts upon selection.
*   **Responsive Design**: Fully responsive layout with a collapsible sidebar for mobile devices.
*   **Loading States**: Elegant loading spinners and skeleton screens for a polished user experience.
*   **Error Handling**: Robust error management with retry capabilities.

## 🛠️ Technical Highlights

This project fulfills specific technical requirements involving `useEffect` and data management:

1.  **Data Fetching on Mount**: Uses `useEffect` to load the initial user list from the [JSONPlaceholder API](https://jsonplaceholder.typicode.com/).
2.  **Debounced Search**: Implements a `useEffect` hook with a timer to handle search filtering, reducing unnecessary state updates during typing.
3.  **AbortController Pattern**: Uses `useEffect` with `AbortController` to handle race conditions when fetching posts. If a user quickly switches between profiles, pending requests are cancelled to ensure data integrity.

## 📦 Tech Stack

*   **Framework**: React 19
*   **Language**: TypeScript
*   **Styling**: Tailwind CSS
*   **Build Tool**: (Compatible with Vite/CRA environments)

## 📂 Project Structure

```
src/
├── components/
│   ├── PostCard.tsx       # Displays individual post content
│   ├── Spinner.tsx        # Reusable loading indicator
│   ├── UserCard.tsx       # Summary card for the user list
│   ├── UserManagement.tsx # Main container logic & UI
├── services/
│   └── api.ts             # API calls and data transformation
├── App.tsx                # Root application component
├── types.ts               # TypeScript interfaces
└── index.tsx              # Entry point
```

## 💻 How to Run

1.  **Clone the repository**
    ```bash
    git clone <repository-url>
    ```

2.  **Install dependencies**
    ```bash
    npm install
    ```

3.  **Start the development server**
    ```bash
    npm start
    ```

## 📝 APIs Used

*   **Users**: `https://jsonplaceholder.typicode.com/users`
*   **Posts**: `https://jsonplaceholder.typicode.com/users/{id}/posts`

## 👤 Author

[Your Name]