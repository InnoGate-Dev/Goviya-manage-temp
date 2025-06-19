import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Advertisement } from "@/types/user";
import { useAuth } from "@/contexts/AuthContext";
import { Plus, MoreHorizontal, Megaphone } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getAllAds } from "@/service/advertisementServies";

const Advertisements = () => {
  const { currentUser, token } = useAuth();
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);

  const [newAd, setNewAd] = useState({
    title: "",
    content: "",
    type: "product" as Advertisement["type"],
  });

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const loadAds = async () => {
      try {
        const ads = await getAllAds();
        setAdvertisements(ads);
      } catch (err) {
        console.error("Error loading advertisements:", err);
      } finally {
        setLoading(false);
      }
    };
    loadAds();
  }, [token]);

  const handleAddAdvertisement = () => {
    const advertisement: Advertisement = {
      id: Date.now().toString(),
      ...newAd,
      status: "active",
      createdBy: currentUser?.id || "",
      createdAt: new Date(),
    };

    setAdvertisements([...advertisements, advertisement]);
    setNewAd({ title: "", content: "", type: "product" });
    setIsDialogOpen(false);
  };

  const toggleAdStatus = (adId: string) => {
    setAdvertisements(
      advertisements.map((ad) =>
        ad.id === adId
          ? { ...ad, status: ad.status === "active" ? "inactive" : "active" }
          : ad,
      ),
    );
  };

  const deleteAdvertisement = (adId: string) => {
    setAdvertisements(advertisements.filter((ad) => ad.id !== adId));
  };

  if (loading) return <p>Loading advertisements...</p>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Advertisements</h1>
          <p className="text-muted-foreground">
            Manage announcements, products, and services for farmers.
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Advertisement
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Advertisement</DialogTitle>
              <DialogDescription>
                Create a new advertisement to share with farmers in the system.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={newAd.title}
                  onChange={(e) =>
                    setNewAd({ ...newAd, title: e.target.value })
                  }
                  placeholder="Enter advertisement title"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="type">Type</Label>
                <Select
                  value={newAd.type}
                  onValueChange={(value: Advertisement["type"]) =>
                    setNewAd({ ...newAd, type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="product">Product</SelectItem>
                    <SelectItem value="service">Service</SelectItem>
                    <SelectItem value="announcement">Announcement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea
                  id="content"
                  value={newAd.content}
                  onChange={(e) =>
                    setNewAd({ ...newAd, content: e.target.value })
                  }
                  placeholder="Enter advertisement content"
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleAddAdvertisement}
                disabled={!newAd.title || !newAd.content}
              >
                Create Advertisement
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Advertisements</CardTitle>
          <CardDescription>
            Manage all advertisements in the system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {advertisements.map((ad) => (
                <TableRow key={ad.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{ad.title}</div>
                      <div className="text-sm text-muted-foreground truncate max-w-xs">
                        {ad.content}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        ad.type === "product"
                          ? "default"
                          : ad.type === "service"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {ad.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={ad.status === "active" ? "default" : "secondary"}
                    >
                      {ad.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{ad.createdAt.toLocaleDateString()}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => toggleAdStatus(ad.id)}>
                          {ad.status === "active" ? "Deactivate" : "Activate"}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => deleteAdvertisement(ad.id)}
                          className="text-red-600"
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default Advertisements;
