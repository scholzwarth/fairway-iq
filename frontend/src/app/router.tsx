import { Routes, Route } from "react-router-dom";
import { Landing } from "@/features/landing";

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
    </Routes>
  );
}
