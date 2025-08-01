"use client"

import { useState, useCallback, useRef } from "react"

interface BluetoothDevice {
  name?: string
  id: string
  gatt?: BluetoothRemoteGATTServer
}

export function useBluetooth() {
  const [isConnected, setIsConnected] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [deviceName, setDeviceName] = useState<string | null>(null)
  const [connectionError, setConnectionError] = useState<string | null>(null)

  const deviceRef = useRef<BluetoothDevice | null>(null)
  const characteristicRef = useRef<BluetoothRemoteGATTCharacteristic | null>(null)
  const onDataReceivedRef = useRef<((data: string) => void) | null>(null)
  const dataBufferRef = useRef<string>("")

  const connect = useCallback(async () => {
    if (!navigator.bluetooth) {
      setConnectionError("Web Bluetooth is not supported in this browser")
      return
    }

    setIsConnecting(true)
    setConnectionError(null)

    try {
      // Request device with broader filter options for your Arduino setup
      const device = await navigator.bluetooth.requestDevice({
        filters: [
          { namePrefix: "PowerMonitor" },
          { namePrefix: "JDY-23" },
          { namePrefix: "PZEM" },
          { namePrefix: "PowerMon" }, // Shortened name
          { namePrefix: "BLE" }, // Generic BLE device
        ],
        optionalServices: [
          "0000ffe0-0000-1000-8000-00805f9b34fb", // JDY-23 service
          "6e400001-b5a3-f393-e0a9-e50e24dcca9e", // Nordic UART service
          "0000fff0-0000-1000-8000-00805f9b34fb", // Alternative service
        ],
      })

      deviceRef.current = device as BluetoothDevice
      setDeviceName(device.name || "Unknown Device")

      // Connect to GATT server
      const server = await device.gatt?.connect()
      if (!server) throw new Error("Failed to connect to GATT server")

      // Get service and characteristic
      let service, characteristic
      try {
        // Try JDY-23 service first
        service = await server.getPrimaryService("0000ffe0-0000-1000-8000-00805f9b34fb")
        characteristic = await service.getCharacteristic("0000ffe1-0000-1000-8000-00805f9b34fb")
      } catch {
        try {
          // Fallback to Nordic UART service
          service = await server.getPrimaryService("6e400001-b5a3-f393-e0a9-e50e24dcca9e")
          characteristic = await service.getCharacteristic("6e400003-b5a3-f393-e0a9-e50e24dcca9e")
        } catch {
          // Try alternative service
          service = await server.getPrimaryService("0000fff0-0000-1000-8000-00805f9b34fb")
          characteristic = await service.getCharacteristic("0000fff1-0000-1000-8000-00805f9b34fb")
        }
      }

      characteristicRef.current = characteristic

      // Start notifications
      await characteristic.startNotifications()
      characteristic.addEventListener("characteristicvaluechanged", handleDataReceived)

      // Handle disconnection
      device.addEventListener("gattserverdisconnected", handleDisconnection)

      setIsConnected(true)
      setConnectionError(null)

      // Send initial commands to start data transmission
      setTimeout(() => {
        sendCommand("STATUS") // Request status
        setTimeout(() => sendCommand("START"), 500) // Start data logging
        setTimeout(() => sendCommand("REALTIME"), 1000) // Enable real-time mode
      }, 1000)
    } catch (error) {
      console.error("Bluetooth connection error:", error)
      setConnectionError(error instanceof Error ? error.message : "Failed to connect to device")
    } finally {
      setIsConnecting(false)
    }
  }, [])

  const disconnect = useCallback(async () => {
    if (deviceRef.current?.gatt?.connected) {
      await deviceRef.current.gatt.disconnect()
    }
    handleDisconnection()
  }, [])

  const handleDisconnection = useCallback(() => {
    setIsConnected(false)
    setDeviceName(null)
    deviceRef.current = null
    characteristicRef.current = null
    dataBufferRef.current = ""
  }, [])

  const handleDataReceived = useCallback((event: Event) => {
    const target = event.target as BluetoothRemoteGATTCharacteristic
    const value = target.value
    if (value) {
      const decoder = new TextDecoder()
      const chunk = decoder.decode(value)

      // Add to buffer
      dataBufferRef.current += chunk

      // Process complete messages (ending with newline)
      const messages = dataBufferRef.current.split("\n")

      // Keep the last incomplete message in buffer
      dataBufferRef.current = messages.pop() || ""

      // Process complete messages
      messages.forEach((message) => {
        if (message.trim().length > 0) {
          console.log("BLE RX:", message.trim()) // Debug log
          onDataReceivedRef.current?.(message.trim())
        }
      })
    }
  }, [])

  const sendCommand = useCallback(
    async (command: string) => {
      if (!characteristicRef.current || !isConnected) {
        console.error("Device not connected")
        throw new Error("Device not connected")
      }

      try {
        const encoder = new TextEncoder()
        const data = encoder.encode(command + "\n")
        await characteristicRef.current.writeValue(data)
        console.log("BLE TX:", command) // Debug log
      } catch (error) {
        console.error("Failed to send command:", error)
        throw error
      }
    },
    [isConnected],
  )

  const setDataHandler = useCallback((handler: (data: string) => void) => {
    onDataReceivedRef.current = handler
  }, [])

  return {
    isConnected,
    isConnecting,
    deviceName,
    connectionError,
    connect,
    disconnect,
    sendCommand,
    setDataHandler,
  }
}
