export type SuitAnimationId =
  | 'idle'
  | 'walk'
  | 'run'
  | 'turn'
  | 'takeoff'
  | 'land'
  | 'repulsor'
  | 'hero-landing';

export type CameraViewId =
  | 'overview'
  | 'front'
  | 'back'
  | 'left'
  | 'right'
  | 'top'
  | 'helmet'
  | 'hand'
  | 'leg'
  | 'reactor';

export type PresentationModeId =
  | 'manual'
  | 'turntable'
  | 'orbit-drift'
  | 'reactor-focus'
  | 'reveal';

export type InspectionModeId = 'full' | 'helmet' | 'chest' | 'arms' | 'legs';

export interface PresentationModeDef {
  id: PresentationModeId;
  label: string;
  description: string;
}

export interface InspectionModeDef {
  id: InspectionModeId;
  label: string;
  viewId: CameraViewId;
  partRegex: RegExp | null;
}

export const PRESENTATION_MODES: PresentationModeDef[] = [
  { id: 'manual', label: 'Manual', description: 'Free 360° orbit and zoom inspection.' },
  { id: 'turntable', label: 'Auto-Rotate', description: 'Smooth continuous turntable rotation.' },
  { id: 'orbit-drift', label: 'Cinema Drift', description: 'Sweeping orbital camera pass around the suit.' },
  { id: 'reactor-focus', label: 'Reactor Lighting', description: 'Dimmed hangar with heightened chest glow & rim light.' },
  { id: 'reveal', label: 'Hero Reveal', description: 'Cinematic camera sweep, lighting ramp & slow spin.' },
];

export const INSPECTION_MODES: InspectionModeDef[] = [
  { id: 'full', label: 'Full Suit', viewId: 'front', partRegex: null },
  { id: 'helmet', label: 'Helmet', viewId: 'helmet', partRegex: /head|helm|mask|face|visor|eye/i },
  { id: 'chest', label: 'Chest', viewId: 'reactor', partRegex: /chest|torso|arc|core|reactor|pec/i },
  { id: 'arms', label: 'Arms', viewId: 'hand', partRegex: /arm|hand|gauntlet|shoulder|palm|wrist|finger/i },
  { id: 'legs', label: 'Legs', viewId: 'leg', partRegex: /leg|thigh|shin|knee|boot|foot|ankle/i },
];

export type SuitSystemId =
  | 'reactor'
  | 'helmet'
  | 'repulsor'
  | 'flight'
  | 'integrity'
  | 'power'
  | 'environment';

export interface SuitAnimationDef {
  id: SuitAnimationId;
  label: string;
  shortLabel: string;
  description: string;
  statusTag: string;
}

export interface CameraViewDef {
  id: CameraViewId;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface SuitSystemDef {
  id: SuitSystemId;
  label: string;
  shortLabel: string;
  status: string;
  nominalValue: number;
  unit: string;
  summary: string;
  telemetry: { key: string; value: string }[];
  accent: string;
  recommendedView: CameraViewId;
}

export interface SuitFinish {
  id: string;
  label: string;
  mark: string;
  primary: string;
  secondary: string;
  joint: string;
  glow: string;
}

export const SUIT_FINISHES: SuitFinish[] = [
  {
    id: 'mk85',
    label: 'Mark LXXXV',
    mark: 'MK-LXXXV',
    primary: '#9e1320',
    secondary: '#d4a644',
    joint: '#262933',
    glow: '#7dd3fc',
  },
  {
    id: 'mk3',
    label: 'Mark III Classic',
    mark: 'MK-III',
    primary: '#b41222',
    secondary: '#e5b84b',
    joint: '#2c303a',
    glow: '#93e5ff',
  },
  {
    id: 'mk5',
    label: 'Mark V Briefcase',
    mark: 'MK-V',
    primary: '#981422',
    secondary: '#b8c0cc',
    joint: '#252932',
    glow: '#7dd3fc',
  },
  {
    id: 'mk2',
    label: 'Mark II Titanium',
    mark: 'MK-II',
    primary: '#8f98a6',
    secondary: '#cbd5e1',
    joint: '#2b303a',
    glow: '#bae6fd',
  },
];

export const SUIT_ANIMATIONS: SuitAnimationDef[] = [
  {
    id: 'idle',
    label: 'Idle Stand',
    shortLabel: 'Idle',
    description: 'Low-power standby breathing cycle with passive head scan.',
    statusTag: 'STANDBY',
  },
  {
    id: 'walk',
    label: 'Walk Cycle',
    shortLabel: 'Walk',
    description: 'Balanced bipedal stride with stabilized counter-arm swing.',
    statusTag: 'LOCOMOTION',
  },
  {
    id: 'run',
    label: 'Sprint Run',
    shortLabel: 'Run',
    description: 'High-momentum forward lean sprint kinematics.',
    statusTag: 'HIGH TEMPO',
  },
  {
    id: 'turn',
    label: 'Pivot Turn',
    shortLabel: 'Turn',
    description: 'Controlled 360° chassis rotation for live inspection.',
    statusTag: 'ROTATING',
  },
  {
    id: 'takeoff',
    label: 'Flight Takeoff',
    shortLabel: 'Takeoff',
    description: 'Boot and palm thrusters ignite for vertical hover lift.',
    statusTag: 'AIRBORNE',
  },
  {
    id: 'land',
    label: 'Flight Landing',
    shortLabel: 'Landing',
    description: 'Deceleration descent flare into knee shock absorption.',
    statusTag: 'TOUCHDOWN',
  },
  {
    id: 'repulsor',
    label: 'Repulsor Pose',
    shortLabel: 'Repulsor',
    description: 'Right gauntlet raised with charging palm energy emitter.',
    statusTag: 'CHARGING',
  },
  {
    id: 'hero-landing',
    label: 'Hero Landing',
    shortLabel: 'Hero Pose',
    description: 'Iconic three-point kneeling impact stance on deck.',
    statusTag: 'IMPACT POSE',
  },
];

export const CAMERA_VIEWS: CameraViewDef[] = [
  { id: 'overview', label: 'Full Hangar', position: [3.2, 2.05, 4.9], target: [0, 1.32, 0] },
  { id: 'front', label: 'Front', position: [0, 1.48, 4.15], target: [0, 1.32, 0] },
  { id: 'back', label: 'Back', position: [0, 1.55, -4.15], target: [0, 1.32, 0] },
  { id: 'left', label: 'Left', position: [-3.95, 1.48, 0.08], target: [0, 1.32, 0] },
  { id: 'right', label: 'Right', position: [3.95, 1.48, 0.08], target: [0, 1.32, 0] },
  { id: 'top', label: 'Top', position: [0, 4.85, 1.15], target: [0, 1.32, 0] },
  { id: 'helmet', label: 'Helmet', position: [0.5, 2.38, 1.48], target: [0, 2.28, 0] },
  { id: 'reactor', label: 'Chest', position: [0.22, 1.82, 1.62], target: [0, 1.76, 0.08] },
  { id: 'hand', label: 'Arms', position: [1.95, 1.6, 1.75], target: [0.35, 1.52, 0] },
  { id: 'leg', label: 'Legs', position: [1.55, 0.9, 2.35], target: [0, 0.68, 0] },
];

export const SUIT_SYSTEMS: SuitSystemDef[] = [
  {
    id: 'reactor',
    label: 'Arc Reactor Diagnostics',
    shortLabel: 'Arc Reactor',
    status: 'NOMINAL',
    nominalValue: 98,
    unit: '%',
    summary: 'Simulated triangular clean-energy core maintaining balanced magnetic containment.',
    telemetry: [
      { key: 'Core Flux', value: 'Stable (Simulated)' },
      { key: 'Containment', value: '99.4% Locked' },
      { key: 'Thermal Load', value: 'Optimal Band' },
    ],
    accent: '#7dd3fc',
    recommendedView: 'reactor',
  },
  {
    id: 'helmet',
    label: 'Helmet Systems',
    shortLabel: 'Helmet',
    status: 'ONLINE',
    nominalValue: 96,
    unit: '%',
    summary: 'Simulated optical visor array, biometric HUD link, and faceplate servo lock.',
    telemetry: [
      { key: 'Optic Array', value: 'Active Tracking' },
      { key: 'Faceplate Seal', value: 'Hermetic (Sim)' },
      { key: 'HUD Latency', value: '1.2 ms (Sim)' },
    ],
    accent: '#38bdf8',
    recommendedView: 'helmet',
  },
  {
    id: 'repulsor',
    label: 'Repulsor Systems',
    shortLabel: 'Repulsors',
    status: 'READY',
    nominalValue: 94,
    unit: '%',
    summary: 'Palm-mounted energy capacitors synchronized with forearm stabilizer conduits.',
    telemetry: [
      { key: 'Right Emitter', value: 'Charged (Sim)' },
      { key: 'Left Emitter', value: 'Standby' },
      { key: 'Safety Interlock', value: 'Engaged' },
    ],
    accent: '#f5c451',
    recommendedView: 'hand',
  },
  {
    id: 'flight',
    label: 'Flight Systems',
    shortLabel: 'Flight',
    status: 'CALIBRATED',
    nominalValue: 95,
    unit: '%',
    summary: 'Boot thrust nozzles, dorsal air-brakes, and gyroscope hover vectors.',
    telemetry: [
      { key: 'Thruster Sync', value: 'Balanced' },
      { key: 'Dorsal Flaps', value: 'Responsive' },
      { key: 'Vector Mode', value: 'VTOL Ready' },
    ],
    accent: '#7dd3fc',
    recommendedView: 'back',
  },
  {
    id: 'integrity',
    label: 'Armor Integrity',
    shortLabel: 'Integrity',
    status: 'INTACT',
    nominalValue: 100,
    unit: '%',
    summary: 'Simulated gold-titanium surface matrix inspection across primary chassis plates.',
    telemetry: [
      { key: 'Hull Coating', value: 'Unblemished' },
      { key: 'Joint Seals', value: 'Locked' },
      { key: 'Stress Flags', value: 'None' },
    ],
    accent: '#f5c451',
    recommendedView: 'front',
  },
  {
    id: 'power',
    label: 'Power Status',
    shortLabel: 'Power',
    status: 'OPTIMAL',
    nominalValue: 99,
    unit: '%',
    summary: 'Simulated reserve bus distribution feeding propulsion, optics, and life support.',
    telemetry: [
      { key: 'Primary Bus', value: '99% Reserve' },
      { key: 'Auxiliary Cell', value: 'Full Charge' },
      { key: 'Draw Profile', value: 'Hangar Idle' },
    ],
    accent: '#34d399',
    recommendedView: 'overview',
  },
  {
    id: 'environment',
    label: 'Environmental Sensors',
    shortLabel: 'Sensors',
    status: 'CLEAR',
    nominalValue: 92,
    unit: '%',
    summary: 'Simulated ambient hangar atmosphere, electromagnetic clearance, and acoustic scan.',
    telemetry: [
      { key: 'Atmosphere', value: 'Nominal (Sim)' },
      { key: 'EM Noise', value: 'Low Floor' },
      { key: 'Hangar Deck', value: 'Clear Radius' },
    ],
    accent: '#a78bfa',
    recommendedView: 'leg',
  },
];

export const ASSEMBLY_STEPS = [
  { step: 1, title: 'Dark Hangar Initialization', note: 'Depressurizing display platform and dimming studio lights.' },
  { step: 2, title: 'Arc Reactor Ignition', note: 'Primary core spins up and locks magnetic containment.' },
  { step: 3, title: 'Helmet Assembly', note: 'Cranial shell and articulated faceplate align to collar.' },
  { step: 4, title: 'Chest & Torso Plating', note: 'Thoracic armor locks around the glowing reactor core.' },
  { step: 5, title: 'Arms & Leg Greaves', note: 'Pauldrons, gauntlets, thighs, and boot thrusters dock.' },
  { step: 6, title: 'Final Mechanical Lock', note: 'Hydraulic latches seal every seam into combat readiness.' },
  { step: 7, title: 'Optic Illumination', note: 'Helmet visor eyes power online with HUD synchronization.' },
  { step: 8, title: 'Live Suit Protocol Active', note: 'Full procedural armor reveal complete.' },
];
