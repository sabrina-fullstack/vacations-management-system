import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import About from "./pages/About";
import Vacations from "./pages/Vacations";
import AddVacation from "./pages/AddVacation";
import EditVacation from "./pages/EditVacation";
import Report from "./pages/Report";
import Recommendation from "./pages/Recommendation";
import McpQuestions from "./pages/McpQuestions";

function App() {
  return (
    <>
      <Navbar />
      <main className="page">
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/about" element={<About />} />
          <Route
            path="/vacations"
            element={
              <ProtectedRoute>
                <Vacations />
              </ProtectedRoute>
            }
          />

          <Route
            path="/vacations/new"
            element={
              <ProtectedRoute adminOnly>
                <AddVacation />
              </ProtectedRoute>
            }
          />

          <Route
            path="/vacations/:id/edit"
            element={
              <ProtectedRoute adminOnly>
                <EditVacation />
              </ProtectedRoute>
            }
          />

          <Route
            path="/report"
            element={
              <ProtectedRoute adminOnly>
                <Report />
              </ProtectedRoute>
            }
          />

          <Route
            path="/recommendation"
            element={
              <ProtectedRoute>
                <Recommendation />
              </ProtectedRoute>
            }
          />

          <Route
            path="/mcp"
            element={
              <ProtectedRoute>
                <McpQuestions />
              </ProtectedRoute>
            }
          />
        </Routes>
      </main>
    </>
  );
}

export default App;
