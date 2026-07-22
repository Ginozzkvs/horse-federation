import { Link } from "react-router-dom";
import { ReactNode } from "react";
import { useAuth } from "../context/AuthContext";

const MainLayout = ({ children }: { children: ReactNode }) => {
  const auth = useAuth();

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b-2 border-[#cc2d3a] bg-[#111a50]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <Link to="/" className="flex items-center gap-3">
            <img src="/logo.jpeg" alt="LEF Logo" className="h-10 w-10 object-contain" />
            <div className="flex flex-col">
              <span className="text-sm font-bold leading-tight tracking-widest text-white">LEF</span>
              <span className="text-xs leading-tight text-[#f0c040]">Official Horse Registry</span>
            </div>
          </Link>
          <nav className="flex items-center gap-4 text-sm text-blue-200">
            <Link to="/dashboard" className="hover:text-white">
              Dashboard
            </Link>
            {!auth.token ? (
              <>
                <Link to="/login" className="hover:text-white">
                  Login
                </Link>
                <Link to="/register" className="rounded-full bg-[#f0c040] px-4 py-1.5 text-xs font-semibold text-[#111a50] hover:bg-yellow-300">
                  Register
                </Link>
              </>
            ) : (
              <>
                <Link to="/horses" className="hover:text-white">
                  Horses
                </Link>
                <Link to="/horses/new" className="rounded-full bg-[#cc2d3a] px-4 py-1.5 text-xs font-semibold text-white hover:bg-red-700">
                  + New Horse
                </Link>
                {auth.user?.role === "FEDERATION_ADMIN" && (
                  <Link to="/clubs" className="hover:text-white">
                    Clubs
                  </Link>
                )}
                <button onClick={auth.logout} className="rounded-full border border-blue-700 px-4 py-1.5 text-xs font-semibold text-blue-200 hover:border-blue-500 hover:text-white">
                  Logout
                </button>
              </>
            )}
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
};

export default MainLayout;
