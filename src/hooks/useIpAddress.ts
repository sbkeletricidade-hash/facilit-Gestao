import { useState, useEffect } from "react";

export function useIpAddress(defaultIp = "179.184.21.111") {
  const [ipAddress, setIpAddress] = useState<string>(defaultIp);

  useEffect(() => {
    fetch("https://api.ipify.org?format=json")
      .then((r) => r.json())
      .then((data) => {
        if (data && data.ip) {
          setIpAddress(data.ip);
        }
      })
      .catch(() => {
        // Safe offline fallback
      });
  }, []);

  return ipAddress;
}
