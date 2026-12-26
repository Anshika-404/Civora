import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";

const LogoutButton = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("civoraToken");
    localStorage.removeItem("civoraUser");

    navigate("/login", { replace: true });
  };

  return (
    <button
      onClick={handleLogout}
      className="flex items-center gap-2 rounded-lg border border-red-100 bg-white px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
    >
      <LogOut size={18} />
      Logout
    </button>
  );
};

export default LogoutButton;