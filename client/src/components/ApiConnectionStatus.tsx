
import { useEffect, useState } from "react";
import { checkApiHealth } from "../services/health.api";

type ConnectionStatus = "checking" | "connected" | "disconnected";

function ApiConnectionStatus() {
  const [status, setStatus] = useState<ConnectionStatus>("checking");

  useEffect(() => {
    let mounted = true;

    const checkConnection = async () => {
      try {
        await checkApiHealth();

        if (mounted) {
          setStatus("connected");
        }
      } catch {
        if (mounted) {
          setStatus("disconnected");
        }
      }
    };

    void checkConnection();

    return () => {
      mounted = false;
    };
  }, []);

  const labels: Record<ConnectionStatus, string> = {
    checking: "Connecting to backend...",
    connected: "Backend connected",
    disconnected: "Backend disconnected",
  };

  return (
    <span
      className={`api-status api-status-${status}`}
      title="Express API connection"
    >
      <span className="api-status-dot" />
      {labels[status]}
    </span>
  );
}

export default ApiConnectionStatus;
