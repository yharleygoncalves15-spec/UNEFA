import { HomePage } from "./pages/HomePage";
import {BrowserRouter, Routes, Route, Navigate}from "react-router-dom";
import { RegisterPage } from "./pages/RegisterPage";
import { LoginPage } from "./pages/LoginPage";
import {DashboardPage} from "./pages/DashboardPage";
import ProtectedRoute from "./servicios/ProtectedRoute";
import { JobsPage } from "./pages/JobsPage";
import { CreatePage } from "./pages/CreatePage";
import { CompanyProfile } from "./components/CompanyProfile";
import { ClerkProfile } from "./components/ClerkProfile";
import { CompanyPostingsList } from "./components/CompanyPostingsList";
import {Header} from "./servicios/Header";
import {ApplicationForm} from "./components/ApplicationForm";
import { MyAppliPage } from "./pages/MyAppliPage";
import { CompanyApplications } from "./components/CompanyApplications";


function App() {
  return ( 
    <div>
    <BrowserRouter>
    <Header />
      <Routes>
        <Route path="/" element= {< Navigate to="/home" />} />
        <Route path= "/home" element= {<HomePage />} />
        <Route path= "/register" element= {<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/clerk/:id" element={<ClerkProfile />} />
        <Route path="/company/:id" element={<CompanyProfile />} />
        <Route path="/postings" element={<JobsPage />} />
        <Route path="/postings/:id/applications" element={<ApplicationForm />} />
        <Route path="/postings/list" element={<CompanyPostingsList />} />
        <Route path="/postings/new" element={<CreatePage />} /> 
        <Route path="/myapplications" element={<MyAppliPage />} />
        <Route path="postings/list/application" element={<CompanyApplications />} />
         <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </BrowserRouter>
    </div>
   );
}

export default App;