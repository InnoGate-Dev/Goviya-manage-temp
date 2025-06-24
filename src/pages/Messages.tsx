import React, { useState, useEffect } from "react";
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
import {
  MessageSquare,
  AlertCircle,
  Clock,
  CheckCircle,
  Send,
  User,
  UserCheck,
  Phone,
  DollarSign,
  Calendar,
  Loader2,
} from "lucide-react";
import { getAllAdmessages, MarkMessageasRead } from "@/service/admessage";
import { getAdsById } from "@/service/advertisementServies";

const Messages = () => {
  const [messages, setMessages] = useState([]);
  const [ads, setAds] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [markingAsRead, setMarkingAsRead] = useState(false);

  // Fetch messages from Firebase on component mount
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true);
        setError(null);
        const messagesData = await getAllAdmessages();

        // Ensure messagesData is an array
        const messagesArray = Array.isArray(messagesData) ? messagesData : [];
        setMessages(messagesArray);

        // Fetch advertisement data for each message
        const adsDataMap = {};
        for (const message of messagesArray) {
          if (message.adId) {
            try {
              const adData = await getAdsById(message.adId);
              adsDataMap[message.adId] = adData;
            } catch (adError) {
              console.error(`Error fetching ad ${message.adId}:`, adError);
              // Continue with other ads even if one fails
            }
          }
        }
        setAds(adsDataMap);
      } catch (error) {
        console.error("Error fetching messages:", error);
        setError("Failed to load messages. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, []);

  // Fixed markAsRead function
  const markAsRead = async (messageId) => {
    try {
      setMarkingAsRead(true);

      // Call the Firebase function to mark as read
      await MarkMessageasRead(messageId);

      // Update local state to reflect the change immediately
      setMessages((prevMessages) =>
        prevMessages.map((msg) =>
          msg.id === messageId ? { ...msg, isRead: true } : msg,
        ),
      );

      // Update selected message if it's the same one
      setSelectedMessage((prevSelected) =>
        prevSelected && prevSelected.id === messageId
          ? { ...prevSelected, isRead: true }
          : prevSelected,
      );
    } catch (error) {
      console.error("Error marking message as read:", error);
      alert("Failed to mark message as read. Please try again.");
    } finally {
      setMarkingAsRead(false);
    }
  };

  const sendReply = (messageId) => {
    if (!replyText.trim()) return;

    // Here you would typically send the reply to Firebase
    // You can add a function to save the reply to Firebase
    console.log(`Reply sent to message ${messageId}:`, replyText);

    // Clear the reply text
    setReplyText("");

    // Close dialog after sending
    setIsDialogOpen(false);

    // Optionally show a success message
    alert("Reply sent successfully!");
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return "N/A";

    try {
      // Handle Firestore timestamp or regular Date
      let date;
      if (timestamp.toDate && typeof timestamp.toDate === "function") {
        // Firestore timestamp
        date = timestamp.toDate();
      } else if (timestamp.seconds) {
        // Firestore timestamp object
        date = new Date(timestamp.seconds * 1000);
      } else {
        // Regular Date or string
        date = new Date(timestamp);
      }

      // Check if date is valid
      if (isNaN(date.getTime())) {
        return "Invalid Date";
      }

      return date.toLocaleString();
    } catch (error) {
      console.error("Error formatting timestamp:", error);
      return "N/A";
    }
  };

  const formatCurrency = (amount) => {
    if (!amount || isNaN(amount)) return "Rs. 0";
    return `Rs. ${Number(amount).toLocaleString()}`;
  };

  const getUnreadCount = () => {
    return messages.filter((msg) => !msg.isRead).length;
  };

  // Get ad data for a specific message
  const getAdData = (message) => {
    if (message.adId && ads[message.adId]) {
      return ads[message.adId];
    }
    return {
      title: message.adTitle || "No title",
      description: "No description available",
      amount: message.adBudget || 0,
    };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading messages...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <p className="text-red-600 mb-4">{error}</p>
        <Button onClick={() => window.location.reload()}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Messages</h1>
        <p className="text-muted-foreground">
          Advertisement messages and requests from farmers in the system.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Farmer Advertisement Messages
            <Badge variant="secondary">{getUnreadCount()} unread</Badge>
          </CardTitle>
          <CardDescription>
            All advertisement messages from farmers requiring attention.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No advertisement messages found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Status</TableHead>
                  <TableHead>Farmer</TableHead>
                  <TableHead>Advertisement Title</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {messages.map((message) => {
                  const adData = getAdData(message);
                  return (
                    <TableRow
                      key={message.id}
                      className={
                        !message.isRead
                          ? "bg-blue-50/50 border-l-4 border-l-blue-500"
                          : ""
                      }
                    >
                      <TableCell>
                        {!message.isRead ? (
                          <Badge variant="destructive" className="text-xs">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            New
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-xs">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Read
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-gray-500" />
                          {message.senderName || "Unknown"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs">
                          <div className="font-medium">{adData.title}</div>
                          <div className="text-sm text-muted-foreground truncate">
                            {message.message || "No message content"}
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-4 w-4 text-gray-500" />
                          {formatTimestamp(message.timestamp)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant={!message.isRead ? "default" : "outline"}
                              size="sm"
                              onClick={() => {
                                setSelectedMessage(message);
                              }}
                            >
                              <MessageSquare className="h-4 w-4 mr-1" />
                              View Details
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <div className="flex items-center justify-between">
                                <div>
                                  <DialogTitle className="flex items-center gap-2">
                                    <MessageSquare className="h-5 w-5" />
                                    {
                                      getAdData(selectedMessage || message)
                                        .title
                                    }
                                  </DialogTitle>
                                  <DialogDescription>
                                    Message from{" "}
                                    {message.senderName || "Unknown"} • Received{" "}
                                    {formatTimestamp(message.timestamp)}
                                  </DialogDescription>
                                </div>
                                <div>
                                  <Button
                                    variant={
                                      !(selectedMessage || message).isRead
                                        ? "default"
                                        : "outline"
                                    }
                                    size="sm"
                                    onClick={() => markAsRead(message.id)}
                                    disabled={
                                      markingAsRead ||
                                      (selectedMessage || message).isRead
                                    }
                                  >
                                    {markingAsRead ? (
                                      <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                                    ) : (selectedMessage || message).isRead ? (
                                      <CheckCircle className="h-4 w-4 mr-1" />
                                    ) : (
                                      <MessageSquare className="h-4 w-4 mr-1" />
                                    )}
                                    {(selectedMessage || message).isRead
                                      ? "Marked as Read"
                                      : "Mark As Read"}
                                  </Button>
                                </div>
                              </div>
                            </DialogHeader>

                            <div className="space-y-6">
                              {/* Message Details */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Card>
                                  <CardHeader className="pb-2">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                      <User className="h-4 w-4" />
                                      Sender Information
                                    </CardTitle>
                                  </CardHeader>
                                  <CardContent className="space-y-2">
                                    <div>
                                      <Label className="text-sm font-medium">
                                        Name
                                      </Label>
                                      <p className="text-sm">
                                        {message.senderName || "N/A"}
                                      </p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium">
                                        Phone
                                      </Label>
                                      <p className="text-sm flex items-center gap-1">
                                        <Phone className="h-3 w-3" />
                                        {message.senderPhone || "N/A"}
                                      </p>
                                    </div>
                                    <div>
                                      <Label className="text-sm font-medium">
                                        Sender ID
                                      </Label>
                                      <p className="text-xs text-muted-foreground font-mono">
                                        {message.senderId || "N/A"}
                                      </p>
                                    </div>
                                  </CardContent>
                                </Card>

                                <Card>
                                  <CardHeader className="pb-2">
                                    <CardTitle className="text-lg flex items-center gap-2">
                                      <DollarSign className="h-4 w-4" />
                                      Advertisement Details
                                    </CardTitle>
                                  </CardHeader>
                                  <CardContent className="space-y-2">
                                    {(() => {
                                      const currentAdData = getAdData(
                                        selectedMessage || message,
                                      );
                                      return (
                                        <>
                                          <div>
                                            <Label className="text-sm font-medium">
                                              Title
                                            </Label>
                                            <p className="text-sm font-semibold text-green-600">
                                              {currentAdData.title}
                                            </p>
                                          </div>
                                          <div>
                                            <Label className="text-sm font-medium">
                                              Description
                                            </Label>
                                            <p className="text-sm font-semibold text-green-600">
                                              {currentAdData.description}
                                            </p>
                                          </div>
                                          <div>
                                            <Label className="text-sm font-medium">
                                              Amount
                                            </Label>
                                            <p className="text-sm font-semibold text-green-600">
                                              {formatCurrency(
                                                currentAdData.amount,
                                              )}
                                            </p>
                                          </div>
                                          <div>
                                            <Label className="text-sm font-medium">
                                              Budget
                                            </Label>
                                            <p className="text-sm font-semibold text-green-600">
                                              {formatCurrency(
                                                message.adBudget ||
                                                  currentAdData.amount,
                                              )}
                                            </p>
                                          </div>
                                        </>
                                      );
                                    })()}
                                    <div>
                                      <Label className="text-sm font-medium">
                                        Status
                                      </Label>
                                      <div className="mt-1">
                                        {(selectedMessage || message).isRead ? (
                                          <Badge variant="secondary">
                                            <CheckCircle className="h-3 w-3 mr-1" />
                                            Read
                                          </Badge>
                                        ) : (
                                          <Badge variant="destructive">
                                            <AlertCircle className="h-3 w-3 mr-1" />
                                            Unread
                                          </Badge>
                                        )}
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              </div>

                              {/* Message Content */}
                              <Card>
                                <CardHeader className="pb-2">
                                  <CardTitle className="text-lg">
                                    Message Content
                                  </CardTitle>
                                </CardHeader>
                                <CardContent>
                                  <div className="p-4 bg-gray-50 rounded-lg border-l-4 border-l-blue-500">
                                    <p className="text-sm leading-relaxed">
                                      {message.message ||
                                        "No message content available"}
                                    </p>
                                  </div>
                                </CardContent>
                              </Card>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Messages;
