// Simple test service worker without Firebase
console.log('Test service worker loaded successfully');

self.addEventListener('install', (event) => {
  console.log('Test service worker installing');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('Test service worker activating');
  event.waitUntil(self.clients.claim());
});

self.addEventListener('message', (event) => {
  console.log('Test service worker received message:', event.data);

  if (event.data && event.data.type === 'TEST_MESSAGE') {
    event.ports[0].postMessage({
      type: 'TEST_RESPONSE',
      message: 'Service worker is working correctly!'
    });
  }
});

console.log('Test service worker setup complete');
