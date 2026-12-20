import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import Layout from "./components/Layout";
import Activity from "./pages/Activity";
import Announcements from "./pages/Announcements";
import Billing from "./pages/Billing";
import Companies from "./pages/Companies";
import CompanyDetail from "./pages/CompanyDetail";
import Features from "./pages/Features";
import Leads from "./pages/Leads";
import Login from "./pages/Login";
import MobileApp from "./pages/MobileApp";
import Team from "./pages/Team";
import Usage from "./pages/Usage";
import Users from "./pages/Users";
import Overview from "./pages/Overview";
import { PlatformProvider, useSession } from "./store";

export default function App() {
  const session = useSession();
  if (!session.signedIn) return <Login signIn={session.signIn} />;
  return (
    <PlatformProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout signOut={session.signOut} />}>
            <Route index element={<Overview />} />
            <Route path="companies" element={<Companies />} />
            <Route path="companies/:id" element={<CompanyDetail />} />
            <Route path="billing" element={<Billing />} />
            <Route path="features" element={<Features />} />
            <Route path="users" element={<Users />} />
            <Route path="usage" element={<Usage />} />
            <Route path="leads" element={<Leads />} />
            <Route path="announcements" element={<Announcements />} />
            <Route path="app" element={<MobileApp />} />
            <Route path="team" element={<Team />} />
            <Route path="activity" element={<Activity />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster position="top-right" richColors />
    </PlatformProvider>
  );
}
