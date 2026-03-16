import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

export interface DaikinDeviceConfig {
  id: string;
  name: string;
  ip: string;
  type?: 'brp069' | 'brp072c' | 'brp084' | 'airbase' | 'skyfi';
  key?: string;
  password?: string;
  lastSeen?: string;
}

export interface ConfigData {
  devices: DaikinDeviceConfig[];
  defaultDevice?: string;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class DeviceConfig {
  private configPath: string;
  private data: ConfigData;

  constructor(configPath?: string) {
    if (configPath) {
      this.configPath = configPath;
    } else {
      const skillDir = path.resolve(__dirname, '..');
      this.configPath = path.join(skillDir, 'data', 'devices.json');
    }

    this.data = this.load();
  }

  private load(): ConfigData {
    try {
      if (fs.existsSync(this.configPath)) {
        const content = fs.readFileSync(this.configPath, 'utf-8');
        return JSON.parse(content);
      }
    } catch (error) {
      console.error('Error loading config:', error);
    }
    return { devices: [] };
  }

  private save(): void {
    const dir = path.dirname(this.configPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.configPath, JSON.stringify(this.data, null, 2), 'utf-8');
  }

  getDevices(): DaikinDeviceConfig[] {
    return this.data.devices;
  }

  getDevice(name: string): DaikinDeviceConfig | undefined {
    return this.data.devices.find(
      d => d.name.toLowerCase() === name.toLowerCase()
    );
  }

  getDeviceById(id: string): DaikinDeviceConfig | undefined {
    return this.data.devices.find(d => d.id === id);
  }

  getDefaultDevice(): DaikinDeviceConfig | undefined {
    if (this.data.defaultDevice) {
      return this.getDevice(this.data.defaultDevice);
    }
    return this.data.devices[0];
  }

  addDevice(device: DaikinDeviceConfig): void {
    const existing = this.getDevice(device.name);
    if (existing) {
      throw new Error(`Device "${device.name}" already exists`);
    }
    this.data.devices.push(device);
    this.save();
  }

  updateDevice(name: string, updates: Partial<DaikinDeviceConfig>): void {
    const device = this.getDevice(name);
    if (!device) {
      throw new Error(`Device "${name}" not found`);
    }
    Object.assign(device, updates);
    this.save();
  }

  removeDevice(name: string): void {
    const index = this.data.devices.findIndex(
      d => d.name.toLowerCase() === name.toLowerCase()
    );
    if (index === -1) {
      throw new Error(`Device "${name}" not found`);
    }
    this.data.devices.splice(index, 1);
    this.save();
  }

  setDefaultDevice(name: string): void {
    const device = this.getDevice(name);
    if (!device) {
      throw new Error(`Device "${name}" not found`);
    }
    this.data.defaultDevice = name;
    this.save();
  }

  getDefaultDeviceName(): string | undefined {
    return this.data.defaultDevice;
  }
}

let configInstance: DeviceConfig | null = null;

export function getConfig(configPath?: string): DeviceConfig {
  if (!configInstance) {
    configInstance = new DeviceConfig(configPath);
  }
  return configInstance;
}

export function resetConfig(): void {
  configInstance = null;
}
