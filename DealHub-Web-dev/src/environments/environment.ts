export const environment = {
  production: false,
  // Use absolute URL to ensure SSR works correctly
  apiUrl: 'https://localhost:7068/api',
  // SignalR hub URL for real-time features
  signalRHubUrl: 'https://localhost:7068/hubs/dealhub',
};
