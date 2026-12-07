import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from './pages/HomePage';
import RecipeDetails from "./pages/RecipeDetails";
import PantryPage from "./pages/PantryPage";
import PantryHistory from "./pages/PantryHistory";
import PantryScanner from "./pages/PantryScanner";
import RecipeMatches from "./pages/RecipeMatches";
import AboutUsPage from "./pages/AboutUsPage";
import BlogPage from "./pages/BlogPage";
import OverviewPage from "./pages/OverviewPage";
import LoginPage from "./pages/LoginPage";
import SourceCodePage from "./pages/SourceCodePage";
import UserPage from "./pages/UserPage";
import NavBar from "./components/NavBar";
import SiteFooter from "./components/SiteFooter";
import './App.css'
import './chrome.css'

function App() {
  return (
    <BrowserRouter>
      <NavBar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/recipes/:id" element={<RecipeDetails />} />
        <Route path="/pantry" element={<PantryPage />} />
        <Route path="/pantry/history" element={<PantryHistory />} />
        <Route path="/pantry/scan" element={<PantryScanner />} />
        <Route path="/matches" element={<RecipeMatches />} />
        <Route path="/about" element ={<AboutUsPage />} />
        <Route path="/overview" element={<OverviewPage />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/sourceCode" element={<SourceCodePage />} />
        <Route path="/userPage" element={<UserPage />} />
      </Routes>
      <SiteFooter />
    </BrowserRouter>
  );
}

export default App
