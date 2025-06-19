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
import { type Message, type ConversationEntry } from "@/types/user";
import {
  MessageSquare,
  AlertCircle,
  Clock,
  CheckCircle,
  Send,
  User,
  UserCheck,
  Mail,
  MailOpen,
  MailWarning,
} from "lucide-react";

const Helpdesk = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      farmerId: "f1",
      farmerName: "Robert Johnson",
      subject: "Equipment Request",
      content:
        "I need assistance with my irrigation system. It has been malfunctioning for the past week and affecting my crop yield.",
      priority: "high",
      status: "replied",
      createdAt: new Date("2024-01-20T10:30:00"),
      conversation: [
        {
          id: "c1",
          content:
            "I need assistance with my irrigation system. It has been malfunctioning for the past week and affecting my crop yield.",
          sender: "farmer",
          senderName: "Robert Johnson",
          timestamp: new Date("2024-01-20T10:30:00"),
        },
        {
          id: "c2",
          content:
            "Thank you for reaching out. I understand your irrigation system is malfunctioning. Can you please provide more details about the specific issues you're experiencing?",
          sender: "supervisor",
          senderName: "System Supervisor",
          timestamp: new Date("2024-01-20T14:15:00"),
        },
        {
          id: "c3",
          content:
            "The water pressure is very low and some sprinklers are not working at all. I think there might be a blockage somewhere in the system.",
          sender: "farmer",
          senderName: "Robert Johnson",
          timestamp: new Date("2024-01-20T16:45:00"),
        },
      ],
    },
    {
      id: "2",
      farmerId: "f2",
      farmerName: "Maria Garcia",
      subject: "Harvest Schedule",
      content:
        "Could you please help me schedule the harvest for my tomato fields? I estimate about 2000kg ready for harvest.",
      priority: "medium",
      status: "read",
      createdAt: new Date("2024-01-19T14:15:00"),
      conversation: [
        {
          id: "c4",
          content:
            "Could you please help me schedule the harvest for my tomato fields? I estimate about 2000kg ready for harvest.",
          sender: "farmer",
          senderName: "Maria Garcia",
          timestamp: new Date("2024-01-19T14:15:00"),
        },
      ],
    },
    {
      id: "3",
      farmerId: "f3",
      farmerName: "David Chen",
      subject: "Weather Concerns",
      content:
        "The recent weather patterns are concerning. Do you have any recommendations for protecting crops from the upcoming storm?",
      priority: "high",
      status: "unread",
      createdAt: new Date("2024-01-18T09:45:00"),
      conversation: [
        {
          id: "c5",
          content:
            "The recent weather patterns are concerning. Do you have any recommendations for protecting crops from the upcoming storm?",
          sender: "farmer",
          senderName: "David Chen",
          timestamp: new Date("2024-01-18T09:45:00"),
        },
      ],
    },
  ]);

  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [replyText, setReplyText] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const markAsRead = (messageId: string) => {
    setMessages(
      messages.map((msg) =>
        msg.id === messageId ? { ...msg, status: "read" } : msg,
      ),
    );
  };

  const markAsReplied = (messageId: string) => {
    setMessages(
      messages.map((msg) =>
        msg.id === messageId ? { ...msg, status: "replied" } : msg,
      ),
    );
  };

  const sendReply = (messageId: string) => {
    if (!replyText.trim()) return;

    const newConversationEntry: ConversationEntry = {
      id: `c${Date.now()}`,
      content: replyText,
      sender: "supervisor",
      senderName: "System Supervisor",
      timestamp: new Date(),
    };

    // Add reply to conversation and mark as replied
    setMessages(
      messages.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              status: "replied",
              conversation: [...msg.conversation, newConversationEntry],
            }
          : msg,
      ),
    );

    // Update selected message to show new reply immediately
    if (selectedMessage && selectedMessage.id === messageId) {
      setSelectedMessage({
        ...selectedMessage,
        status: "replied",
        conversation: [...selectedMessage.conversation, newConversationEntry],
      });
    }

    // Clear reply text
    setReplyText("");

    console.log(`Reply sent to message ${messageId}:`, replyText);
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "high":
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case "medium":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <MessageSquare className="h-4 w-4 text-green-500" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "replied":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "read":
        return <MessageSquare className="h-4 w-4 text-blue-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Helpdesk</h1>
        <p className="text-muted-foreground">
          Manage and respond to farmer inquiries and support requests.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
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
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Unread Messages
            </CardTitle>
            <MailWarning className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {messages.filter((m) => m.status === "unread").length}
            </div>
            <p className="text-xs text-muted-foreground">
              Requires your attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Read Messages</CardTitle>
            <MailOpen className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {
                messages.filter(
                  (m) => m.status === "read" || m.status === "replied",
                ).length
              }
            </div>
            <p className="text-xs text-muted-foreground">
              Already viewed messages
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Farmer Messages</CardTitle>
          <CardDescription>
            All messages from farmers requiring attention.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Farmer</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {messages.map((message) => (
                <TableRow key={message.id}>
                  <TableCell className="font-medium">
                    {message.farmerName}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {message.subject}
                      {message.conversation.length > 1 && (
                        <Badge variant="outline" className="text-xs">
                          {message.conversation.length} messages
                        </Badge>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getPriorityIcon(message.priority)}
                      <Badge
                        variant={
                          message.priority === "high"
                            ? "destructive"
                            : message.priority === "medium"
                              ? "default"
                              : "secondary"
                        }
                      >
                        {message.priority}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(message.status)}
                      <Badge
                        variant={
                          message.status === "replied"
                            ? "default"
                            : message.status === "read"
                              ? "secondary"
                              : "destructive"
                        }
                      >
                        {message.status}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    {message.createdAt.toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedMessage(message);
                            if (message.status === "unread") {
                              markAsRead(message.id);
                            }
                            setIsDialogOpen(true);
                          }}
                        >
                          View
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                        <DialogHeader>
                          <DialogTitle>{selectedMessage?.subject}</DialogTitle>
                          <DialogDescription>
                            Conversation with {selectedMessage?.farmerName} •
                            Started{" "}
                            {selectedMessage?.createdAt.toLocaleString()}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          {/* Conversation History */}
                          <div className="space-y-3 max-h-96 overflow-y-auto">
                            <Label className="text-sm font-medium">
                              Conversation History
                            </Label>
                            {selectedMessage?.conversation.map((entry) => (
                              <div
                                key={entry.id}
                                className={`p-4 rounded-lg ${
                                  entry.sender === "farmer"
                                    ? "bg-blue-50 border-l-4 border-blue-500"
                                    : "bg-green-50 border-l-4 border-green-500"
                                }`}
                              >
                                <div className="flex items-center gap-2 mb-2">
                                  {entry.sender === "farmer" ? (
                                    <User className="h-4 w-4 text-blue-600" />
                                  ) : (
                                    <UserCheck className="h-4 w-4 text-green-600" />
                                  )}
                                  <span className="font-medium text-sm">
                                    {entry.senderName}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    {entry.timestamp.toLocaleString()}
                                  </span>
                                </div>
                                <p className="text-sm">{entry.content}</p>
                              </div>
                            ))}
                          </div>

                          {/* Reply Section */}
                          {selectedMessage?.status !== "replied" ||
                          selectedMessage?.conversation.length === 1 ? (
                            <div className="space-y-3 border-t pt-4">
                              <Label htmlFor="reply">Send Reply</Label>
                              <Textarea
                                id="reply"
                                placeholder="Type your reply here..."
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                className="min-h-[100px]"
                              />
                              <div className="flex gap-2">
                                <Button
                                  onClick={() =>
                                    selectedMessage &&
                                    sendReply(selectedMessage.id)
                                  }
                                  disabled={!replyText.trim()}
                                  className="flex items-center gap-2"
                                >
                                  <Send className="h-4 w-4" />
                                  Send Reply
                                </Button>
                                <Button
                                  variant="outline"
                                  onClick={() =>
                                    selectedMessage &&
                                    markAsReplied(selectedMessage.id)
                                  }
                                >
                                  Mark as Replied
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="border-t pt-4">
                              <div className="space-y-3">
                                <Label htmlFor="reply">
                                  Send Another Reply
                                </Label>
                                <Textarea
                                  id="reply"
                                  placeholder="Type your reply here..."
                                  value={replyText}
                                  onChange={(e) => setReplyText(e.target.value)}
                                  className="min-h-[100px]"
                                />
                                <Button
                                  onClick={() =>
                                    selectedMessage &&
                                    sendReply(selectedMessage.id)
                                  }
                                  disabled={!replyText.trim()}
                                  className="flex items-center gap-2"
                                >
                                  <Send className="h-4 w-4" />
                                  Send Reply
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      </DialogContent>
                    </Dialog>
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

export default Helpdesk;
