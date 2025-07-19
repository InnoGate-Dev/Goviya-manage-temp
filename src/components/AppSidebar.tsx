import {
  Users,
  BarChart3,
  MessageSquare,
  Megaphone,
  User,
  LogOut,
  Wheat,
  Truck,
  TruckIcon,
  UserCheck2,
  Tractor,
  Trees,
  HelpCircle,
  Banknote,
  Box,
  TicketCheck,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useNavigate, useLocation } from "react-router-dom";

const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: BarChart3,
  },
  {
    title: "User Management",
    url: "/users",
    icon: Users,
    adminOnly: true,
  },
  {
    title: "Ad Messages",
    url: "/messages",
    icon: MessageSquare,
  },
  {
    title: "Help Desk",
    url: "/help",
    icon: HelpCircle,
  },
  {
    title: "Advertisements",
    url: "/advertisements",
    icon: Megaphone,
    adminOnly: true,
  },
  {
    title: "Pickup Drivers",
    url: "/driver-manage",
    icon: User,
    adminOnly: true,
  },
  {
    title: "Driver Allocation",
    url: "/driver-allocation",
    icon: TruckIcon,
  },
  {
    title: "Farmer Details",
    url: "/farmers",
    icon: Tractor,
  },
  {
    title: "Add Harvest to system",
    url: "/harvest-system",
    icon: Wheat,
  },
  {
    title: "Harvest Notification",
    url: "/harvest-requests",
    icon: Wheat,
  },
  {
    title: "Farmer Bank Details",
    url: "/farmer-bank-details",
    icon: Banknote,
    adminOnly: true,
  },
  {
    title: "Product",
    url: "/products",
    icon: Trees,
    adminOnly: true,
  },
  {
    title: "Stock",
    url: "/stock",
    icon: Box,
    adminOnly: true,
  },
  {
    title: "To Pick-up",
    url: "/pending-pickups",
    icon: Truck,
  },
  {
    title: "Harvest Payment",
    url: "/payment",
    icon: Banknote,
    adminOnly: true,
  },
  {
    title: "Evaluation",
    url: "/evaluation",
    icon: TicketCheck,
    adminOnly: true,
  },
];

export function AppSidebar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActiveRoute = (url) => {
    if (url === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(url);
  };

  return (
    <Sidebar className="border-r">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 bg-green-600 rounded-lg flex items-center justify-center">
            <Tractor className="h-4 w-4 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-lg">GOVIYA Management</h2>
            <p className="text-xs text-muted-foreground">System</p>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => {
                if (
                  item.adminOnly &&
                  sessionStorage.getItem("user-role") !== "admin"
                ) {
                  return null;
                }

                const isActive = isActiveRoute(item.url);

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <a
                        href={item.url}
                        className={`flex items-center gap-2 ${
                          isActive
                            ? "bg-green-400 text-green-700 border-r-2 border-green-600"
                            : "hover:bg-gray-300"
                        }`}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4">
        <div className="space-y-2">
          <div className="text-sm">
            <p className="font-medium">{currentUser?.username}</p>
            <p className="text-xs text-muted-foreground capitalize">
              {currentUser?.role?.replace("admin", "Admin ")}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="w-full justify-start"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
