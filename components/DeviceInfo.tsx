"use client";

import { useEffect, useState } from "react";
import { Authentication, Fleet } from "@formant/data-sdk";

interface DeviceState {
  id: string;
  name: string;
}

export default function DeviceInfo() {
  const [device, setDevice] = useState<DeviceState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      try {
        await Authentication.waitTilAuthenticated();

        const currentDevice = await Fleet.getCurrentDevice();
        if (currentDevice) {
          setDevice({
            id: currentDevice.id,
            name: currentDevice.name || currentDevice.id,
          });
        } else {
          setError("No device found in this view context.");
        }
      } catch (err) {
        console.error("Failed to get device:", err);
        setError("Failed to authenticate or retrieve device.");
      } finally {
        setLoading(false);
      }
    };

    init();
  }, []);

  if (loading) {
    return (
      <div className="text-sm text-gray-400 animate-pulse">
        Connecting to Formant...
      </div>
    );
  }

  if (error) {
    return <div className="text-sm text-red-400">{error}</div>;
  }

  if (!device) return null;

  return (
    <div className="rounded-lg border border-gray-700 bg-gray-900 p-6 space-y-3 text-white max-w-md w-full">
      <h2 className="text-lg font-semibold">Device Info</h2>
      <div className="space-y-2 text-sm">
        <div>
          <span className="text-gray-400">Device ID: </span>
          <span className="font-mono">{device.id}</span>
        </div>
        <div>
          <span className="text-gray-400">Device Name: </span>
          <span className="font-medium">{device.name}</span>
        </div>
      </div>
    </div>
  );
}
