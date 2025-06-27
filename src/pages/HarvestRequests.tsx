import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { type HarvestRequest } from "@/types/user";
import {
  Wheat,
  CheckCircle,
  XCircle,
  Clock,
  Calendar,
  Weight,
} from "lucide-react";

const HarvestRequests = () => {
  const [requests, setRequests] = useState<HarvestRequest[]>([
    {
      id: "1",
      farmerId: "f1",
      farmerName: "Robert Johnson",
      cropType: "Rice",
      quantity: 2500,
      requestedDate: new Date("2024-01-25"),
      status: "pending",
    },
    {
      id: "2",
      farmerId: "f2",
      farmerName: "Maria Garcia",
      cropType: "Tomatoes",
      quantity: 1800,
      requestedDate: new Date("2024-01-28"),
      status: "approved",
    },
    {
      id: "3",
      farmerId: "f3",
      farmerName: "David Chen",
      cropType: "Corn",
      quantity: 3200,
      requestedDate: new Date("2024-01-30"),
      status: "pending",
    },
    {
      id: "4",
      farmerId: "f4",
      farmerName: "Sarah Williams",
      cropType: "Wheat",
      quantity: 1500,
      requestedDate: new Date("2024-01-22"),
      status: "rejected",
    },
  ]);

  const [selectedRequest, setSelectedRequest] = useState<HarvestRequest | null>(
    null,
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  const approveRequest = (requestId: string) => {
    setRequests(
      requests.map((req) =>
        req.id === requestId ? { ...req, status: "approved" } : req,
      ),
    );
    console.log(`Harvest request ${requestId} approved`);
  };

  const rejectRequest = (requestId: string, reason?: string) => {
    setRequests(
      requests.map((req) =>
        req.id === requestId ? { ...req, status: "rejected" } : req,
      ),
    );
    console.log(
      `Harvest request ${requestId} rejected. Reason: ${reason || "No reason provided"}`,
    );
    setRejectionReason("");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case "approved":
        return "default" as const;
      case "rejected":
        return "destructive" as const;
      default:
        return "secondary" as const;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Harvest Requests</h1>
        <p className="text-muted-foreground">
          Manage and review harvest requests from farmers.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Pending Requests
            </CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {requests.filter((r) => r.status === "pending").length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {requests.filter((r) => r.status === "approved").length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rejected</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {requests.filter((r) => r.status === "rejected").length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Total Quantity
            </CardTitle>
            <Weight className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {requests
                .reduce((sum, r) => sum + r.quantity, 0)
                .toLocaleString()}
              kg
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Harvest Requests</CardTitle>
          <CardDescription>
            Review and manage harvest requests from farmers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Farmer</TableHead>
                <TableHead>Crop Type</TableHead>
                <TableHead>Quantity (kg)</TableHead>
                <TableHead>Requested Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request) => (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">
                    {request.farmerName}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Wheat className="h-4 w-4 text-green-600" />
                      {request.cropType}
                    </div>
                  </TableCell>
                  <TableCell>{request.quantity.toLocaleString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-blue-600" />
                      {request.requestedDate.toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(request.status)}
                      <Badge variant={getStatusVariant(request.status)}>
                        {request.status}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Dialog
                        open={isDialogOpen}
                        onOpenChange={setIsDialogOpen}
                      >
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedRequest(request);
                              setIsDialogOpen(true);
                            }}
                          >
                            View
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Harvest Request Details</DialogTitle>
                            <DialogDescription>
                              Request from {selectedRequest?.farmerName} •{" "}
                              {selectedRequest?.requestedDate.toLocaleDateString()}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label className="text-sm font-medium">
                                  Farmer Name
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                  {selectedRequest?.farmerName}
                                </p>
                              </div>
                              <div>
                                <Label className="text-sm font-medium">
                                  Crop Type
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                  {selectedRequest?.cropType}
                                </p>
                              </div>
                              <div>
                                <Label className="text-sm font-medium">
                                  Quantity
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                  {selectedRequest?.quantity.toLocaleString()}{" "}
                                  kg
                                </p>
                              </div>
                              <div>
                                <Label className="text-sm font-medium">
                                  Requested Date
                                </Label>
                                <p className="text-sm text-muted-foreground">
                                  {selectedRequest?.requestedDate.toLocaleDateString()}
                                </p>
                              </div>
                              <div>
                                <Label className="text-sm font-medium">
                                  Current Status
                                </Label>
                                <div className="flex items-center gap-2 mt-1">
                                  {selectedRequest &&
                                    getStatusIcon(selectedRequest.status)}
                                  <Badge
                                    variant={
                                      selectedRequest
                                        ? getStatusVariant(
                                            selectedRequest.status,
                                          )
                                        : "secondary"
                                    }
                                  >
                                    {selectedRequest?.status}
                                  </Badge>
                                </div>
                              </div>
                            </div>

                            {selectedRequest?.status === "pending" && (
                              <div className="border-t pt-4">
                                <Label className="text-sm font-medium mb-3 block">
                                  Actions
                                </Label>
                                <div className="flex gap-2">
                                  <Button
                                    onClick={() => {
                                      selectedRequest &&
                                        approveRequest(selectedRequest.id);
                                      setIsDialogOpen(false);
                                    }}
                                    className="flex items-center gap-2"
                                  >
                                    <CheckCircle className="h-4 w-4" />
                                    Approve Request
                                  </Button>
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button
                                        variant="destructive"
                                        className="flex items-center gap-2"
                                      >
                                        <XCircle className="h-4 w-4" />
                                        Reject Request
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                      <DialogHeader>
                                        <DialogTitle>
                                          Reject Harvest Request
                                        </DialogTitle>
                                        <DialogDescription>
                                          Please provide a reason for rejecting
                                          this harvest request.
                                        </DialogDescription>
                                      </DialogHeader>
                                      <div className="space-y-4">
                                        <div>
                                          <Label htmlFor="rejection-reason">
                                            Rejection Reason
                                          </Label>
                                          <Textarea
                                            id="rejection-reason"
                                            placeholder="Enter reason for rejection..."
                                            value={rejectionReason}
                                            onChange={(e) =>
                                              setRejectionReason(e.target.value)
                                            }
                                            className="min-h-[100px]"
                                          />
                                        </div>
                                        <div className="flex gap-2">
                                          <Button
                                            onClick={() => {
                                              selectedRequest &&
                                                rejectRequest(
                                                  selectedRequest.id,
                                                  rejectionReason,
                                                );
                                              setIsDialogOpen(false);
                                            }}
                                            variant="destructive"
                                          >
                                            Confirm Rejection
                                          </Button>
                                          <DialogTrigger asChild>
                                            <Button variant="outline">
                                              Cancel
                                            </Button>
                                          </DialogTrigger>
                                        </div>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                </div>
                              </div>
                            )}
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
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

export default HarvestRequests;
