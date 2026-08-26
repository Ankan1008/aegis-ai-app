import { useEffect, useState, type ReactElement } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuthStore } from "./store/authStore";
import { LoginPage } from "./components/auth/LoginPage";
import { SignupPage } from "./components/auth/SignupPage";
import { Sidebar } from "./components/layout/Sidebar";
import { ChatView } from "./components/chat/ChatView";
import { Modal } from "./components/ui/Modal";
import { SettingsPanel } from "./components/settings/SettingsPanel";
import { ShieldMark } from "./components/icons/ShieldMark";

function SplashScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-ink-950">
      <ShieldMark className="h-8 w-8 animate-pulse text-brass" />
    </div>
  );
}

function ProtectedRoute({ children }: { children: ReactElement }) {
  const status = useAuthStore((s) => s.status);
  if (status === "idle" || status === "loading") return <SplashScreen />;
  if (status === "unauthenticated") return <Navigate to="/login" replace />;
  return children;
}

function GuestRoute({ children }: { children: ReactElement }) {
  const status = useAuthStore((s) => s.status);
  if (status === "authenticated") return <Navigate to="/" replace />;
  return children;
}

function MainLayout() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  return (
    <div className="flex h-screen overflow-hidden bg-ink-950">
      <Sidebar onOpenSettings={() => setSettingsOpen(true)} />
      <ChatView />
      <Modal open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Settings">
        <SettingsPanel />
      </Modal>
    </div>
  );
}

export default function App() {
  const bootstrap = useAuthStore((s) => s.bootstrap);

  useEffect(() => {
    void bootstrap();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Routes>
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <GuestRoute>
            <SignupPage />
          </GuestRoute>
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
