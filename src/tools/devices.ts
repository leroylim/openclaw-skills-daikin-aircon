import type { SkillTool } from '@openclaw/sdk';
import { getConfig, type DaikinDeviceConfig } from '../config.js';
import { getDeviceManager } from '../device.js';

export const daikinListTool: SkillTool = {
  name: 'daikin_list',
  description: 'List all configured Daikin air conditioner devices with their names, IP addresses, and connection status.',
  parameters: {
    type: 'object',
    properties: {},
  },
};

export async function daikinList(): Promise<string> {
  const config = getConfig();
  const devices = config.getDevices();
  const deviceManager = getDeviceManager();

  if (devices.length === 0) {
    return 'No devices configured. Use daikin_discover to find devices or daikin_add to add one manually.';
  }

  const defaultDevice = config.getDefaultDeviceName();
  let result = `Configured devices (${devices.length}):\n\n`;

  for (const device of devices) {
    const isDefault = device.name === defaultDevice;
    result += `${isDefault ? '★ ' : '- '}${device.name}\n`;
    result += `  IP: ${device.ip}\n`;
    result += `  Type: ${device.type || 'auto-detect'}\n`;
    if (device.key) result += `  API Key: configured\n`;
    if (device.password) result += `  Password: configured\n`;
    result += '\n';
  }

  return result;
}

export const daikinAddTool: SkillTool = {
  name: 'daikin_add',
  description: 'Add a new Daikin air conditioner device to the configuration.',
  parameters: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        description: 'User-friendly name for the device (e.g., living-room, bedroom)',
      },
      ip: {
        type: 'string',
        description: 'IP address of the Daikin device',
      },
      type: {
        type: 'string',
        enum: ['brp069', 'brp072c', 'brp084', 'airbase', 'skyfi'],
        description: 'Device type (optional, will auto-detect if not specified)',
      },
      key: {
        type: 'string',
        description: 'API key for BRP072C devices (required for HTTPS adapter)',
      },
      password: {
        type: 'string',
        description: 'Password for SkyFi devices',
      },
    },
    required: ['name', 'ip'],
  },
};

export async function daikinAdd(params: {
  name: string;
  ip: string;
  type?: 'brp069' | 'brp072c' | 'brp084' | 'airbase' | 'skyfi';
  key?: string;
  password?: string;
}): Promise<string> {
  const config = getConfig();

  const existing = config.getDevice(params.name);
  if (existing) {
    return `Device "${params.name}" already exists at IP ${existing.ip}. Use daikin_remove first to remove it, or daikin_update to change its settings.`;
  }

  const deviceConfig: DaikinDeviceConfig = {
    id: params.name.toLowerCase().replace(/\s+/g, '-'),
    name: params.name.toLowerCase().replace(/\s+/g, '-'),
    ip: params.ip,
    type: params.type,
    key: params.key,
    password: params.password,
  };

  config.addDevice(deviceConfig);

  let result = `Device "${params.name}" added successfully at ${params.ip}`;
  if (params.type) {
    result += ` (type: ${params.type})`;
  }
  result += '\n\nYou can now control this device using its name.';

  return result;
}

export const daikinRemoveTool: SkillTool = {
  name: 'daikin_remove',
  description: 'Remove a configured Daikin air conditioner device.',
  parameters: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        description: 'Name of the device to remove',
      },
    },
    required: ['name'],
  },
};

export async function daikinRemove(params: { name: string }): Promise<string> {
  const config = getConfig();
  const deviceManager = getDeviceManager();

  const device = config.getDevice(params.name);
  if (!device) {
    return `Device "${params.name}" not found. Use daikin_list to see available devices.`;
  }

  deviceManager.clearCache(device.id);
  config.removeDevice(params.name);

  return `Device "${params.name}" has been removed.`;
}

export const daikinSetDefaultTool: SkillTool = {
  name: 'daikin_set_default',
  description: 'Set the default device to use when no device name is specified.',
  parameters: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        description: 'Name of the device to set as default',
      },
    },
    required: ['name'],
  },
};

export async function daikinSetDefault(params: { name: string }): Promise<string> {
  const config = getConfig();

  const device = config.getDevice(params.name);
  if (!device) {
    return `Device "${params.name}" not found. Use daikin_list to see available devices.`;
  }

  config.setDefaultDevice(params.name);
  return `Default device set to "${params.name}". Commands without a device name will now use this device.`;
}
