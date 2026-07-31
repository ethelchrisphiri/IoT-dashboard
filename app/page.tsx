"use client";
import React, { useState, useEffect, useRef } from "react";
import mqtt from "mqtt";
import { Thermometer, Droplets, Radio, ShieldAlert } from "lucide-react";

export default function Dashboard() {
  const [isOnline, setIsOnline] = useState(false);
  const [temperature, setTemperature] = useState<number | null>(null);
  const [humidity, setHumidity] = useState<number | null>(null);
  const [relay1, setRelay1] = useState(false);
  const [relay2, setRelay2] = useState(false);

  const watchdogTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const client = mqtt.connect("wss://://hivemq.com", {

    });

    client.on("connect", () => {
      console.log("Connected to MQTT Broker");
      client.subscribe("device/telemetry");
      client.subscribe("device/relays/state");
    });

    client.on("message", (topic, message) => {
      try {
        const payload = JSON.parse(message.toString());

        if (topic === "device/telemetry") {
          if (watchdogTimer.current) clearTimeout(watchdogTimer.current);

          setIsOnline(true);
          setTemperature(payload.temperature);
          setHumidity(payload.humidity);

          watchdogTimer.current = setTimeout(() => {
            setIsOnline(false);
            setTemperature(null);
            setHumidity(null);
          }, 8000);
        }

        if (topic === "device/relays/state") {
          setRelay1(payload.relay1);
          setRelay2(payload.relay2);
        }
      } catch (err) {
        console.error("Payload parse error:", err);
      }
    });

    return () => {
      client.end();
      if (watchdogTimer.current) clearTimeout(watchdogTimer.current);
    };
  }, []);

  const toggleRelay = (relayId: number, currentState: boolean) => {
    if (!isOnline) return;
    
    const client = mqtt.connect("wss://://hivemq.com", {

    });
    
    const topic = `device/relays/control/${relayId}`;
    const command = JSON.stringify({ status: !currentState ? "ON" : "OFF" });
    client.publish(topic, command);
  };
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 p-4 md:p-8 flex flex-col items-center justify-start antialiased">
      <div className="w-full max-w-5xl bg-white border border-gray-200 rounded-xl shadow-sm p-6 md:p-8 mt-4">
        
        <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 pb-6 mb-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              IoT Dashboard
            </h1>
            <p className="text-sm text-gray-500 font-medium">
              IoT : Monitoring
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase">STATUS:</span>
            <div
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full font-bold text-sm border transition-all ${
                isOnline
                  ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                  : "bg-rose-50 text-rose-600 border-rose-200"
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${isOnline ? "bg-emerald-500" : "bg-rose-500"}`} />
              {isOnline ? "ONLINE" : "OFFLINE"}
            </div>
          </div>
        </header>

        {!isOnline && (
          <div className="w-full bg-rose-50 border border-rose-200 rounded-lg px-4 py-3 mb-6 flex items-center gap-3 text-rose-700 text-sm font-medium">
            <ShieldAlert className="h-5 w-5 text-rose-500 shrink-0" />
            <span>ESP32 Hardware disconnected.</span>
          </div>
        )}

        <main className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className={`p-6 bg-white border rounded-xl transition-all relative ${
              isOnline ? "border-gray-200 shadow-sm" : "border-gray-200/60 opacity-50 bg-gray-50/50"
            }`}>
              <div className="flex items-center justify-between text-gray-400 mb-4">
                <span className="text-xs font-bold text-gray-500 tracking-wider uppercase">TEMPERATURE CARD</span>
                <Thermometer className={`h-5 w-5 ${isOnline ? "text-orange-400" : "text-gray-400"}`} />
              </div>
              <div className="text-4xl font-extrabold text-gray-900 tracking-tight font-sans">
                {isOnline && temperature !== null ? `${temperature.toFixed(1)} °C` : "24.0 °C"}
              </div>
            </div>

            <div className={`p-6 bg-white border rounded-xl transition-all relative ${
              isOnline ? "border-gray-200 shadow-sm" : "border-gray-200/60 opacity-50 bg-gray-50/50"
            }`}>
              <div className="flex items-center justify-between text-gray-400 mb-4">
                <span className="text-xs font-bold text-gray-500 tracking-wider uppercase">HUMIDITY CARD</span>
                <Droplets className={`h-5 w-5 ${isOnline ? "text-blue-500" : "text-gray-400"}`} />
              </div>
              <div className="text-4xl font-extrabold text-gray-900 tracking-tight font-sans">
                {isOnline && humidity !== null ? `${humidity.toFixed(1)} %` : "38.2 %"}
              </div>
            </div>
          </div>
          <div className={`p-6 bg-white border rounded-xl shadow-sm ${
            isOnline ? "border-gray-200" : "border-gray-200/60"
          }`}>
            <div className="flex items-center gap-2 mb-4">
              <Radio className="h-4 w-4 text-indigo-600" />
              <h2 className="text-xs font-bold text-gray-700 tracking-wider uppercase">
                RELAY CHANNELS CONTROL
              </h2>
            </div>

            <div className="space-y-4">
              
              <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200/80">
                <div className="flex items-center gap-6">
                  <button
                    disabled={!isOnline}
                    onClick={() => toggleRelay(1, relay1)}
                    className={`w-28 py-2 text-xs font-bold rounded-md tracking-wide transition-all border ${
                      !isOnline
                        ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                        : relay1
                          ? "bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700 shadow-sm"
                          : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {!isOnline ? "LOCKED" : relay1 ? "Toggle OFF" : "Toggle ON"}
                  </button>
                  <span className="text-sm font-medium text-gray-700">Channel 1</span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-400 font-mono">State Indicator:</span>
                  <div className={`px-2.5 py-1 rounded text-xs font-mono font-semibold border ${
                    !isOnline
                      ? "bg-gray-50 text-gray-400 border-gray-200"
                      : relay1
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-gray-50 text-gray-500 border-gray-200"
                  }`}>
                    {!isOnline ? "UNKNOWN" : relay1 ? "ON (Green Light)" : "OFF (Dim Gray)"}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200/80">
                <div className="flex items-center gap-6">
                  <button
                    disabled={!isOnline}
                    onClick={() => toggleRelay(2, relay2)}
                    className={`w-28 py-2 text-xs font-bold rounded-md tracking-wide transition-all border ${
                      !isOnline
                        ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
                        : relay2
                          ? "bg-indigo-600 border-indigo-600 text-white hover:bg-indigo-700 shadow-sm"
                          : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {!isOnline ? "LOCKED" : relay2 ? "Toggle OFF" : "Toggle ON"}
                  </button>
                  <span className="text-sm font-medium text-gray-700">Channel 2</span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-400 font-mono">State Indicator:</span>
                  <div className={`px-2.5 py-1 rounded text-xs font-mono font-semibold border ${
                    !isOnline
                      ? "bg-gray-50 text-gray-400 border-gray-200"
                      : relay2
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-gray-50 text-gray-500 border-gray-200"
                  }`}>
                    {!isOnline ? "UNKNOWN" : relay2 ? "ON (Green Light)" : "OFF (Dim Gray)"}
                  </div>
                </div>
              </div>

            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
