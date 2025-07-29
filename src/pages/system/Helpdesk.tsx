import React, { useEffect, useState } from "react";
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
import {
  MessageSquare,
  AlertCircle,
  CheckCircle,
  User,
  Mail,
  MailOpen,
  MailWarning,
  Phone,
  Calendar,
  Loader2,
} from "lucide-react";
import { GetAllhelpdeskmsg, MarkMessageasRead } from "@/service/helpdesk";

// ✅ Include id in the type
interface FirebaseMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderPhone: string;
  message: string;
  timestamp: any;
  isRead: boolean;
}

const Helpdesk = () => {
  const [messages, setMessages] = useState<FirebaseMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [markingAsRead, setMarkingAsRead] = useState(false);
  const [selectedMessage, setSelectedMessage] =
    useState<FirebaseMessage | null>(null);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true);
        setError(null);
        const messagesData = await GetAllhelpdeskmsg();

        const transformedMessages = Array.isArray(messagesData)
          ? messagesData.map((msg: any) => ({
              id: msg.id,
              senderId: msg.senderId || "",
              senderName: msg.senderName || "Unknown",
              senderPhone: msg.senderPhone || "",
              message: msg.message || "",
              timestamp: msg.timestamp,
              isRead: msg.isRead || false,
            }))
          : [];

        setMessages(transformedMessages);
      } catch (error) {
        console.error("Error fetching messages:", error);
        setError("Failed to load messages. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, []);

  const markAsRead = async (messageId: string) => {
    try {
      setMarkingAsRead(true);
      await MarkMessageasRead(messageId);

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, isRead: true } : msg,
        ),
      );

      if (selectedMessage?.id === messageId) {
        setSelectedMessage({ ...selectedMessage, isRead: true });
      }
    } catch (error) {
      console.error("Error marking message as read:", error);
    } finally {
      setMarkingAsRead(false);
    }
  };

  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return "Unknown date";
    if (timestamp.toDate) return timestamp.toDate().toLocaleString();
    if (typeof timestamp === "string")
      return new Date(timestamp).toLocaleString();
    if (timestamp instanceof Date) return timestamp.toLocaleString();
    return "Unknown date";
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "Unknown";
    if (timestamp.toDate) return timestamp.toDate().toLocaleDateString();
    if (typeof timestamp === "string")
      return new Date(timestamp).toLocaleDateString();
    if (timestamp instanceof Date) return timestamp.toLocaleDateString();
    return "Unknown";
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Loading messages...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-4" />
          <p className="text-red-600">{error}</p>
          <Button onClick={() => window.location.reload()} className="mt-4">
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Helpdesk</h1>
        <p className="text-muted-foreground">
          View and manage contact messages from users.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total Messages
            </CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{messages.length}</div>
            <p className="text-xs text-muted-foreground">
              All messages in the system
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Unread Messages
            </CardTitle>
            <MailWarning className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {messages.filter((m) => !m.isRead).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Requires your attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Read Messages</CardTitle>
            <MailOpen className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {messages.filter((m) => m.isRead).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Already viewed messages
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Table of Messages */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Messages</CardTitle>
          <CardDescription>
            All messages from users requiring attention.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="h-8 w-8 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No messages found</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sender</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Message Preview</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {messages.map((message) => (
                  <TableRow key={message.id}>
                    <TableCell>{message.senderName}</TableCell>
                    <TableCell>{message.senderPhone || "No phone"}</TableCell>
                    <TableCell>
                      <div className="max-w-xs truncate">{message.message}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {message.isRead ? (
                          <CheckCircle className="h-4 w-4 text-green-500" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-red-500" />
                        )}
                        <Badge
                          variant={message.isRead ? "default" : "destructive"}
                        >
                          {message.isRead ? "Read" : "Unread"}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>{formatDate(message.timestamp)}</TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedMessage(message);
                              if (!message.isRead) markAsRead(message.id);
                            }}
                          >
                            View
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>
                              Message from {selectedMessage?.senderName}
                            </DialogTitle>
                            <DialogDescription>
                              Received on{" "}
                              {formatTimestamp(selectedMessage?.timestamp)}
                            </DialogDescription>
                          </DialogHeader>

                          {selectedMessage && (
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-2">
                                  <User className="h-4 w-4 text-gray-500" />
                                  <div>
                                    <p className="text-sm font-medium">
                                      Sender Name
                                    </p>
                                    <p className="text-sm text-gray-600">
                                      {selectedMessage.senderName}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Phone className="h-4 w-4 text-gray-500" />
                                  <div>
                                    <p className="text-sm font-medium">
                                      Phone Number
                                    </p>
                                    <p className="text-sm text-gray-600">
                                      {selectedMessage.senderPhone ||
                                        "Not provided"}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-gray-500" />
                                  <div>
                                    <p className="text-sm font-medium">
                                      Date & Time
                                    </p>
                                    <p className="text-sm text-gray-600">
                                      {formatTimestamp(
                                        selectedMessage.timestamp,
                                      )}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <MessageSquare className="h-4 w-4 text-gray-500" />
                                  <div>
                                    <p className="text-sm font-medium">
                                      Status
                                    </p>
                                    <Badge
                                      variant={
                                        selectedMessage.isRead
                                          ? "default"
                                          : "destructive"
                                      }
                                    >
                                      {selectedMessage.isRead
                                        ? "Read"
                                        : "Unread"}
                                    </Badge>
                                  </div>
                                </div>
                              </div>

                              <div className="space-y-2">
                                <h4 className="text-sm font-medium">
                                  Message Content
                                </h4>
                                <div className="p-4 bg-blue-50 border-l-4 border-blue-500 rounded">
                                  <p className="text-sm whitespace-pre-wrap">
                                    {selectedMessage.message}
                                  </p>
                                </div>
                              </div>

                              <div className="flex gap-2 pt-4 border-t">
                                <Button
                                  variant={
                                    !selectedMessage.isRead
                                      ? "default"
                                      : "outline"
                                  }
                                  size="sm"
                                  onClick={() => markAsRead(selectedMessage.id)}
                                  disabled={
                                    markingAsRead || selectedMessage.isRead
                                  }
                                >
                                  {markingAsRead ? (
                                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                                  ) : selectedMessage.isRead ? (
                                    <CheckCircle className="h-4 w-4 mr-1" />
                                  ) : (
                                    <MessageSquare className="h-4 w-4 mr-1" />
                                  )}
                                  {selectedMessage.isRead
                                    ? "Marked as Read"
                                    : "Mark As Read"}
                                </Button>
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Helpdesk;
