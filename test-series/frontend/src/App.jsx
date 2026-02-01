
import TestPage from "./pages/TestPage";
import SolutionPage from "./pages/SolutionPage";
import AdminDashboard from "./admin/AdminDashboard";

export default function App(){
  const path = window.location.pathname;
  if(path.startsWith("/admin")) return <AdminDashboard />;
  if(path.startsWith("/solution")) return <SolutionPage />;
  return <TestPage />;
}
