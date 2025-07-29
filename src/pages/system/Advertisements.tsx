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
import { useAuth } from "@/contexts/AuthContext";
import { Plus, MoreHorizontal, Megaphone } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  getAllAds,
  createAds,
  updateAds,
  deleteAds,
} from "@/service/advertisementServies";

// Updated interface to match Firebase data structure
interface Advertisement {
  id: string;
  title: string;
  description: string;
  budget: string;
  requiredAmount: string;
  expectQual: string;
  isAvailable: string;
  dateTime: any; // Firebase timestamp
}

const Advertisements = () => {
  const { currentUser } = useAuth();
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);

  const [newAd, setNewAd] = useState({
    title: "",
    description: "",
    budget: "",
    requiredAmount: "",
    expectQual: "",
  });

  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    const loadAds = async () => {
      try {
        const ads = await getAllAds();
        console.log(ads);
        setAdvertisements(ads);
      } catch (err) {
        console.error("Error loading advertisements:", err);
      } finally {
        setLoading(false);
      }
    };
    loadAds();
  }, []);

  const handleAddAdvertisement = async () => {
    try {
      const advertisementData = {
        ...newAd,
        isAvailable: "true",
        dateTime: new Date(),
        createdBy: currentUser?.uid || "",
      };

      const newAdId = await createAds(advertisementData);

      const advertisement: Advertisement = {
        id: newAdId,
        ...advertisementData,
      };

      setAdvertisements([...advertisements, advertisement]);
      setNewAd({
        title: "",
        description: "",
        budget: "",
        requiredAmount: "",
        expectQual: "",
      });
      setIsDialogOpen(false);
    } catch (error) {
      console.error("Error creating advertisement:", error);
    }
  };

  const toggleAdAvailability = async (adId: string) => {
    try {
      const ad = advertisements.find((a) => a.id === adId);
      if (!ad) return;

      const newAvailability = ad.isAvailable === "true" ? "false" : "true";
      await updateAds(adId, { isAvailable: newAvailability });

      setAdvertisements(
        advertisements.map((ad) =>
          ad.id === adId ? { ...ad, isAvailable: newAvailability } : ad,
        ),
      );
    } catch (error) {
      console.error("Error updating advertisement:", error);
    }
  };

  const deleteAdvertisement = async (adId: string) => {
    try {
      await deleteAds(adId);
      setAdvertisements(advertisements.filter((ad) => ad.id !== adId));
    } catch (error) {
      console.error("Error deleting advertisement:", error);
    }
  };

  // Helper function to format date
  const formatDate = (dateTime: any) => {
    try {
      if (dateTime?.toDate) {
        // Firebase timestamp
        return dateTime.toDate().toLocaleDateString();
      } else if (dateTime instanceof Date) {
        return dateTime.toLocaleDateString();
      } else if (typeof dateTime === "string") {
        return new Date(dateTime).toLocaleDateString();
      }
      return "N/A";
    } catch (error) {
      return "N/A";
    }
  };

  if (loading) return <p>Loading advertisements...</p>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Advertisements</h1>
          <p className="text-muted-foreground">
            Manage product requests and offers for farmers.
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
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newAd.description}
                  onChange={(e) =>
                    setNewAd({ ...newAd, description: e.target.value })
                  }
                  placeholder="Enter advertisement description"
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="budget">Budget Per Kg (LKR)</Label>
                <Input
                  id="budget"
                  value={newAd.budget}
                  onChange={(e) =>
                    setNewAd({ ...newAd, budget: e.target.value })
                  }
                  placeholder="e.g., 200 LKR / kg"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="requiredAmount">Required Amount (Kg)</Label>
                <Input
                  id="requiredAmount"
                  value={newAd.requiredAmount}
                  onChange={(e) =>
                    setNewAd({ ...newAd, requiredAmount: e.target.value })
                  }
                  placeholder="e.g., 300"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="expectQual">Expected Quality</Label>
                <Input
                  id="expectQual"
                  value={newAd.expectQual}
                  onChange={(e) =>
                    setNewAd({ ...newAd, expectQual: e.target.value })
                  }
                  placeholder="e.g., Export quality"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={handleAddAdvertisement}
                disabled={!newAd.title || !newAd.description}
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
            Manage all product requests and offers in the system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Budget</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Quality</TableHead>
                <TableHead>Available</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {advertisements.map((ad) => (
                <TableRow key={ad.id}>
                  <TableCell>
                    <div className="font-medium">{ad.title}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground truncate max-w-xs">
                      {ad.description}
                    </div>
                  </TableCell>
                  <TableCell>{ad.budget}</TableCell>
                  <TableCell>{ad.requiredAmount}</TableCell>
                  <TableCell>{ad.expectQual}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        ad.isAvailable === "true" ? "default" : "secondary"
                      }
                    >
                      {ad.isAvailable === "true"
                        ? "Available"
                        : "Not Available"}
                    </Badge>
                  </TableCell>
                  <TableCell>{formatDate(ad.dateTime)}</TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => toggleAdAvailability(ad.id)}
                        >
                          {ad.isAvailable === "true"
                            ? "Mark Unavailable"
                            : "Mark Available"}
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
