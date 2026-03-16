import type { SkillTool } from '@openclaw/sdk';
import { getConfig } from '../config.js';
import { getDeviceManager } from '../device.js';
import { Appliance } from 'daikin-ts';

function getDeviceParam(config: getConfig, deviceName?: string) {
  let targetDevice;
  if (deviceName) {
    targetDevice = config.getDevice(deviceName);
    if (!targetDevice) {
      throw new Error(`Device "${deviceName}" not found. Use daikin_list to see available devices.`);
    }
  } else {
    targetDevice = config.getDefaultDevice();
    if (!targetDevice) {
      throw new Error('No device specified and no default device set. Use daikin_list to see available devices or specify a device name.');
    }
  }
  return targetDevice;
}

export const daikinPowerTool: SkillTool = {
  name: 'daikin_power',
  description: 'Turn a Daikin air conditioner on or off.',
  parameters: {
    type: 'object',
    properties: {
      device: {
        type: 'string',
        description: 'Name of the device (optional if only one device is configured)',
      },
      power: {
        type: 'string',
        enum: ['on', 'off'],
        description: 'Power state',
      },
    },
    required: ['power'],
  },
};

export async function daikinPower(params: { device?: string; power: 'on' | 'off' }): Promise<string> {
  const config = getConfig();
  const targetDevice = getDeviceParam(config, params.device);
  const deviceManager = getDeviceManager();
  const device = await deviceManager.getDevice(targetDevice);

  await device.set({ pow: params.power === 'on' ? '1' : '0' });

  return `${targetDevice.name} is now ${params.power.toUpperCase()}.`;
}

export const daikinModeTool: SkillTool = {
  name: 'daikin_mode',
  description: 'Set the operation mode of a Daikin air conditioner.',
  parameters: {
    type: 'object',
    properties: {
      device: {
        type: 'string',
        description: 'Name of the device (optional if only one device is configured)',
      },
      mode: {
        type: 'string',
        enum: ['auto', 'cool', 'heat', 'dry', 'fan'],
        description: 'Operation mode',
      },
    },
    required: ['mode'],
  },
};

export async function daikinMode(params: { device?: string; mode: 'auto' | 'cool' | 'heat' | 'dry' | 'fan' }): Promise<string> {
  const config = getConfig();
  const targetDevice = getDeviceParam(config, params.device);
  const deviceManager = getDeviceManager();
  const device = await deviceManager.getDevice(targetDevice);

  const modeMap: Record<string, string> = {
    auto: '0',
    cool: '3',
    heat: '4',
    dry: '2',
    fan: '6',
  };

  await device.set({ mode: modeMap[params.mode] });

  return `${targetDevice.name} mode set to ${params.mode.toUpperCase()}.`;
}

export const daikinTemperatureTool: SkillTool = {
  name: 'daikin_temperature',
  description: 'Set the target temperature of a Daikin air conditioner.',
  parameters: {
    type: 'object',
    properties: {
      device: {
        type: 'string',
        description: 'Name of the device (optional if only one device is configured)',
      },
      temperature: {
        type: 'number',
        description: 'Target temperature in Celsius (10-32, use decimal format like 22.5)',
      },
    },
    required: ['temperature'],
  },
};

export async function daikinTemperature(params: { device?: string; temperature: number }): Promise<string> {
  const config = getConfig();
  const targetDevice = getDeviceParam(config, params.device);
  const deviceManager = getDeviceManager();
  const device = await deviceManager.getDevice(targetDevice);

  const tempStr = params.temperature.toString();
  await device.set({ stemp: tempStr });

  return `${targetDevice.name} target temperature set to ${params.temperature}°C.`;
}

export const daikinFanTool: SkillTool = {
  name: 'daikin_fan',
  description: 'Set the fan speed of a Daikin air conditioner.',
  parameters: {
    type: 'object',
    properties: {
      device: {
        type: 'string',
        description: 'Name of the device (optional if only one device is configured)',
      },
      rate: {
        type: 'string',
        enum: ['auto', 'silence', '1', '2', '3', '4', '5'],
        description: 'Fan speed',
      },
    },
    required: ['rate'],
  },
};

export async function daikinFan(params: { device?: string; rate: 'auto' | 'silence' | '1' | '2' | '3' | '4' | '5' }): Promise<string> {
  const config = getConfig();
  const targetDevice = getDeviceParam(config, params.device);
  const deviceManager = getDeviceManager();
  const device = await deviceManager.getDevice(targetDevice);

  const fanMap: Record<string, string> = {
    auto: 'A',
    silence: 'B',
    '1': '3',
    '2': '4',
    '3': '5',
    '4': '6',
    '5': '7',
  };

  await device.set({ f_rate: fanMap[params.rate] });

  return `${targetDevice.name} fan speed set to ${params.rate.toUpperCase()}.`;
}

export const daikinSwingTool: SkillTool = {
  name: 'daikin_swing',
  description: 'Set the fan swing mode of a Daikin air conditioner.',
  parameters: {
    type: 'object',
    properties: {
      device: {
        type: 'string',
        description: 'Name of the device (optional if only one device is configured)',
      },
      mode: {
        type: 'string',
        enum: ['off', 'vertical', 'horizontal', '3d'],
        description: 'Swing mode',
      },
    },
    required: ['mode'],
  },
};

export async function daikinSwing(params: { device?: string; mode: 'off' | 'vertical' | 'horizontal' | '3d' }): Promise<string> {
  const config = getConfig();
  const targetDevice = getDeviceParam(config, params.device);
  const deviceManager = getDeviceManager();
  const device = await deviceManager.getDevice(targetDevice);

  const swingMap: Record<string, string> = {
    off: '0',
    vertical: '1',
    horizontal: '2',
    '3d': '3',
  };

  await device.set({ f_dir: swingMap[params.mode] });

  return `${targetDevice.name} swing mode set to ${params.mode.toUpperCase()}.`;
}

export const daikinPowerfulTool: SkillTool = {
  name: 'daikin_powerful',
  description: 'Toggle powerful mode (maximum cooling/heating) on a Daikin air conditioner.',
  parameters: {
    type: 'object',
    properties: {
      device: {
        type: 'string',
        description: 'Name of the device (optional if only one device is configured)',
      },
      enabled: {
        type: 'string',
        enum: ['on', 'off'],
        description: 'Enable or disable powerful mode',
      },
    },
    required: ['enabled'],
  },
};

export async function daikinPowerful(params: { device?: string; enabled: 'on' | 'off' }): Promise<string> {
  const config = getConfig();
  const targetDevice = getDeviceParam(config, params.device);
  const deviceManager = getDeviceManager();
  const device = await deviceManager.getDevice(targetDevice);

  await device.setAdvancedMode('powerful', params.enabled);

  return `${targetDevice.name} powerful mode ${params.enabled.toUpperCase()}.`;
}

export const daikinEconoTool: SkillTool = {
  name: 'daikin_econo',
  description: 'Toggle econo mode (energy-efficient) on a Daikin air conditioner.',
  parameters: {
    type: 'object',
    properties: {
      device: {
        type: 'string',
        description: 'Name of the device (optional if only one device is configured)',
      },
      enabled: {
        type: 'string',
        enum: ['on', 'off'],
        description: 'Enable or disable econo mode',
      },
    },
    required: ['enabled'],
  },
};

export async function daikinEcono(params: { device?: string; enabled: 'on' | 'off' }): Promise<string> {
  const config = getConfig();
  const targetDevice = getDeviceParam(config, params.device);
  const deviceManager = getDeviceManager();
  const device = await deviceManager.getDevice(targetDevice);

  await device.setAdvancedMode('econo', params.enabled);

  return `${targetDevice.name} econo mode ${params.enabled.toUpperCase()}.`;
}

export const daikinStreamerTool: SkillTool = {
  name: 'daikin_streamer',
  description: 'Toggle streamer air purifier on a Daikin air conditioner.',
  parameters: {
    type: 'object',
    properties: {
      device: {
        type: 'string',
        description: 'Name of the device (optional if only one device is configured)',
      },
      enabled: {
        type: 'string',
        enum: ['on', 'off'],
        description: 'Enable or disable streamer',
      },
    },
    required: ['enabled'],
  },
};

export async function daikinStreamer(params: { device?: string; enabled: 'on' | 'off' }): Promise<string> {
  const config = getConfig();
  const targetDevice = getDeviceParam(config, params.device);
  const deviceManager = getDeviceManager();
  const device = await deviceManager.getDevice(targetDevice);

  await device.setStreamer(params.enabled);

  return `${targetDevice.name} streamer ${params.enabled.toUpperCase()}.`;
}

export const daikinHolidayTool: SkillTool = {
  name: 'daikin_holiday',
  description: 'Toggle holiday/away mode on a Daikin air conditioner.',
  parameters: {
    type: 'object',
    properties: {
      device: {
        type: 'string',
        description: 'Name of the device (optional if only one device is configured)',
      },
      enabled: {
        type: 'string',
        enum: ['on', 'off'],
        description: 'Enable or disable holiday mode',
      },
    },
    required: ['enabled'],
  },
};

export async function daikinHoliday(params: { device?: string; enabled: 'on' | 'off' }): Promise<string> {
  const config = getConfig();
  const targetDevice = getDeviceParam(config, params.device);
  const deviceManager = getDeviceManager();
  const device = await deviceManager.getDevice(targetDevice);

  await device.setHoliday(params.enabled);

  return `${targetDevice.name} holiday mode ${params.enabled.toUpperCase()}.`;
}
