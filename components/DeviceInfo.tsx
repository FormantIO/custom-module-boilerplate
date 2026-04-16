"use client";

import { useEffect, useState } from "react";
import { Authentication, Fleet } from "@formant/data-sdk";

type Theme = "light" | "dark";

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
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  useEffect(() => {
    const init = async () => {
      try {
        const email = process.env.NEXT_PUBLIC_FORMANT_EMAIL;
        const password = process.env.NEXT_PUBLIC_FORMANT_PASSWORD;

        if (email && password) {
          await Authentication.login(email, password);
          setIsStandalone(true);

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
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-950">
        <div className="text-sm text-gray-500 dark:text-gray-400 animate-pulse">
          Connecting to Formant...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white dark:bg-gray-950">
        <div className="text-sm text-red-500 dark:text-red-400">{error}</div>
      </div>
    );
  }

  if (!device) return null;

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 p-6 transition-colors">
      <div className="max-w-md mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Device Info
          </h2>
          <div className="flex gap-1">
            <button
              onClick={() => setTheme("light")}
              className={`px-3 py-1.5 text-xs rounded-l-md border transition-colors ${
                theme === "light"
                  ? "bg-gray-900 text-white border-gray-900 dark:bg-white dark:text-gray-900 dark:border-white"
                  : "bg-transparent text-gray-500 border-gray-300 dark:border-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              Light
            </button>
            <button
              onClick={() => setTheme("dark")}
              className={`px-3 py-1.5 text-xs rounded-r-md border transition-colors ${
                theme === "dark"
                  ? "bg-gray-900 text-white border-gray-900 dark:bg-white dark:text-gray-900 dark:border-white"
                  : "bg-transparent text-gray-500 border-gray-300 dark:border-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              Dark
            </button>
          </div>
        </div>

        {isStandalone && devices.length > 1 && (
          <div className="space-y-1">
            <label className="text-xs text-gray-500 dark:text-gray-400">
              Select Device
            </label>
            <select
              className="w-full bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded px-3 py-2 text-sm"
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

        <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 p-4 space-y-2 text-sm">
          <div>
            <span className="text-gray-500 dark:text-gray-400">
              Device ID:{" "}
            </span>
            <span className="font-mono text-gray-900 dark:text-white">
              {device.id}
            </span>
          </div>
          <div>
            <span className="text-gray-500 dark:text-gray-400">
              Device Name:{" "}
            </span>
            <span className="font-medium text-gray-900 dark:text-white">
              {device.name}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
