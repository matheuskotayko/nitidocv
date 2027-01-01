import { Routes, Route, Navigate } from "react-router";
import HomePage from "@/features/home/HomePage";
import PrivacyPage from "@/features/home/PrivacyPage";
import EditorPage from "@/features/editor/EditorPage";
import { useScrollToTop } from "./useScrollToTop";

export default function App() {
  useScrollToTop();
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/editor" element={<EditorPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />
      <Route path="*" element={<Navigate to="/editor" replace />} />
    </Routes>
  );
}
