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
  ChevronDown,
  Settings,
  Bell,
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
import { Badge } from "@/components/ui/badge";
import { useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";

// Organized menu items into logical groups
const menuGroups = [
  {
    label: "Overview",
    items: [
      {
        title: "Dashboard",
        url: "/dashboard",
        icon: BarChart3,
        description: "Main analytics view",
      },
    ],
  },
  {
    label: "Suppiler Operations",
    items: [
      {
        title: "Supplier Details",
        url: "/farmers",
        icon: Tractor,
        description: "Manage supplier profiles",
      },
      {
        title: "Add to system",
        url: "/harvest-system",
        icon: Wheat,
        description: "Add newly arrived products",
      },
      {
        title: "Stocks Notifications",
        url: "/harvest-requests",
        icon: Wheat,
        badge: "New",
        description: "Pending harvest notifications",
      },
      {
        title: "Product Pricing",
        url: "/products",
        icon: Trees,
        adminOnly: true,
        description: "Product catalog management",
      },
    ],
  },
  {
    label: "Logistics",
    items: [
      {
        title: "Driver Allocation",
        url: "/driver-allocation",
        icon: TruckIcon,
        description: "Assign drivers to routes",
      },
      {
        title: "Pickup Drivers",
        url: "/driver-manage",
        icon: User,
        adminOnly: true,
        description: "Manage driver accounts",
      },
      {
        title: "Pending Pickups",
        url: "/pending-pickups",
        icon: Truck,
        badge: "12",
        description: "Items awaiting collection",
      },
      {
        title: "Stock Management",
        url: "/stock",
        icon: Box,
        adminOnly: true,
        description: "Inventory tracking",
      },
    ],
  },
  {
    label: "Financial",
    items: [
      {
        title: "Stock Payments",
        url: "/payment",
        icon: Banknote,
        adminOnly: true,
        description: "Process farmer payments",
      },
      {
        title: "Bank Details",
        url: "/farmer-bank-details",
        icon: Banknote,
        adminOnly: true,
        description: "Farmer banking info",
      },
      {
        title: "Evaluation",
        url: "/evaluation",
        icon: TicketCheck,
        adminOnly: true,
        description: "Quality assessments",
      },
    ],
  },
  {
    label: "Communication",
    items: [
      {
        title: "Messages",
        url: "/messages",
        icon: MessageSquare,
        badge: "3",
        description: "Internal messaging",
      },
      {
        title: "Advertisements",
        url: "/advertisements",
        icon: Megaphone,
        adminOnly: true,
        description: "Manage announcements",
      },
      {
        title: "Help Desk",
        url: "/help",
        icon: HelpCircle,
        description: "Support requests",
      },
    ],
  },
  {
    label: "Administration",
    adminOnly: true,
    items: [
      {
        title: "User Management",
        url: "/users",
        icon: Users,
        adminOnly: true,
        description: "Manage system users",
      },
    ],
  },
];

export function AppSidebar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsedGroups, setCollapsedGroups] = useState(new Set());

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

  const toggleGroup = (groupLabel) => {
    const newCollapsed = new Set(collapsedGroups);
    if (newCollapsed.has(groupLabel)) {
      newCollapsed.delete(groupLabel);
    } else {
      newCollapsed.add(groupLabel);
    }
    setCollapsedGroups(newCollapsed);
  };

  const isAdmin = sessionStorage.getItem("user-role") === "admin";

  return (
    <Sidebar className="border-r bg-gradient-to-b from-slate-50 to-white w-72">
      <SidebarHeader className="p-6 border-b bg-white">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
            <Tractor className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="font-bold text-xl text-slate-800">SUPPLYNET LK</h2>
            <p className="text-sm text-emerald-600 font-medium">
              Management System
            </p>
          </div>
        </div>

        {/* Quick Stats/Notifications */}
        <div className="mt-4 flex gap-2">
          {/* <div className="flex items-center gap-1 text-xs text-slate-600 bg-slate-100 px-2 py-1 rounded-full">
            <Bell className="h-3 w-3" />
            <span>5 alerts</span>
          </div> */}
          <div className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
            <span className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <span>Online</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-3 py-4">
        {menuGroups.map((group) => {
          // Hide admin-only groups for non-admin users
          if (group.adminOnly && !isAdmin) {
            return null;
          }

          const isCollapsed = collapsedGroups.has(group.label);
          const visibleItems = group.items.filter(
            (item) => !item.adminOnly || isAdmin,
          );

          if (visibleItems.length === 0) return null;

          return (
            <SidebarGroup key={group.label} className="mb-6">
              <SidebarGroupLabel
                className="flex items-center justify-between cursor-pointer hover:text-slate-800 transition-colors px-3 py-2 text-slate-600 font-semibold text-xs uppercase tracking-wider"
                onClick={() => toggleGroup(group.label)}
              >
                <span>{group.label}</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${
                    isCollapsed ? "-rotate-90" : ""
                  }`}
                />
              </SidebarGroupLabel>

              {!isCollapsed && (
                <SidebarGroupContent>
                  <SidebarMenu className="space-y-1">
                    {visibleItems.map((item) => {
                      const isActive = isActiveRoute(item.url);

                      return (
                        <SidebarMenuItem key={item.title}>
                          <SidebarMenuButton
                            asChild
                            isActive={isActive}
                            className="group"
                          >
                            <a
                              href={item.url}
                              className={`flex items-center gap-3 px-3 py-6 rounded-lg transition-all duration-200 ${
                                isActive
                                  ? "bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-lg mx-2"
                                  : "hover:bg-slate-100 text-slate-700 hover:text-slate-900 hover:shadow-sm mx-2"
                              }`}
                            >
                              <item.icon
                                className={`h-5 w-5 ${
                                  isActive
                                    ? "text-white"
                                    : "text-slate-500 group-hover:text-slate-700"
                                }`}
                              />

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <span className="font-medium text-sm truncate">
                                    {item.title}
                                  </span>
                                  {item.badge && (
                                    <Badge
                                      variant={
                                        isActive ? "secondary" : "default"
                                      }
                                      className={`ml-2 h-5 text-xs ${
                                        isActive
                                          ? "bg-white/20 text-white"
                                          : "bg-emerald-100 text-emerald-700"
                                      }`}
                                    >
                                      {item.badge}
                                    </Badge>
                                  )}
                                </div>
                                {item.description && (
                                  <p
                                    className={`text-xs mt-0.5 truncate ${
                                      isActive
                                        ? "text-white/80"
                                        : "text-slate-500"
                                    }`}
                                  >
                                    {item.description}
                                  </p>
                                )}
                              </div>
                            </a>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              )}
            </SidebarGroup>
          );
        })}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t bg-white">
        {/* User Profile Section */}
        <div className="mb-4 p-3 bg-slate-50 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 bg-gradient-to-br from-slate-400 to-slate-600 rounded-full flex items-center justify-center">
              <User className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-slate-800 truncate">
                {currentUser?.username || "User"}
              </p>
              <p className="text-xs text-slate-500 capitalize truncate">
                {(currentUser?.role || "").replace("admin", "Administrator")}
              </p>
            </div>
            <div
              className={`h-2 w-2 rounded-full ${
                currentUser ? "bg-emerald-500" : "bg-slate-400"
              }`}
            ></div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2">
          {/* <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-slate-600 hover:text-slate-800 hover:bg-slate-100"
          >
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button> */}

          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="w-full justify-start border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 hover:border-red-300"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
