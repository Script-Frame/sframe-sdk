export type Kind = "comp" | "text" | "sticker" | "image" | "video" | "audio"
  | "filter" | "effect" | "transition"
export type Feature = "dom" | "svg" | "canvas2d" | "webgl" | "webgl2" | "webgpu"
  | "video" | "audio" | "waapi"
export type Size = Readonly<{ width: number, height: number }>
export type Point = readonly [number, number]
export type Awaitable<T> = T | Promise<T>
export type Frozen<T> = T extends object ? { readonly [K in keyof T]: Frozen<T[K]> } : T
export type ParamTable = { [K in Kind]: object }

export interface MountContext {
  readonly objects?: ObjectRegistry
  readonly ticksPerSecond: number
  readonly durationTicks: number
  readonly viewport: Size
  readonly signal: AbortSignal
  readonly capabilities: { has(feature: Feature): boolean }
  readonly assets: {
    url(path: string): string
    bytes(path: string, signal: AbortSignal): Promise<Uint8Array>
  }
  readonly fonts: { ready(id: string, signal: AbortSignal): Promise<void> }
  readonly media: { frame(id: string, signal: AbortSignal): Promise<ImageBitmap> }
}
export interface Frame<S, Params> {
  readonly state: S
  readonly timeTicks: number
  readonly params: Frozen<Params>
  readonly signal: AbortSignal
}
export interface Region<S> {
  readonly state: S
  readonly timeTicks: number
  readonly placementPolygon?: readonly [Point, Point, Point, Point]
  readonly polygon: readonly [Point, Point, Point, Point]
  readonly viewport: Size
  readonly coordinateSpace: "scene"
  readonly clipId: string
}
export interface SvgPass {
  key: number
  render(input: string, result: string): { markup: string, padding: number }
}
export type Output<K extends Kind> =
  K extends "filter" | "effect" ? SvgPass | undefined :
  K extends "transition" ? { fromOpacity: number, toOpacity: number } :
  void
export interface Definition<K extends Kind, S, Params> {
  readonly type: K
  mount: (root: HTMLElement, context: MountContext) => Awaitable<S>
  renderFrame: (frame: Frame<S, Params>) => Awaitable<Output<K>>
  inspectRegion?: (query: Region<S>) => readonly { id: string, renderer: string }[]
  dispose?: (input: { state: S }) => Awaitable<void>
}

export type Stage = "parse" | "resolve" | "register" | "mount" | "render"
  | "media" | "inspect" | "dispose" | "player"
export type IssueCode = "INVALID_PACKAGE" | "UNSUPPORTED_API" | "MISSING_FEATURE"
  | "INVALID_DEFINITION" | "INVALID_PARAMS" | "INVALID_OUTPUT" | "ASSET_ERROR"
  | "MEDIA_ERROR" | "PLAY_BLOCKED" | "INVALID_TICK" | "CANCELLED"
  | "TIMEOUT" | "DISPOSED" | "EXECUTION_ERROR"
export interface SdkIssue {
  code: IssueCode
  stage: Stage
  message: string
  source: string
  api?: number
  kind?: Kind
  clipId?: string
  timeTicks?: number
  field?: string
  line?: number
  column?: number
}
export interface ClipSdk<P extends ParamTable> {
  readonly api: 1
  readonly version: string
  defineClip<K extends Kind, S>(definition: Definition<K, S, P[K]>): Readonly<Definition<K, S, P[K]>>
  validate(value: unknown): readonly SdkIssue[]
  readonly animation: { progress(tick: number, start: number, end: number): number }
}
export type PlayerState = "loading" | "paused" | "playing" | "seeking"
  | "ended" | "failed" | "disposed"
export type PlayerEvent =
  | { type: "state", state: PlayerState }
  | { type: "frame", timeTicks: number }
  | { type: "error", issue: SdkIssue }
export interface WebPlayer {
  readonly ready: Promise<void>
  readonly state: PlayerState
  readonly timeTicks: number
  readonly durationTicks: number
  readonly ticksPerSecond: number
  play(): Promise<void>
  pause(): void
  seek(timeTicks: number): Promise<void>
  resize(box: Size): void
  subscribe(listener: (event: PlayerEvent) => void): () => void
  dispose(): Promise<void>
}
export interface WebSdk<P extends ParamTable> extends ClipSdk<P> {
  readonly player: WebPlayer
}

export type ObjectDescriptor = Readonly<{
  id: string; label: string; kind: string; parentId?: string; selectable: boolean
}>
export type PickShape =
  | { type: "point"; point: Point }
  | { type: "polygon"; polygon: readonly Point[] }
export type GeometryHit = {
  objectId: string; nodeId: string; shotId?: string
  evidence: "visible-pixel" | "geometry" | "bounds"
  outline: readonly Point[]
}
export type ObjectHit = GeometryHit & {
  label: string; kind: string; renderer: string
  parents: readonly { id: string; label: string }[]
}
// A frame draws in local coordinates. Its host owns placement, camera and timing.
export interface DrawableFrame {
  readonly anchors?: ReadonlyMap<string, Point>
  readonly localTicks: number
  draw(context: CanvasRenderingContext2D, images?: ReadonlyMap<string, ImageBitmap>, hits?: GeometryHit[]): void
}

export interface FrameSequence<F extends DrawableFrame = DrawableFrame> {
  // Bounded sources declare both dimensions. Unbounded sources use local coordinates.
  readonly width?: number
  readonly height?: number
  readonly ticksPerSecond?: number
  readonly durationTicks: number
  getFrame(localTicks: number): F
  dispose(): void
}

export interface ObjectIndex {
  listGeometry?(): readonly GeometryHit[]
  drawThumbnail?(context: CanvasRenderingContext2D, nodeIds: ReadonlySet<string>): void
  query(shape: PickShape): readonly GeometryHit[]
  dispose(): void
}
export interface Registration { unregister(): void }
export type ObjectBounds = Readonly<{ x: number; y: number; width: number; height: number }>
export type BoundedObject = Readonly<{
  id: string; name: string; kind?: string; parentId?: string; selectable?: boolean
  bounds: ObjectBounds | (() => ObjectBounds | null)
}>
export interface ObjectRegistry {
  register(descriptor: ObjectDescriptor | BoundedObject): Registration
  stage(index: ObjectIndex, renderer: string, signal: AbortSignal): void
}
export type PickResult =
  | { status: "candidates"; hits: readonly ObjectHit[] }
  | { status: "no_match" | "unavailable" | "stale_frame" }

// Generated by sync-core.ts from sframe-core. Do not edit.
export type JsonValue = null | boolean | number | string | readonly JsonValue[] | { readonly [key: string]: JsonValue }
export interface FrameParams {
  readonly audio: Readonly<Record<string, JsonValue>>
  readonly comp: Readonly<Record<string, JsonValue>>
  readonly effect: Record<string, never>
  readonly filter: {
    readonly "intensity": number
  }
  readonly image: Readonly<Record<string, JsonValue>>
  readonly sticker: Readonly<Record<string, JsonValue>>
  readonly text: {
    readonly "alignment": "left" | "center" | "right"
    readonly "box_width": number
    readonly "color": `#${string}`
    readonly "content": string
    readonly "font_family": "sans" | "serif" | "mono"
    readonly "font_size": number
    readonly "font_weight": "regular" | "semibold" | "bold"
    readonly "italic": boolean
    readonly "letter_spacing": number
    readonly "line_height": number
  }
  readonly transition: {
    readonly "durationTicks": number
  }
  readonly video: Readonly<Record<string, JsonValue>>
}
declare global { const SFrame: WebSdk<FrameParams> }
