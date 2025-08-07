import React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  showNotificationToast,
  showHarvestNotificationToast,
  showSystemNotificationToast,
  showSuccessToast,
  showWarningToast,
  playNotificationSound,
} from "@/utils/notificationToast";
import { Bell, Wheat, Settings, CheckCircle, AlertTriangle, Volume2 } from "lucide-react";

const ToastTest = () => {
  const testHarvestNotification = () => {
    showHarvestNotificationToast({
      title: "New Rice Harvest Available",
      message: "High quality rice harvest ready for immediate pickup.",
      farmerName: "John Silva",
      location: "Kandy District",
    });
  };

  const testSystemNotification = () => {
    showSystemNotificationToast(
      "System Update",
      "New features have been added to the dashboard. Check them out!"
    );
  };

  const testSuccessNotification = () => {
    showSuccessToast(
      "Payment Processed",
      "Farmer payment has been successfully processed and sent."
    );
  };

  const testWarningNotification = () => {
    showWarningToast(
      "Weather Alert",
      "Heavy rain expected in the next 24 hours. Advise farmers to secure harvests."
    );
  };

  const testCustomNotification = () => {
    showNotificationToast({
      title: "Custom Notification",
      message: "This is a custom notification with a custom action.",
      type: "info",
      actionUrl: "/dashboard",
      actionLabel: "Go to Dashboard",
      duration: 5000,
    });
  };

  const testNotificationSound = () => {
    playNotificationSound();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="w-6 h-6" />
            Toast Notification Tester
          </CardTitle>
          <CardDescription>
            Test different types of toast notifications with sound and actions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Harvest Notification */}
            <Card className="p-4">
              <div className="text-center space-y-3">
                <Wheat className="w-8 h-8 mx-auto text-green-600" />
                <h3 className="font-semibold">Harvest Notification</h3>
                <p className="text-sm text-gray-600">
                  Shows when farmers submit new harvest requests
                </p>
                <Button onClick={testHarvestNotification} className="w-full" variant="default">
                  Test Harvest Toast
                </Button>
              </div>
            </Card>

            {/* System Notification */}
            <Card className="p-4">
              <div className="text-center space-y-3">
                <Settings className="w-8 h-8 mx-auto text-blue-600" />
                <h3 className="font-semibold">System Notification</h3>
                <p className="text-sm text-gray-600">
                  General system updates and announcements
                </p>
                <Button onClick={testSystemNotification} className="w-full" variant="outline">
                  Test System Toast
                </Button>
              </div>
            </Card>

            {/* Success Notification */}
            <Card className="p-4">
              <div className="text-center space-y-3">
                <CheckCircle className="w-8 h-8 mx-auto text-green-600" />
                <h3 className="font-semibold">Success Notification</h3>
                <p className="text-sm text-gray-600">
                  Confirmation of successful operations
                </p>
                <Button onClick={testSuccessNotification} className="w-full" variant="secondary">
                  Test Success Toast
                </Button>
              </div>
            </Card>

            {/* Warning Notification */}
            <Card className="p-4">
              <div className="text-center space-y-3">
                <AlertTriangle className="w-8 h-8 mx-auto text-yellow-600" />
                <h3 className="font-semibold">Warning Notification</h3>
                <p className="text-sm text-gray-600">
                  Important warnings and alerts
                </p>
                <Button onClick={testWarningNotification} className="w-full" variant="destructive">
                  Test Warning Toast
                </Button>
              </div>
            </Card>

            {/* Custom Notification */}
            <Card className="p-4">
              <div className="text-center space-y-3">
                <Bell className="w-8 h-8 mx-auto text-purple-600" />
                <h3 className="font-semibold">Custom Notification</h3>
                <p className="text-sm text-gray-600">
                  Custom notification with action button
                </p>
                <Button onClick={testCustomNotification} className="w-full" variant="outline">
                  Test Custom Toast
                </Button>
              </div>
            </Card>

            {/* Sound Test */}
            <Card className="p-4">
              <div className="text-center space-y-3">
                <Volume2 className="w-8 h-8 mx-auto text-indigo-600" />
                <h3 className="font-semibold">Notification Sound</h3>
                <p className="text-sm text-gray-600">
                  Test the notification sound effect
                </p>
                <Button onClick={testNotificationSound} className="w-full" variant="outline">
                  Test Sound
                </Button>
              </div>
            </Card>
          </div>

          {/* Instructions */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="text-lg">Testing Instructions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <p>🔔 <strong>Toast Notifications:</strong> Appear in the bottom-right corner with different styles based on type</p>
                <p>🌾 <strong>Harvest Toasts:</strong> Green theme with harvest icon and action button to view harvest requests</p>
                <p>🔧 <strong>System Toasts:</strong> Blue theme for general system notifications</p>
                <p>✅ <strong>Success Toasts:</strong> Green theme for successful operations (shorter duration)</p>
                <p>⚠️ <strong>Warning Toasts:</strong> Yellow/red theme for important alerts (longer duration)</p>
                <p>🔊 <strong>Sound:</strong> Plays a brief beep sound for important notifications</p>
                <p>👆 <strong>Actions:</strong> Click action buttons to navigate to relevant pages</p>
              </div>
            </CardContent>
          </Card>

          {/* Real Notification Test */}
          <Card className="mt-6 bg-blue-50 border-blue-200">
            <CardHeader>
              <CardTitle className="text-lg text-blue-800">Real FCM Test</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-blue-700 mb-4">
                To test real FCM notifications, go to the <strong>Notification Debugger</strong> and click
                "Simulate Mobile App Notification". This will trigger the cloud function and send an actual
                push notification that will show as a toast when received.
              </p>
              <Button
                onClick={() => window.location.href = "/notification-debug"}
                variant="outline"
                className="border-blue-300 text-blue-700 hover:bg-blue-100"
              >
                Go to FCM Debugger
              </Button>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
};

export default ToastTest;
