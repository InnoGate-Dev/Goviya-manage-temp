import { Button } from "@/components/ui/button2";
import { Home, Grid, Users, LogIn } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Navigation = () => {
  const navigate = useNavigate();
  const moveTologin = () => {
    navigate("/login");
  };
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-white/70 border-b border-white/20 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="text-2xl font-bold bg-gradient-to-r from-primary to-primary-light bg-clip-text">
              SupplyNet LK
            </div>
          </div>

          {/* Navigation Links */}
          {/* <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-8">
              <a
                href="#"
                className="flex items-center space-x-2 text-foreground hover:text-primary transition-colors duration-200 font-medium"
              >
                <Home size={18} />
                <span>Home</span>
              </a>
              <a
                href="#"
                className="flex items-center space-x-2 text-muted-foreground hover:text-primary transition-colors duration-200 font-medium"
              >
                <Grid size={18} />
                <span>Categories</span>
              </a>
              <a
                href="#"
                className="flex items-center space-x-2 text-muted-foreground hover:text-primary transition-colors duration-200 font-medium"
              >
                <Users size={18} />
                <span>Join</span>
              </a>
            </div>
          </div> */}

          {/* Auth Buttons */}
          <div className="flex items-center space-x-4">
            <Button
              size="sm"
              className="hidden md:flex items-center space-x-2"
              onClick={moveTologin}
            >
              <LogIn size={16} />
              <span>Login</span>
            </Button>
            {/* <Button variant="cta" size="sm">
              Get Started
            </Button> */}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
