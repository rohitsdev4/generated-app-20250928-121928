# BizFlow: Small Business Management System

BizFlow is a comprehensive, visually stunning, and minimalist web application designed to be the all-in-one management toolkit for small businesses. It runs on Cloudflare's edge network, ensuring lightning-fast performance worldwide. The system integrates modules for task management (business and personal to-do lists), habit tracking, financial oversight (expense and payment tracking), operational management (labor and site tracking), client/vendor relations (parties), and real-time work progress monitoring. All data culminates in a beautiful and insightful analysis dashboard, providing a clear overview of the business's health and productivity. The user experience is designed to be intuitive, clean, and delightful, transforming complex business management into a simple and elegant process.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/rohitsdev4/generated-app-20250928-121928)

## ✨ Key Features

- **Analysis Dashboard**: A central hub with key performance indicators, financial summaries, and task overviews.
- **Parties Management**: A CRM-like module to manage clients, vendors, and suppliers.
- **Site Tracking**: Manage different work locations or project sites.
- **Dual To-Do Lists**: Separate, comprehensive to-do lists for business and personal tasks.
- **Habit Tracker**: A tool to build and track daily habits for improved productivity.
- **Financial Tracking**: Log and categorize business expenses and received payments.
- **Operations Management**: Manage laborers and track work progress across projects.
- **Visually Stunning UI**: A clean, minimalist, and modern interface built for a delightful user experience.
- **Edge Performance**: Built on Cloudflare Workers for a globally fast and responsive application.

## 🚀 Technology Stack

- **Frontend**: React, Vite, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui, Radix UI
- **Backend**: Hono on Cloudflare Workers
- **State Management**: Zustand (Client-side), React Query (Server-state)
- **Data Persistence**: Cloudflare Durable Objects
- **Routing**: React Router
- **Forms**: React Hook Form with Zod for validation
- **Charts & Visualization**: Recharts
- **Animations**: Framer Motion
- **Icons**: Lucide React

## 🏁 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

- [Bun](https://bun.sh/) installed on your machine.
- A [Cloudflare account](https://dash.cloudflare.com/sign-up).
- The [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/install-and-update/) authenticated with your Cloudflare account.

### Installation

1.  **Clone the repository:**
    ```sh
    git clone https://github.com/your-username/bizflow.git
    ```
2.  **Navigate to the project directory:**
    ```sh
    cd bizflow
    ```
3.  **Install dependencies:**
    ```sh
    bun install
    ```

## 💻 Local Development

To run the application locally, which starts both the Vite frontend development server and a local `workerd` instance for the backend, use the following command:

```sh
bun dev
```

The application will be available at `http://localhost:3000` (or another port if 3000 is in use).

## 📂 Project Structure

The project is organized into three main directories:

-   `src/`: Contains the frontend React application, including pages, components, hooks, and utility functions.
-   `worker/`: Contains the backend Hono application that runs on Cloudflare Workers, including API routes and entity definitions for the Durable Object.
-   `shared/`: Contains TypeScript types and interfaces that are shared between the frontend and the backend to ensure end-to-end type safety.

## ☁️ Deployment

This project is designed for seamless deployment to the Cloudflare network.

1.  **Build the application:**
    The deployment script handles the build process automatically.

2.  **Deploy to Cloudflare:**
    Run the following command to deploy your application using Wrangler:
    ```sh
    bun deploy
    ```

This command will build the frontend assets, bundle the worker code, and deploy everything to your Cloudflare account.

Alternatively, you can deploy your own version of this project with a single click:

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/rohitsdev4/generated-app-20250928-121928)

## 🤝 Contributing

Contributions are welcome! If you have suggestions for improving the application, please feel free to open an issue or submit a pull request.

1.  Fork the Project
2.  Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3.  Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4.  Push to the Branch (`git push origin feature/AmazingFeature`)
5.  Open a Pull Request

## 📄 License

This project is licensed under the MIT License. See the `LICENSE` file for details.