import { lazy, Suspense, useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import LoadingPage from "./components/LoadingPage";

// ✅ Toastify imports
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Lazy imports
const ConnectToPlay = lazy(() => import("./pages/ConnectToPlay"));
const BakaLanding = lazy(() => import("./pages/BakaLanding"));
const ConnectWalletName = lazy(() => import("./pages/ConnectWalletName"));
const BribesPage = lazy(() => import("./pages/BribesPage"));
const BribeProfile = lazy(() => import("./pages/BribeProfile"));
const BakaPhase2 = lazy(() => import("./pages/BakaPhase2"));
const NicknameModal = lazy(() => import("./components/NicknameModal"));
const Carousel = lazy(() => import("./components/Crousel"));
const BattleGround = lazy(() => import("./pages/BattleGround"));
const BattleModal = lazy(() => import("./components/BattleModal"));
const SubmissionPages = lazy(() => import("./pages/SubmissionPages"));

// Route transition loader
function RouteTransitionHandler({ children, setIsLoading }) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const [previousLocation, setPreviousLocation] = useState(location);

  useEffect(() => {
    if (navigationType === "PUSH" || navigationType === "REPLACE") {
      setIsLoading(true);

      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 1000 + Math.random() * 1000);

      return () => clearTimeout(timer);
    } else {
      setIsLoading(false);
    }

    setPreviousLocation(location);
  }, [location, navigationType, setIsLoading]);

  return children;
}

// Main App
export default function App() {
  const [isLoading, setIsLoading] = useState(false);

  return (
    <Router>
      <AuthProvider>
        <LoadingPage isLoading={isLoading} />

        <Suspense fallback={<LoadingPage isLoading={isLoading} />}>
          <RouteTransitionHandler setIsLoading={setIsLoading}>
            <Routes>
              <Route path="/" element={<ConnectToPlay />} />
              <Route path="/landing" element={<BakaLanding />} />
              <Route path="/connect-wallet" element={<ConnectWalletName />} />

              <Route
                path="/bribes"
                element={
                  <ProtectedRoute>
                    <BribesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/manage-bribes"
                element={
                  <ProtectedRoute>
                    <BribeProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/phase-2"
                element={
                  <ProtectedRoute>
                    <BakaPhase2 />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/battle/:battleId"
                element={
                  <ProtectedRoute>
                    <BattleGround />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/submission"
                element={
                  <ProtectedRoute>
                    <SubmissionPages />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </RouteTransitionHandler>
        </Suspense>

        {/* ✅ Toast container added globally */}
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          draggable
          theme="dark"
          toastStyle={{
            background: "#0b0f19",
            border: "1px solid #FBBF24",
            color: "#fff9db",
            fontFamily: "Pixy, sans-serif",
          }}
        />
      </AuthProvider>
    </Router>
  );
}
