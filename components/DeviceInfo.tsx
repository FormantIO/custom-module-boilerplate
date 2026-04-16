"use client";

import { useEffect, useState } from "react";
import { Authentication, Fleet } from "@formant/data-sdk";

interface DeviceState {
  id: string;
  name: string;
}

export default function DeviceInfo() {
  const [device, setDevice] = useState<DeviceState | null>(null);
  const [devices, setDevices] = useState<DeviceState[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const email = process.env.NEXT_PUBLIC_FORMANT_EMAIL;
        const password = process.env.NEXT_PUBLIC_FORMANT_PASSWORD;

        if (email && password) {
          // Standalone mode: login with credentials (local dev only)
          await Authentication.login(email, password);
          setIsStandalone(true);

          // No "current device" outside a Formant view, so list all devices
          const allDevices = await Fleet.getDevices();
          const deviceList = allDevices.map((d) => ({
            id: d.id,
            name: d.name || d.id,
          }));
          setDevices(deviceList);

          if (deviceList.length > 0) {
            setDevice(deviceList[0]);
          } else {
            setError("No devices found in this organization.");
          }
        } else {
          // Embedded mode: Formant dashboard passes auth via postMessage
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

  // ---------------------------------------------------------------
  // This is a minimal example. Replace everything below with your
  // own module UI. The `device` object gives you `device.id` and
  // `device.name` from the Formant view context.
  // ---------------------------------------------------------------

  return (
    <div className="rounded-lg border border-gray-700 bg-gray-900 p-6 space-y-3 text-white max-w-md w-full">
      <h2 className="text-lg font-semibold">Device Info</h2>

      {isStandalone && devices.length > 1 && (
        <div className="space-y-1">
          <label className="text-xs text-gray-400">Select Device</label>
          <select
            className="w-full bg-gray-800 border border-gray-600 rounded px-3 py-2 text-sm"
            value={device.id}
            onChange={(e) => {
              const selected = devices.find((d) => d.id === e.target.value);
              if (selected) setDevice(selected);
            }}
          >
            {devices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
      )}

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
