import { Routes, Route } from "react-router-dom";
import { SessionContext, useSessionState } from "./hooks/useSessionStore";
import Navbar from "./components/Navbar";
import Landing from "./pages/Landing";
import SessionSetup from "./pages/SessionSetup";
import Results from "./pages/Results";

export default function App() {
  const store = useSessionState();
  return (
    <SessionContext.Provider value={store}>
      <Navbar />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/setup" element={<SessionSetup />} />
        <Route path="/results" element={<Results />} />
      </Routes>
    </SessionContext.Provider>
  );
}
