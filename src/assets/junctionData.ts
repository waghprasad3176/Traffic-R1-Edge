import { BoundingBox, JunctionNode } from '../types/traffic';

export const DEMO_JUNCTIONS: JunctionNode[] = [
  {
    id: 'blr-silk-board',
    name: 'Silk Board Junction',
    city: 'Bengaluru, KA',
    corridor: 'Outer Ring Rd × Hosur Rd',
    lat: 12.9177,
    lng: 77.6238,
    congestion: 'High',
    estimatedVehicles: 38,
    recommendedGreenSec: 34,
    isDemoFallback: true,
  },
  {
    id: 'blr-indiranagar',
    name: '100 Ft Rd × CMH Junction',
    city: 'Bengaluru, KA',
    corridor: 'Indiranagar Arterial',
    lat: 12.9784,
    lng: 77.6408,
    congestion: 'Moderate',
    estimatedVehicles: 22,
    recommendedGreenSec: 24,
    isDemoFallback: true,
  },
  {
    id: 'hyd-hitech',
    name: 'Cyber Towers Junction',
    city: 'Hyderabad, TS',
    corridor: 'HITEC City Main Rd',
    lat: 17.4504,
    lng: 78.3812,
    congestion: 'Moderate',
    estimatedVehicles: 26,
    recommendedGreenSec: 26,
    isDemoFallback: true,
  },
  {
    id: 'bom-bandra',
    name: 'Bandra Kurla Complex Gate',
    city: 'Mumbai, MH',
    corridor: 'Western Express Link',
    lat: 19.0653,
    lng: 72.8681,
    congestion: 'Critical',
    estimatedVehicles: 47,
    recommendedGreenSec: 40,
    isDemoFallback: true,
  },
];

export interface DemoScenePreset {
  id: string;
  title: string;
  subtitle: string;
  roadType: string;
  boxes: BoundingBox[];
}

export const DEMO_SCANNER_SCENES: DemoScenePreset[] = [
  {
    id: 'urban-peak',
    title: 'Urban Arterial Peak (Demo Frame)',
    subtitle: 'Mixed Indian urban flow with auto-rickshaws, two-wheelers & buses',
    roadType: '4-Lane Divided Arterial',
    boxes: [
      { id: 'b1', trackId: 'TRK-101', category: 'car', confidence: 0.94, x: 0.14, y: 0.44, width: 0.19, height: 0.17 },
      { id: 'b2', trackId: 'TRK-104', category: 'auto-rickshaw', confidence: 0.91, x: 0.37, y: 0.49, width: 0.14, height: 0.16 },
      { id: 'b3', trackId: 'TRK-107', category: 'motorcycle', confidence: 0.89, x: 0.55, y: 0.54, width: 0.08, height: 0.14 },
      { id: 'b4', trackId: 'TRK-109', category: 'bus', confidence: 0.96, x: 0.65, y: 0.28, width: 0.24, height: 0.31 },
      { id: 'b5', trackId: 'TRK-112', category: 'car', confidence: 0.92, x: 0.24, y: 0.63, width: 0.21, height: 0.19 },
      { id: 'b6', trackId: 'TRK-115', category: 'motorcycle', confidence: 0.86, x: 0.49, y: 0.66, width: 0.09, height: 0.15 },
      { id: 'b7', trackId: 'TRK-118', category: 'truck', confidence: 0.9, x: 0.05, y: 0.29, width: 0.18, height: 0.24 },
    ],
  },
  {
    id: 'midday-flow',
    title: 'Midday Junction Approach (Demo Frame)',
    subtitle: 'Moderate queued lane with commercial delivery & commuter bikes',
    roadType: 'Signalized Stop-Line Zone',
    boxes: [
      { id: 'm1', trackId: 'TRK-202', category: 'car', confidence: 0.95, x: 0.22, y: 0.48, width: 0.2, height: 0.18 },
      { id: 'm2', trackId: 'TRK-205', category: 'auto-rickshaw', confidence: 0.88, x: 0.46, y: 0.46, width: 0.13, height: 0.15 },
      { id: 'm3', trackId: 'TRK-208', category: 'motorcycle', confidence: 0.91, x: 0.63, y: 0.52, width: 0.08, height: 0.13 },
      { id: 'm4', trackId: 'TRK-211', category: 'motorcycle', confidence: 0.84, x: 0.74, y: 0.55, width: 0.09, height: 0.14 },
      { id: 'm5', trackId: 'TRK-214', category: 'truck', confidence: 0.93, x: 0.09, y: 0.32, width: 0.2, height: 0.26 },
    ],
  },
  {
    id: 'evening-surge',
    title: 'Evening Surge Corridor (Demo Frame)',
    subtitle: 'High-density queue approaching stop bar',
    roadType: 'Multi-Class Congestion Zone',
    boxes: [
      { id: 'e1', trackId: 'TRK-301', category: 'bus', confidence: 0.97, x: 0.08, y: 0.25, width: 0.24, height: 0.3 },
      { id: 'e2', trackId: 'TRK-302', category: 'car', confidence: 0.93, x: 0.35, y: 0.41, width: 0.18, height: 0.16 },
      { id: 'e3', trackId: 'TRK-305', category: 'auto-rickshaw', confidence: 0.9, x: 0.56, y: 0.44, width: 0.13, height: 0.15 },
      { id: 'e4', trackId: 'TRK-308', category: 'car', confidence: 0.91, x: 0.72, y: 0.48, width: 0.19, height: 0.17 },
      { id: 'e5', trackId: 'TRK-310', category: 'motorcycle', confidence: 0.87, x: 0.18, y: 0.59, width: 0.08, height: 0.14 },
      { id: 'e6', trackId: 'TRK-312', category: 'auto-rickshaw', confidence: 0.89, x: 0.31, y: 0.61, width: 0.14, height: 0.16 },
      { id: 'e7', trackId: 'TRK-314', category: 'motorcycle', confidence: 0.85, x: 0.49, y: 0.64, width: 0.08, height: 0.14 },
      { id: 'e8', trackId: 'TRK-317', category: 'truck', confidence: 0.92, x: 0.64, y: 0.61, width: 0.22, height: 0.24 },
      { id: 'e9', trackId: 'TRK-319', category: 'car', confidence: 0.88, x: 0.41, y: 0.28, width: 0.15, height: 0.13 },
    ],
  },
];

export interface ArchitectureStage {
  id: string;
  step: number;
  title: string;
  shortTitle: string;
  layer: string;
  summary: string;
  technicalDetails: string[];
  status: 'Implemented (Browser API)' | 'Prototype (Simulation)' | 'Planned (On-Device ML)';
}

export const ARCHITECTURE_PIPELINE: ArchitectureStage[] = [
  {
    id: 'camera',
    step: 1,
    title: 'Smartphone Camera',
    shortTitle: 'Camera',
    layer: 'Sensor Capture Layer',
    summary:
      'Captures roadside video streams using standard smartphone rear optics mounted on roadside tripods or dashboards.',
    technicalDetails: [
      'Uses browser navigator.mediaDevices.getUserMedia with rear camera preference',
      'Supports live camera feed, uploaded video clips, or static traffic images',
      'Zero external CCTV hardware or inductive loop sensors required',
    ],
    status: 'Implemented (Browser API)',
  },
  {
    id: 'preprocess',
    step: 2,
    title: 'Frame Preprocessing',
    shortTitle: 'Preprocess',
    layer: 'Tensor Preparation',
    summary:
      'Resizes and normalizes incoming RGB frames to 640×640 letterboxed tensors ready for edge neural inference.',
    technicalDetails: [
      'Letterbox aspect-ratio preservation to 640×640 RGB NCHW float32/int8 tensor',
      'Configurable frame-skip stride to balance thermal load and battery life',
      'Region-of-Interest (ROI) lane masking to ignore sidewalk clutter',
    ],
    status: 'Planned (On-Device ML)',
  },
  {
    id: 'detection',
    step: 3,
    title: 'Vehicle Detection',
    shortTitle: 'Detection',
    layer: 'YOLOv8n Edge Vision',
    summary:
      'Detects multi-class Indian road users—Car, Bus, Truck, Motorcycle, and Auto-rickshaw—in a single forward pass.',
    technicalDetails: [
      'Proposed backbone: YOLOv8n (anchor-free C2f + decoupled head)',
      'Designed for WebGPU / ONNX Runtime Web or Android NNAPI acceleration',
      'Demo mode displays explicitly labeled simulated detections; live mode does not fabricate boxes',
    ],
    status: 'Planned (On-Device ML)',
  },
  {
    id: 'tracking',
    step: 4,
    title: 'Object Tracking',
    shortTitle: 'Tracking',
    layer: 'Temporal Association',
    summary:
      'Assigns persistent tracking IDs across consecutive frames to prevent double-counting and measure dwell time.',
    technicalDetails: [
      'Lightweight IoU / ByteTrack-style Kalman association across frames',
      'Computes per-vehicle stop-line waiting duration and approach velocity',
      'Filters transient occlusions in dense mixed traffic',
    ],
    status: 'Prototype (Simulation)',
  },
  {
    id: 'density',
    step: 5,
    title: 'Traffic Density Estimation',
    shortTitle: 'Density',
    layer: 'Spatial Queue Analytics',
    summary:
      'Converts tracked vehicle counts and PCU (Passenger Car Unit) weights into approach queue length and congestion state.',
    technicalDetails: [
      'Weights heavy vehicles (Bus/Truck) and compact vehicles (Motorcycle/Auto) appropriately',
      'Classifies Low, Moderate, High, and Critical saturation thresholds',
      'Feeds real-time state into local storage & telemetry views',
    ],
    status: 'Prototype (Simulation)',
  },
  {
    id: 'decision',
    step: 6,
    title: 'Adaptive Decision Engine',
    shortTitle: 'Adaptive Engine',
    layer: 'Signal Recommendation Logic',
    summary:
      'Computes optimal green phase durations based on queue length and accumulated waiting time within safe bounds.',
    technicalDetails: [
      'Enforces minimum/maximum green durations plus yellow and all-red clearance intervals',
      'Generates advisory timing plans and simulated emergency priority corridors',
      'Decision-support only — never directly actuates physical signal controllers',
    ],
    status: 'Prototype (Simulation)',
  },
  {
    id: 'dashboard',
    step: 7,
    title: 'Mobile Dashboard',
    shortTitle: 'Dashboard',
    layer: 'Operator & Civic UI',
    summary:
      'Presents live KPIs, comparative analytics, GPS junction context, and emergency corridor recommendations on mobile.',
    technicalDetails: [
      'Mobile-first React + TypeScript UI optimized for Android viewports',
      'Recharts live telemetry and synchronized Fixed vs. Adaptive comparisons',
      'LocalStorage persistence for offline-resilient field demonstrations',
    ],
    status: 'Implemented (Browser API)',
  },
];
