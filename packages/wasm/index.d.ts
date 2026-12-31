export type BodyType = 'dynamic' | 'static';

export interface WorldConfig {
  capacity?: number;
  fixedDt?: number;
}

export interface BodyDef {
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  width: number;
  height: number;
  type?: BodyType;
  solid?: boolean;
  layer?: number;
  mask?: number;
}

export interface Vec2 {
  x: number;
  y: number;
}

export interface Capabilities {
  schemaVersion: string;
  apiVersion: string;
  backend: string;
  features: { fixedStep2D: boolean; bodies: boolean; aabbOverlap: boolean; overlapCallbacks: boolean };
  limits: { maxBodies: number; maxStepsPerCall: number; maxOverlapPairs: number };
}

export interface BodyInfo extends Vec2 {
  handle: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  type: BodyType;
  solid: boolean;
  layer: number;
  mask: number;
}

export interface World {
  fixedDt: number;
  activeBodyCount: number;
  addBody(def: BodyDef & { solid?: boolean }): number;
  removeBody(handle: number): void;
  setVelocity(handle: number, vx: number, vy: number): void;
  setPosition(handle: number, x: number, y: number): void;
  readPosition(handle: number, out?: Vec2): Vec2;
  inspectBody(handle: number): BodyInfo;
  onOverlap(listener: (a: number, b: number) => void): void;
  step(steps?: number): void;
  capabilities(): Capabilities;
  reset(): void;
  destroy(): void;
}

export declare class DisruptorDiagnostic extends Error {
  code: string;
  action: string;
  details?: Record<string, unknown>;
  constructor(code: string, message: string, action: string, details?: Record<string, unknown>);
}

export declare function createWasmWorld(config?: WorldConfig): Promise<World>;
export declare const CORE_WASM_BASE64: string;
export declare function coreWasmBytes(): Uint8Array;

export interface ReplayFixture {
  version?: number;
  config?: WorldConfig;
  bodies?: BodyDef[];
  commands?: Array<{ step?: number; setVelocity?: [number, number, number]; removeBody?: number }>;
  expected?: { checksum?: number; overlaps?: number; steps?: number; positions?: Array<Vec2 | null> };
}

export interface ReplayResult {
  version: number;
  steps: number;
  bodies: number;
  checksum: number;
  overlaps: number;
  positions: Array<Vec2 | null>;
  events: Array<{ type: 'overlap'; a: number; b: number; step: number }>;
}

export declare function runReplay(fixture: ReplayFixture): Promise<ReplayResult>;
export declare function assertReplay(result: ReplayResult, expected: NonNullable<ReplayFixture['expected']>): ReplayResult;
export declare function dumpWorld(world: World, maxHandles?: number): { activeBodyCount: number; fixedDt: number; capabilities: Capabilities; bodies: Array<Vec2 & { handle: number }> };
export declare function formatOverlap(event: ReplayResult['events'][number]): string;
