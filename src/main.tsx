import { enableMapSet } from "immer";
enableMapSet();
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createBrowserRouter,
  RouterProvider,
} from "react-router-dom";
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import '@/index.css'
import { HomePage } from '@/pages/HomePage'
import { Layout } from "@/pages/Layout";
import { PartiesPage } from "@/pages/PartiesPage";
import { SitesPage } from "@/pages/SitesPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { BusinessTodosPage } from "@/pages/BusinessTodosPage";
import { PersonalTodosPage } from "@/pages/PersonalTodosPage";
import { HabitTrackerPage } from "@/pages/HabitTrackerPage";
import { ExpensesPage } from "@/pages/ExpensesPage";
import { PaymentsReceivedPage } from "@/pages/PaymentsReceivedPage";
import { LabourPage } from "@/pages/LabourPage";
import { WorkProgressPage } from "@/pages/WorkProgressPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { AiChatPage } from "@/pages/AiChatPage";
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <RouteErrorBoundary />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "parties", element: <PartiesPage /> },
      { path: "sites", element: <SitesPage /> },
      { path: "business-todos", element: <BusinessTodosPage /> },
      { path: "personal-todos", element: <PersonalTodosPage /> },
      { path: "habit-tracker", element: <HabitTrackerPage /> },
      { path: "expenses", element: <ExpensesPage /> },
      { path: "payments-received", element: <PaymentsReceivedPage /> },
      { path: "labour", element: <LabourPage /> },
      { path: "work-progress", element: <WorkProgressPage /> },
      { path: "settings", element: <SettingsPage /> },
      { path: "ai-chat", element: <AiChatPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
// Do not touch this code
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  </StrictMode>,
)