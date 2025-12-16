import { useState, useEffect } from 'react';

const LANYARD_API = 'https://api.lanyard.rest/v1/users';

/**
 * Hook to fetch Discord presence from Lanyard
 * @param {string} discordId - The Discord user ID
 * @param {boolean} enabled - Whether to fetch presence
 * @returns {object} - { data, isLoading, error }
 */
export default function useDiscordPresence(discordId, enabled = true) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!discordId || !enabled) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;
    let ws = null;

    const fetchPresence = async () => {
      try {
        // Initial REST fetch
        const response = await fetch(`${LANYARD_API}/${discordId}`);
        const result = await response.json();

        if (!isMounted) return;

        if (result.success) {
          setData(result.data);
          setError(null);
        } else {
          setError(result.error?.message || 'User not found on Lanyard');
        }
      } catch (err) {
        if (isMounted) {
          setError('Failed to fetch Discord presence');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    // Connect to WebSocket for real-time updates
    const connectWebSocket = () => {
      try {
        ws = new WebSocket('wss://api.lanyard.rest/socket');

        ws.onopen = () => {
          // Subscribe to user's presence
          ws.send(JSON.stringify({
            op: 2,
            d: {
              subscribe_to_id: discordId,
            },
          }));
        };

        ws.onmessage = (event) => {
          const message = JSON.parse(event.data);

          // Handle heartbeat
          if (message.op === 1) {
            setInterval(() => {
              if (ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ op: 3 }));
              }
            }, message.d.heartbeat_interval);
          }

          // Handle presence update
          if (message.op === 0 && message.t === 'INIT_STATE') {
            if (isMounted && message.d) {
              setData(message.d);
              setIsLoading(false);
            }
          }

          if (message.op === 0 && message.t === 'PRESENCE_UPDATE') {
            if (isMounted && message.d) {
              setData(message.d);
            }
          }
        };

        ws.onerror = () => {
          // Fall back to REST API on WebSocket error
          fetchPresence();
        };

        ws.onclose = () => {
          // Reconnect after 5 seconds
          if (isMounted) {
            setTimeout(connectWebSocket, 5000);
          }
        };
      } catch (err) {
        // Fall back to REST API
        fetchPresence();
      }
    };

    // Start with REST fetch, then connect WebSocket
    fetchPresence();
    connectWebSocket();

    return () => {
      isMounted = false;
      if (ws) {
        ws.close();
      }
    };
  }, [discordId, enabled]);

  return { data, isLoading, error };
}

/**
 * Get status color based on Discord status
 */
export const getStatusColor = (status) => {
  switch (status) {
    case 'online':
      return '#22c55e'; // Green
    case 'idle':
      return '#eab308'; // Yellow
    case 'dnd':
      return '#ef4444'; // Red
    case 'offline':
    default:
      return '#6b7280'; // Gray
  }
};

/**
 * Get status label
 */
export const getStatusLabel = (status) => {
  switch (status) {
    case 'online':
      return 'Online';
    case 'idle':
      return 'Away';
    case 'dnd':
      return 'Do Not Disturb';
    case 'offline':
    default:
      return 'Offline';
  }
};
