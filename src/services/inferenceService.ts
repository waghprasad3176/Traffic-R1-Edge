import { DEMO_SCANNER_SCENES } from '../assets/junctionData';
import {
  BoundingBox,
  CongestionLevel,
  InferenceResult,
  VehicleCategory,
} from '../types/traffic';

export interface IInferenceService {
  readonly id: 'demo' | 'onnx-web';
  readonly displayName: string;
  readonly isModelLoaded: boolean;
  detectFrame(options: {
    sceneIndex?: number;
    tick?: number;
    sourceType: 'demo' | 'camera' | 'upload';
  }): Promise<InferenceResult>;
}

function emptyCounts(): Record<VehicleCategory, number> {
  return {
    car: 0,
    bus: 0,
    truck: 0,
    motorcycle: 0,
    'auto-rickshaw': 0,
  };
}

export function classifyDensity(totalVehicles: number): CongestionLevel {
  if (totalVehicles <= 3) return 'Low';
  if (totalVehicles <= 6) return 'Moderate';
  if (totalVehicles <= 9) return 'High';
  return 'Critical';
}

/**
 * DemoInferenceService returns explicitly labeled simulated bounding boxes
 * ONLY when running in Demo Mode. It never overlays fake boxes on live camera
 * or user-uploaded footage.
 */
export class DemoInferenceService implements IInferenceService {
  readonly id = 'demo' as const;
  readonly displayName = 'Demo Simulation Engine (No Live Weights)';
  readonly isModelLoaded = false;

  async detectFrame(options: {
    sceneIndex?: number;
    tick?: number;
    sourceType: 'demo' | 'camera' | 'upload';
  }): Promise<InferenceResult> {
    if (options.sourceType !== 'demo') {
      return {
        mode: 'SIMULATION',
        modelAvailable: false,
        backendLabel: 'SIMULATION MODE — No Live Model',
        timestamp: Date.now(),
        latencyMs: null,
        fps: null,
        boxes: [],
        countsByCategory: emptyCounts(),
        totalVehicles: 0,
        densityLevel: 'Low',
        note: 'Live camera / uploaded media is active without on-device YOLOv8n weights. Fake bounding boxes are intentionally suppressed.',
      };
    }

    const scene =
      DEMO_SCANNER_SCENES[(options.sceneIndex ?? 0) % DEMO_SCANNER_SCENES.length];
    const tick = options.tick ?? 0;

    // Subtle deterministic jitter on demo bounding boxes to simulate frame-to-frame tracking
    const boxes: BoundingBox[] = scene.boxes.map((box, idx) => {
      const dx = Math.sin(tick * 0.55 + idx * 1.4) * 0.008;
      const dy = Math.cos(tick * 0.45 + idx * 1.1) * 0.005;
      const confJitter = Math.sin(tick * 0.4 + idx) * 0.015;
      return {
        ...box,
        x: Math.max(0.02, Math.min(0.88 - box.width, box.x + dx)),
        y: Math.max(0.08, Math.min(0.88 - box.height, box.y + dy)),
        confidence: Number(
          Math.max(0.75, Math.min(0.99, box.confidence + confJitter)).toFixed(2)
        ),
      };
    });

    const counts = emptyCounts();
    for (const b of boxes) {
      counts[b.category] += 1;
    }

    return {
      mode: 'SIMULATION',
      modelAvailable: false,
      backendLabel: 'SIMULATION MODE (Demo Scene)',
      timestamp: Date.now(),
      latencyMs: 28 + ((tick * 3) % 7),
      fps: 24,
      boxes,
      countsByCategory: counts,
      totalVehicles: boxes.length,
      densityLevel: classifyDensity(boxes.length),
      note: `Simulated detections on "${scene.title}" for prototype demonstration.`,
    };
  }
}

/**
 * RealInferenceService provides the architectural adapter for future
 * ONNX Runtime Web (WebGPU/WASM) or TensorFlow.js YOLOv8n integration.
 * Until an actual .onnx/.tflite model artifact is loaded, it honestly reports
 * modelAvailable: false and returns no detections.
 */
export class RealInferenceService implements IInferenceService {
  readonly id = 'onnx-web' as const;
  readonly displayName = 'ONNX Runtime Web (YOLOv8n Planned)';
  readonly isModelLoaded = false;

  async detectFrame(): Promise<InferenceResult> {
    return {
      mode: 'SIMULATION',
      modelAvailable: false,
      backendLabel: 'YOLOv8n Not Loaded — Simulation Fallback',
      timestamp: Date.now(),
      latencyMs: null,
      fps: null,
      boxes: [],
      countsByCategory: emptyCounts(),
      totalVehicles: 0,
      densityLevel: 'Low',
      note: 'On-device YOLOv8n model weights (.onnx) are not bundled in this prototype. Connect ONNX Runtime Web in RealInferenceService to enable live detections.',
    };
  }
}

export function getInferenceService(
  backend: 'demo' | 'onnx-web'
): IInferenceService {
  return backend === 'onnx-web'
    ? new RealInferenceService()
    : new DemoInferenceService();
}
