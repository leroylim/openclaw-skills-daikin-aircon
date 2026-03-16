---
name: daikin_aircon
description: Control Daikin air conditioners over WiFi. Use when the user wants to control their Daikin AC units - turn on/off, set temperature, mode, fan speed, swing, or query status. Supports multiple devices with custom names.
---

# Daikin Aircon Controller

This skill controls Daikin air conditioners over local WiFi. It supports multiple devices, automatic discovery, and full control of all AC features.

## Device Management

### Adding a Device

Users can add devices in two ways:

1. **Discovery** - Scan the local network for Daikin devices:
   - Say "discover daikin devices" or use `daikin_discover`
   - The skill will find all Daikin AC units on the network
   - User can then add them with custom names

2. **Manual** - Add a device manually:
   - Say "add living room AC at 192.168.1.100" or use `daikin_add`
   - Provide: name, IP address, and optionally device type/key/password

### Device Types

| Type | Description | Authentication |
|------|-------------|----------------|
| brp069 | Standard WiFi adapter | None |
| brp072C | WiFi adapter with HTTPS | API key required |
| brp084 | Firmware 2.8.0+ adapters | None |
| airbase | Devices with zone support | None |
| skyfi | Legacy SkyFi devices | Password required |

### Finding the API Key (BRP072C)

For BRP072C devices, the API key is printed on a sticker inside the unit:
1. Remove the front grille from the indoor unit
2. Find the circuit board with the WiFi adapter
3. The API key is printed on a label

## Available Tools

### Discovery & Management

- **daikin_discover**: Scan the local network for Daikin devices using UDP broadcast. Returns list of found devices with IP, MAC, and name.

- **daikin_list**: List all configured devices with their names, IPs, and status.

- **daikin_add**: Add a new device. Parameters:
  - `name` (required): User-friendly name (e.g., "living-room", "bedroom")
  - `ip` (required): IP address
  - `type` (optional): Device type (brp069, brp072c, brp084, airbase, skyfi)
  - `key` (optional): API key for BRP072C devices
  - `password` (optional): Password for SkyFi devices

- **daikin_remove**: Remove a device by name.

- **daikin_set_default**: Set the default device for commands.

### Status & Control

All control tools require a `device` parameter (device name). If only one device is configured, it will be used automatically.

- **daikin_status**: Get current status of a device including power, mode, temperature, fan, and more.

- **daikin_power**: Turn device on or off.
  - `device`: Device name
  - `power`: "on" or "off"

- **daikin_mode**: Set operation mode.
  - `device`: Device name
  - `mode`: "auto", "cool", "heat", "dry", or "fan"

- **daikin_temperature**: Set target temperature.
  - `device`: Device name
  - `temperature`: Number between 10-32 (use decimal format like "22.5")

- **daikin_fan**: Set fan speed.
  - `device`: Device name
  - `rate`: "auto", "silence", "1", "2", "3", "4", "5"

- **daikin_swing**: Set fan swing mode.
  - `device`: Device name
  - `mode`: "off", "vertical", "horizontal", "3d"

- **daikin_powerful**: Toggle powerful mode (maximum cooling/heating).
  - `device`: Device name
  - `enabled`: "on" or "off"

- **daikin_econo**: Toggle econo mode (energy-efficient).
  - `device`: Device name
  - `enabled`: "on" or "off"

- **daikin_streamer**: Toggle streamer air purifier.
  - `device`: Device name
  - `enabled`: "on" or "off"

- **daikin_holiday**: Toggle holiday/away mode.
  - `device`: Device name
  - `enabled`: "on" or "off"

## Usage Examples

### First Time Setup

```
User: "Discover my Daikin aircons"
Agent: [Scans network...] Found 2 devices:
  - 192.168.1.101 (MAC: AABBCCDDEEFF)
  - 192.168.1.102 (MAC: 112233445566)
  
User: "Add the first one as living room"
Agent: Device "living-room" added at 192.168.1.101

User: "Add the second one as bedroom"
Agent: Device "bedroom" added at 192.168.1.102
```

### Controlling Devices

```
User: "Set living room to 22 degrees"
Agent: [Sets living-room AC to 22°C in cool mode]

User: "Turn off bedroom"
Agent: [Turns off bedroom AC]

User: "What's the temperature in living room?"
Agent: [daikin_status shows current temp]

User: "Turn on powerful mode in living room"
Agent: [Enables powerful mode]
```

### Device with API Key (BRP072C)

```
User: "Add my Daikin AC at 192.168.1.100 with API key ABC123"
Agent: Device "default" added at 192.168.1.100 (type: brp072c)
```

## Temperature Format

When setting temperature, always use decimal format:
- ✅ Correct: "22.5", "23.0"
- ❌ May not work: "22"

## Troubleshooting

- **Device not found**: Ensure the device is on the same network subnet
- **Connection timeout**: Check the IP address is correct and device is reachable
- **Authentication failed**: For BRP072C, verify the API key is correct
- **Discovery finds no devices**: Some routers block UDP broadcasts; try manual IP entry

## State

This skill maintains device configuration in `data/devices.json`. The configuration persists across sessions.
