"use client";

/**
 * Typed client for the V2 read models.  The browser only talks to the same
 * origin BFF; service credentials and upstream URLs remain server-only.
 */

import { decodeTradingLedgerPage } from "./trading-ledger-v2.ts";
import { predictionRunValue } from "./prediction-run.ts";
import { decodeTradingHolding, decodeTradingPortfolioHolding, holdingIdentity, portfolioHoldingIdentity, type ConsoleV2Holding, type ConsoleV2PortfolioHolding } from "./trading-holdings.ts";

export type ConsoleV2Service = "infra" | "trading";

export interface ConsoleV2Page<T> {
  items: T[];
  limit: number;
  offset: number;
  /** Exact count for the active filters and default time window. */
  total: number;
  hasMore: boolean;
  observedAt: string;
  summary?: Record<string, unknown>;
}

export interface ConsoleV2Result<T> {
  data: T;
  mode: "live";
}

export class ConsoleV2ContractError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ConsoleV2ContractError";
  }
}

export class ConsoleV2ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
    this.name = "ConsoleV2ApiError";
  }
}

export interface ConsoleV2Generation {
  marketSource?: string;
  generationId: string;
  sourceSelectionRunId: string;
  status: string;
  isCurrent: boolean | null;
  observedAt?: string;
  publishedAt?: string;
  memberCount: number | null;
  predictionEnabledCount: number | null;
  /** Domain-round lane identity; absent for legacy per-source generations. */
  domain?: string;
  businessDate?: string;
  roundIndex: number | null;
  classCounts?: ConsoleV2ClassCounts;
  roundSummary?: ConsoleV2RoundSummary;
}

export interface ConsoleV2ClassCounts { core: number; borrowed: number; tracked: number }

/** Planner summary of one round generation; a missing key stays null, never zero. */
export interface ConsoleV2RoundSummary {
  capacity: number | null;
  ordinaryCapacity: number | null;
  admitted: number | null;
  exits?: Record<string, number>;
  tiers: Array<{ tier: string; weight: number | null; target: number | null; core: number | null; lent: number | null; received: number | null }>;
  lending: Array<{ lender: string; receiver: string; count: number | null }>;
  capacityConflicts: Array<{ ruleId: string; eventId?: string; missing: number | null }>;
  predictionGates?: Record<string, number>;
  currentTierCounts?: Record<string, number>;
}

export interface ConsoleV2RoundSchedule {
  timezone: string;
  businessDate: string;
  rounds: Array<{ roundIndex: number; domain: string; slotAt: string; predict: boolean; sources: Array<{ marketSource: string; generationId?: string; status?: string; observedAt?: string }> }>;
}

export interface ConsoleV2OverviewSource {
  marketSource: string;
  currentGeneration?: ConsoleV2Generation;
  /** Every current generation of the platform, newest observed first. */
  currentGenerations: ConsoleV2Generation[];
  currentMemberCount: number | null;
  currentPredictionEnabledCount: number | null;
  currentClassCounts?: ConsoleV2ClassCounts;
  predictionCoverage?: ConsoleV2PredictionCoverage;
}

export interface ConsoleV2Overview {
  sources: ConsoleV2OverviewSource[];
  roundSchedule?: ConsoleV2RoundSchedule;
  marketTotals?: { memberCount: number | null; predictionEnabledCount: number | null; complete: boolean };
  observedAt: string;
  currentGeneration?: ConsoleV2Generation;
  activePoolCount: number | null;
  lastGeneration?: ConsoleV2Generation;
  poolDiffersFromGeneration: boolean | null;
  predictionCoverage?: ConsoleV2PredictionCoverage;
}

export interface ConsoleV2PredictionCoverage {
  basis: string;
  generationId: string;
  generationObservedAt: string;
  eligibleMarketCount: number | null;
  expectedTaskCount: number | null;
  completedTaskCount: number | null;
  pendingTaskCount: number | null;
  predictionAsOf: string;
  latestReceivedAt?: string;
  models?: ConsoleV2PredictionCoverageModel[];
}

export interface ConsoleV2PredictionCoverageModel {
  predictionModelId: string;
  expectedTaskCount: number | null;
  completedTaskCount: number | null;
  pendingTaskCount: number | null;
}

export interface ConsoleV2PredictionModel {
  currentDispatchChannels: string[];
  modelId: string;
  taskCount: number | null;
  resultCount: number | null;
  directResultCount: number | null;
  sandboxResultCount: number | null;
  latestPredictionAsOf?: string;
  latestReceivedAt?: string;
}

export interface ConsoleV2PredictionBatchSummary {
  modelId: string;
  predictionAsOf: string;
  marketSource: string;
  resultCount: number | null;
  sandboxCount: number | null;
  directResultCount: number | null;
  sandboxResultCount: number | null;
  unknownResultCount: number | null;
  maxResultId: string;
  sourceKinds: string[];
  generationIds: string[];
  generations: ConsoleV2GenerationRef[];
  latestReceivedAt?: string;
}

export interface ConsoleV2GenerationRef { generationId: string; domain?: string; businessDate?: string; roundIndex: number | null }

export interface ConsoleV2TrackedRule {
  ruleId: string;
  title: string;
  marketSource: string;
  domain: string;
  kind?: string;
  series?: string;
  event?: string;
  market?: string;
  activeMemberCount: number;
  trackedEventCount: number;
  lastSeenAt?: string;
  capacityConflictMissing: number;
}

export interface ConsoleV2RunningMarket {
  marketSource?: string;
  domainVolumeRank: number | null;
  generationId: string;
  runningMarketId: string;
  sourceSelectionRunId: string;
  sourceSelectedMarketId: string;
  marketId: string;
  conditionId: string;
  question: string;
  primaryDomain?: string;
  matchedDomains: string[];
  volume24h: number | null;
  domainRank: number | null;
  predictionEnabled: boolean | null;
  marketObservedAt?: string;
  endAt?: string;
  generationDomain?: string;
  membershipClass?: string;
  entryTier?: string;
  currentTier?: string;
  borrowedFromTier?: string;
  trackedRuleId?: string;
  priorityRank: number | null;
  predictionGate?: string;
}

export interface ConsoleV2RunningPool {
  marketSource?: string;
  runningMarketId: string;
  marketId: string;
  conditionId: string;
  sourceSelectedMarketId: string;
  sourceSelectionRunId: string;
  isActive: boolean | null;
  retiredAt?: string;
  retiredReason?: string;
  question: string;
  primaryDomain?: string;
  matchedDomains: string[];
  volume24h: number | null;
  marketObservedAt?: string;
  endAt?: string;
  membershipClass?: string;
  trackedRuleId?: string;
  entryTier?: string;
  borrowedFromTier?: string;
  currentTier?: string;
}

export interface ConsoleV2SelectionRun {
  selectionRunId: string;
  marketSource?: string;
  selectorType?: string;
  policyName?: string;
  policyVersion?: string;
  status: string;
  isCurrent: boolean | null;
  candidateCount: number | null;
  selectedCount: number | null;
  rejectedCount: number | null;
  startedAt?: string;
  completedAt?: string;
  publishedAt?: string;
  domain?: string;
  roundIndex: number | null;
}

export interface ConsoleV2SelectedMarket {
  domainVolumeRank: number | null;
  selectedMarketId: string;
  selectionRunId: string;
  marketSource?: string;
  marketId: string;
  conditionId: string;
  question: string;
  primaryDomain?: string;
  rank: number | null;
  endAt?: string;
  volume24h: number | null;
  selectedAt?: string;
}

export interface ConsoleV2Prediction {
  predictionId: string;
  sandboxId?: string;
  sourceJobId?: string;
  marketSource?: string;
  selectionRunId?: string;
  selectedMarketId?: string;
  marketId: string;
  conditionId: string;
  question: string;
  primaryDomain?: string;
  /** Domain of the proven prediction round, independent of historical market classification. */
  roundDomain?: string;
  executionMode?: string;
  outcome0Name?: string;
  outcome0Probability: number | null;
  outcome1Name?: string;
  outcome1Probability: number | null;
  modelName?: string;
  /** Which of the model's repeated runs (1..3) produced this result; absent on older backends. */
  predictionRun?: number;
  predictorVersion?: string;
  predictionAsOf?: string;
  receivedAt?: string;
  completedAt?: string;
  generationId?: string;
  /** Derived from sandbox_id and complete Direct identity; never read from a wire origin field. */
  sourceKind: "SANDBOX" | "DIRECT" | "UNKNOWN";
}

export type ConsoleV2PredictionTaskStatus = "PENDING" | "COMPLETED" | string;

export interface ConsoleV2PredictionTask {
  predictionId: string;
  sourceJobId?: string;
  predictionModelId: string;
  marketSource?: string;
  selectionRunId: string;
  selectedMarketId: string;
  marketId: string;
  conditionId: string;
  question: string;
  predictionAsOf?: string;
  taskAvailableAt?: string;
  status: ConsoleV2PredictionTaskStatus;
  receivedAt?: string;
  completedAt?: string;
  generationId?: string;
}

export interface ConsoleV2Asset {
  assetKind: string;
  marketSource?: string;
  sandboxId?: string;
  selectedMarketId?: string;
  datasetMembershipIdentity?: ConsoleV2DatasetMembershipIdentity;
  jobId?: string;
  marketId?: string;
  conditionId?: string;
  question?: string;
  generatedQaId?: string;
  sourceQaId?: string;
  qaVersion: number | null;
  mode?: string;
  decisionAt?: string;
  informationCutoffAt?: string;
  builtAt?: string;
  committedAt?: string;
  archiveSizeBytes: number | null;
  tradeEnabled: boolean | null;
}

export interface ConsoleV2DatasetMembershipIdentity {
  sourceNamespace: string;
  externalDirectoryId: string;
  memberCount: number | null;
}

export interface ConsoleV2DatasetMember {
  memberId: string;
  datasetVersion: string;
  variant: string;
  purpose: string;
  sourceNamespace?: string;
  externalDirectoryId?: string;
  decisionAt?: string;
  sourceVersion?: string;
  status: string;
  cleaningRecordId?: string;
  artifactSha256?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ConsoleV2MarketData {
  seriesId: string;
  sampleAt?: string;
  status: string;
  targetCount: number | null;
  snapshotCount: number | null;
  okCount: number | null;
  emptyCount: number | null;
  missingCount: number | null;
  errorCount: number | null;
  requestCount: number | null;
  startedAt?: string;
  completedAt?: string;
}

export interface ConsoleV2Settlement {
  marketSource?: string;
  marketId: string;
  conditionId: string;
  status: string;
  resolvedOutcome?: string;
  settlementYes: number | null;
  settlementNo: number | null;
  closedAt?: string;
  resolvedAt?: string;
  sourceAt?: string;
  availableAt?: string;
}

export interface ConsoleV2PageJob {
  jobId: string;
  source?: string;
  variant?: string;
  status: string;
  attempts: number | null;
  discoveredCount: number | null;
  importedCount: number | null;
  errorCount: number | null;
  updatedAt?: string;
  completedAt?: string;
}

export interface ConsoleV2BacktestProduct {
  productKind: string;
  version: string;
  status: string;
  windowStart?: string;
  windowEnd?: string;
  publishedAt?: string;
  count: number | null;
}


export interface ConsoleV2ServiceMetric {
  localDirect24h?: { modelId: string; waiting: number; leased: number; delivered: number; failed: number };
  service: string;
  observedAt?: string;
  uptimeSeconds: number | null;
  runtime: { goroutines: number | null; goVersion?: string };
  memory: { heapAllocBytes: number | null; heapInuseBytes: number | null; sysBytes: number | null };
  availability: Record<string, string>;
}

export interface ConsoleV2Runtime {
  observedAt: string;
  runner: ConsoleV2RuntimeRunner;
  bindings: ConsoleV2Binding[];
  submission: ConsoleV2RuntimeSubmission;
  accountDataState: "available" | "unavailable" | string;
  accounts: ConsoleV2RuntimeAccount[];
}

export interface ConsoleV2RuntimeSubmission {
  orderSubmissionEnabled: boolean | null;
  entrySubmissionDisabled: boolean | null;
  submissionDisabledAccounts: string[];
  entryDisabledAccounts: string[];
  strategyDisabledAccounts: string[];
  kalshiStrategyInputEnabled: boolean | null;
}

export interface ConsoleV2RuntimeAccount {
  executionAccountId: string;
  modelId: string;
  /** Run of the bound prediction model this account consumes; absent without binding or on older backends. */
  predictionRun?: number;
  strategyId: string;
  sourceMode: string;
  configuredBinding: boolean | null;
  databaseBindingEnabled: boolean | null;
  riskPolicyEnabled: boolean | null;
  accountPaused: boolean | null;
  strategyInputState: string;
  entryGateState: string;
  orderSubmissionState: string;
  lastCycleAt?: string;
  lastCycleStatus?: string;
  lastCycleEntryBlockReason?: string;
  lastReconciliationAt?: string;
  lastReconciliationStatus?: string;
  openIssueCount: number | null;
  openOrderCount: number | null;
}

export interface ConsoleV2RuntimeRunner {
  enabled: boolean | null;
  running: boolean | null;
  loopStarted: boolean | null;
  inFlight: boolean | null;
  state?: string;
  intervalSeconds: number | null;
  loopStoppedAt?: string;
  nextBoundary?: string;
  nextDueAt?: string;
  lastStartedAt?: string;
  lastCompletedAt?: string;
  lastSucceededAt?: string;
  hasLastError: boolean | null;
  lastErrorCode?: string;
  skippedBoundaries: number | null;
}

export interface ConsoleV2Binding {
  predictionModelId?: string;
  predictionRun?: number;
  modelId?: string;
  strategyId?: string;
  executionAccountId?: string;
  sourceMode?: string;
}

export interface ConsoleV2DecisionCycle {
  cycleId: string;
  decisionAt?: string;
  modelId?: string;
  predictionModelId?: string;
  strategyId?: string;
  executionAccountId?: string;
  inputId?: string;
  predictionSnapshotId?: string;
  orderbookSnapshotSetId?: string;
  inputCreatedAt?: string;
  outputRecordedAt?: string;
  orderSubmissionEnabled: boolean | null;
  entrySubmissionEnabled: boolean | null;
  entryBlockReason?: string;
  predictionCount: number | null;
  positionLotCount: number | null;
  intentCount: number | null;
  deliveryPendingCount: number | null;
  deliveryFailedCount: number | null;
  status: string;
}

export interface ConsoleV2Order {
  orderId: string;
  clientOrderId?: string;
  venueOrderId?: string;
  status: string;
  side?: string;
  price?: number | null;
  shares?: number | null;
  filledShares?: number | null;
  averageFillPrice?: number | null;
  executionAccountId?: string;
  modelId?: string;
  strategyId?: string;
  marketSource?: string;
  source?: string;
  marketId?: string;
  conditionId?: string;
  tokenId?: string;
  marketQuestion?: string;
  outcomeName?: string;
  createdAt?: string;
  updatedAt?: string;
  evidenceSummary: ConsoleV2OrderEvidenceSummary;
}

export interface ConsoleV2OrderEvidenceSummary {
  fillEvidenceState: string;
  accountingState: string;
  confirmedFillCount: number | null;
  appliedFillCount: number | null;
  pendingFillCount: number | null;
  openIssueCount: number | null;
  reservationState: string;
}

export interface ConsoleV2PositionLot {
  lotId: string;
  modelId?: string;
  strategyId?: string;
  executionAccountId?: string;
  marketId?: string;
  conditionId?: string;
  tokenId?: string;
  status: string;
  openingOrderId?: string;
  openingFillKey?: string;
  originalShares: number | null;
  remainingShares: number | null;
  originalCost: number | null;
  remainingCost: number | null;
  averageEntryPrice: number | null;
  openedAt?: string;
  closedAt?: string;
}

export interface ConsoleV2ReconciliationRun {
  runId: string;
  executionAccountId?: string;
  trigger?: string;
  focusOrderId?: string;
  status: string;
  result?: string;
  startedAt?: string;
  completedAt?: string;
}

export interface ConsoleV2ReconciliationIssue {
  issueId: string;
  runId?: string;
  executionAccountId?: string;
  issueType?: string;
  resolution?: string;
  severity?: string;
  status: string;
  reasonCode?: string;
  orderId?: string;
  venueOrderId?: string;
  venueTradeId?: string;
  marketId?: string;
  conditionId?: string;
  tokenId?: string;
  localValue?: string;
  remoteValue?: string;
  source?: string;
  observedAt?: string;
  firstObservedAt?: string;
  impactScope?: string;
  resolvedAt?: string;
}

export interface ConsoleV2Redemption {
  redemptionId: string;
  conditionId?: string;
  marketId?: string;
  executionAccountId?: string;
  status: string;
  transactionHash?: string;
  payoutBaseUnits?: number | null;
  receiptBlockNumber?: number | null;
  confirmations: number | null;
  createdAt?: string;
  updatedAt?: string;
  confirmedAt?: string;
  appliedAt?: string;
}

export interface ConsoleV2OrderTrace {
  observedAt?: string;
  order: Record<string, unknown>;
  deliveries: Array<Record<string, unknown>>;
  events: Array<Record<string, unknown>>;
  attempts: Array<Record<string, unknown>>;
  fills: Array<Record<string, unknown>>;
  positionLots: Array<Record<string, unknown>>;
  reconciliationIssues: Array<Record<string, unknown>>;
}

type RawRecord = Record<string, unknown>;
type PageParams = Record<string, string | number | undefined>;

async function requestV2<T>(service: ConsoleV2Service, path: string, params: PageParams = {}): Promise<T> {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const suffix = query.size ? `?${query.toString()}` : "";
  let response: Response;
  try {
    response = await fetch(`/api/console/v2/${service}/${path}${suffix}`, { cache: "no-store" });
  } catch {
    throw new ConsoleV2ApiError("控制台网络不可用，请检查服务连接。", 0, "UPSTREAM_UNAVAILABLE");
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = asRecord(payload);
    const nested = asRecord(error.error);
    const details = asRecord(error.details);
    const directError = typeof error.error === "string" ? error.error : undefined;
    throw new ConsoleV2ApiError(
      text(error.message) ?? directError ?? text(nested.message) ?? text(details.message) ?? "控制台接口请求失败",
      response.status,
      text(error.code) ?? text(nested.code) ?? text(details.code),
    );
  }
  return payload as T;
}

function pageFrom<T>(payload: unknown, decode: (value: RawRecord) => T): ConsoleV2Page<T> {
  const root = asRecord(payload);
  const data = asRecord(root.data ?? payload);
  const observedAt = requiredTime(data.observed_at, "observed_at");
  const items = arrayRecords(data.items).map(decode);
  const limit = exactPositiveInteger(data.limit, "limit");
  const offset = exactNonNegativeInteger(data.offset, "offset");
  const total = exactNonNegativeInteger(data.total, "total");
  const summary = asRecordOrUndefined(data.summary);
  return { items, limit, offset, total, hasMore: data.has_more === true, observedAt, summary };
}

function objectFrom<T>(payload: unknown, decode: (value: RawRecord) => T): T {
  const root = asRecord(payload);
  return decode(asRecord(root.data ?? payload));
}

function page<T>(service: ConsoleV2Service, resource: string, params: PageParams, decode: (value: RawRecord) => T): Promise<ConsoleV2Result<ConsoleV2Page<T>>> {
  return requestV2<unknown>(service, resource, { limit: 20, ...params }).then((payload) => ({ data: pageFrom(payload, decode), mode: "live" as const }));
}

function object<T>(service: ConsoleV2Service, resource: string, params: PageParams, decode: (value: RawRecord) => T): Promise<ConsoleV2Result<T>> {
  return requestV2<unknown>(service, resource, params).then((payload) => ({ data: objectFrom(payload, decode), mode: "live" as const }));
}

export const consoleV2 = {
  infra: {
    overview: () => object("infra", "overview", {}, decodeOverview),
    runningMarkets: (params: PageParams = {}) => page("infra", "running-markets", params, decodeRunningMarket),
    runningPool: (params: PageParams = {}) => page("infra", "running-pool", params, decodeRunningPool),
    runningGenerations: (params: PageParams = {}) => page("infra", "running-generations", params, decodeGeneration),
    selectionRuns: (params: PageParams = {}) => page("infra", "selection-runs", params, decodeSelectionRun),
    selectedMarkets: (params: PageParams = {}) => page("infra", "selected-markets", params, decodeSelectedMarket),
    predictions: (params: PageParams = {}) => page("infra", "predictions", params, decodePrediction),
    predictionModels: (params: PageParams = {}) => page("infra", "prediction-models", params, decodePredictionModel),
    predictionBatches: (params: PageParams = {}) => page("infra", "prediction-batches", params, decodePredictionBatch),
    predictionTasks: (params: PageParams = {}) => page("infra", "prediction-tasks", params, decodePredictionTask),
    assets: (params: PageParams = {}) => page("infra", "assets", params, decodeAsset),
    datasetMembers: (params: PageParams = {}) => page("infra", "dataset-members", params, decodeDatasetMember),
    marketData: (params: PageParams = {}) => page("infra", "market-data", params, decodeMarketData),
    settlements: (params: PageParams = {}) => page("infra", "market-settlements", params, decodeSettlement),
    pageJobs: (params: PageParams = {}) => page("infra", "page-jobs", params, decodePageJob),
    backtestProducts: (params: PageParams = {}) => page("infra", "backtest-products", params, decodeBacktestProduct),
    trackedRules: (params: PageParams = {}) => page("infra", "tracked-rules", params, decodeTrackedRule),
    serviceMetrics: () => object("infra", "service-metrics", {}, decodeServiceMetric),
  },
  trading: {
    accounts: () => object("trading", "accounts", {}, decodeAccounts),
    ledgerActivities: (params: PageParams = {}) => requestV2<unknown>("trading", "ledger-activities", params).then((payload) => ({ data: decodeTradingLedgerPage(payload), mode: "live" as const })),
    settlements: (params: PageParams = {}) => page("trading", "settlements", params, decodeAccountSettlement),
    runtime: () => object("trading", "runtime", {}, decodeRuntime),
    decisionCycles: (params: PageParams = {}) => page("trading", "decision-cycles", params, decodeDecisionCycle),
    decisionCycle: (id: string) => object("trading", `decision-cycles/${encodeURIComponent(id)}`, {}, decodeRecord),
    orders: (params: PageParams = {}) => page("trading", "orders", params, decodeOrder),
    orderTrace: (id: string) => object("trading", `orders/${encodeURIComponent(id)}/trace`, {}, decodeOrderTrace),
    portfolioHoldings: (params: PageParams = {}) => page("trading", "portfolio-holdings", params, (value) => decodeTradingPortfolioHolding(value, { requiredText, optionalText, optionalTime })),
    portfolioHoldingLots: (identity: ConsoleV2PortfolioHolding, params: PageParams = {}) => page("trading", "portfolio-holdings/lots", { ...params, holding_identity: portfolioHoldingIdentity(identity) }, decodePositionLot),
    holdings: (params: PageParams = {}) => page("trading", "holdings", params, decodeHolding),
    holdingLots: (identity: ConsoleV2Holding, params: PageParams = {}) => page("trading", "holdings/lots", { ...params, holding_identity: holdingIdentity(identity) }, decodePositionLot),
    positionLots: (params: PageParams = {}) => page("trading", "position-lots", params, decodePositionLot),
    reconciliationRuns: (params: PageParams = {}) => page("trading", "reconciliation-runs", params, decodeReconciliationRun),
    reconciliationIssues: (params: PageParams = {}) => page("trading", "reconciliation-issues", params, decodeReconciliationIssue),
    redemptions: (params: PageParams = {}) => page("trading", "redemptions", params, decodeRedemption),
    serviceMetrics: () => object("trading", "service-metrics", {}, decodeServiceMetric),
  },
};

function decodeOverview(value: RawRecord): ConsoleV2Overview {
  if (value.sources !== undefined && !Array.isArray(value.sources)) throw new ConsoleV2ContractError("平台概览列表无效");
  const seenSources = new Set<string>();
  const sources = arrayRecords(value.sources).map((item) => {
    const marketSource = requiredText(item.market_source, "overview.sources.market_source");
    if (!["POLYMARKET", "KALSHI"].includes(marketSource) || seenSources.has(marketSource)) throw new ConsoleV2ContractError("平台概览来源无效");
    seenSources.add(marketSource);
    const currentGeneration = item.current_generation ? decodeGeneration(asRecord(item.current_generation)) : undefined;
    if (currentGeneration?.marketSource && currentGeneration.marketSource !== marketSource) throw new ConsoleV2ContractError("平台概览代际来源不一致");
    const currentGenerations = arrayRecords(item.current_generations).map(decodeGeneration);
    if (currentGenerations.some((generation) => generation.marketSource && generation.marketSource !== marketSource)) throw new ConsoleV2ContractError("平台概览代际来源不一致");
    return {
      marketSource, currentGeneration, currentGenerations,
      currentMemberCount: nullableExactCount(item.current_member_count, "sources.current_member_count"),
      currentPredictionEnabledCount: nullableExactCount(item.current_prediction_enabled_count, "sources.current_prediction_enabled_count"),
      currentClassCounts: decodeClassCounts(item.current_class_counts, "sources.current_class_counts"),
      predictionCoverage: item.prediction_coverage ? decodePredictionCoverage(asRecord(item.prediction_coverage)) : undefined,
    };
  });
  const totals = asRecordOrUndefined(value.market_totals);
  if (totals && typeof totals.complete !== "boolean") throw new ConsoleV2ContractError("平台概览完整状态无效");
  return {
    observedAt: requiredTime(value.observed_at, "overview.observed_at"),
    sources,
    marketTotals: totals ? { memberCount: nullableExactCount(totals.member_count, "market_totals.member_count"), predictionEnabledCount: nullableExactCount(totals.prediction_enabled_count, "market_totals.prediction_enabled_count"), complete: totals.complete === true } : undefined,
    currentGeneration: value.current_generation ? decodeGeneration(asRecord(value.current_generation)) : undefined,
    activePoolCount: nullableNumber(value.active_pool_count),
    lastGeneration: value.last_generation ? decodeGeneration(asRecord(value.last_generation)) : undefined,
    poolDiffersFromGeneration: nullableBoolean(value.pool_differs_from_generation),
    predictionCoverage: value.prediction_coverage ? decodePredictionCoverage(asRecord(value.prediction_coverage)) : undefined,
    roundSchedule: value.round_schedule ? decodeRoundSchedule(asRecord(value.round_schedule)) : undefined,
  };
}

function decodeRoundSchedule(value: RawRecord): ConsoleV2RoundSchedule {
  if (!Array.isArray(value.rounds)) throw new ConsoleV2ContractError("轮次时间表无效");
  return {
    timezone: requiredText(value.timezone, "round_schedule.timezone"),
    businessDate: requiredText(value.business_date, "round_schedule.business_date"),
    rounds: arrayRecords(value.rounds).map((round) => ({
      roundIndex: exactPositiveInteger(round.round_index, "round_schedule.round_index"),
      domain: requiredText(round.domain, "round_schedule.domain"),
      slotAt: requiredTime(round.slot_at, "round_schedule.slot_at"),
      predict: round.predict === true,
      sources: arrayRecords(round.sources).map((lane) => ({
        marketSource: requiredText(lane.market_source, "round_schedule.market_source"),
        generationId: optionalId(lane.generation_id), status: optionalText(lane.status), observedAt: optionalTime(lane.observed_at),
      })),
    })),
  };
}

function decodeClassCounts(value: unknown, field: string): ConsoleV2ClassCounts | undefined {
  if (value === null || value === undefined) return undefined;
  const record = asRecord(value);
  return { core: exactNonNegativeInteger(record.core, `${field}.core`), borrowed: exactNonNegativeInteger(record.borrowed, `${field}.borrowed`), tracked: exactNonNegativeInteger(record.tracked, `${field}.tracked`) };
}

function countRecord(value: unknown, field: string): Record<string, number> | undefined {
  if (value === null || value === undefined) return undefined;
  return Object.fromEntries(Object.entries(asRecord(value)).map(([key, count]) => [key, exactNonNegativeInteger(count, `${field}.${key}`)]));
}

function decodeRoundSummary(value: unknown): ConsoleV2RoundSummary | undefined {
  if (value === null || value === undefined) return undefined;
  const record = asRecord(value);
  return {
    capacity: nullableExactCount(record.capacity, "round_summary.capacity"),
    ordinaryCapacity: nullableExactCount(record.ordinary_capacity, "round_summary.ordinary_capacity"),
    admitted: nullableExactCount(record.admitted, "round_summary.admitted"),
    exits: countRecord(record.exits, "round_summary.exits"),
    tiers: arrayRecords(record.tiers).map((tier) => ({ tier: requiredText(tier.tier, "round_summary.tiers.tier"), weight: nullableNumber(tier.weight), target: nullableExactCount(tier.target, "round_summary.tiers.target"), core: nullableExactCount(tier.core, "round_summary.tiers.core"), lent: nullableExactCount(tier.lent, "round_summary.tiers.lent"), received: nullableExactCount(tier.received, "round_summary.tiers.received") })),
    lending: arrayRecords(record.lending).map((lent) => ({ lender: requiredText(lent.lender, "round_summary.lending.lender"), receiver: requiredText(lent.receiver, "round_summary.lending.receiver"), count: nullableExactCount(lent.count, "round_summary.lending.count") })),
    capacityConflicts: arrayRecords(record.capacity_conflicts).map((conflict) => ({ ruleId: requiredText(conflict.rule_id, "round_summary.capacity_conflicts.rule_id"), eventId: optionalText(conflict.event_id), missing: nullableExactCount(conflict.missing, "round_summary.capacity_conflicts.missing") })),
    predictionGates: countRecord(record.prediction_gates, "round_summary.prediction_gates"),
    currentTierCounts: countRecord(record.current_tier_counts, "round_summary.current_tier_counts"),
  };
}

function decodeTrackedRule(value: RawRecord): ConsoleV2TrackedRule {
  return {
    ruleId: requiredText(value.rule_id, "tracked_rule.rule_id"), title: requiredText(value.title, "tracked_rule.title"),
    marketSource: requiredText(value.market_source, "tracked_rule.market_source"), domain: requiredText(value.domain, "tracked_rule.domain"),
    kind: optionalText(value.kind), series: optionalText(value.series), event: optionalText(value.event), market: optionalText(value.market),
    activeMemberCount: exactNonNegativeInteger(value.active_member_count, "tracked_rule.active_member_count"),
    trackedEventCount: exactNonNegativeInteger(value.tracked_event_count, "tracked_rule.tracked_event_count"),
    lastSeenAt: optionalTime(value.last_seen_at),
    capacityConflictMissing: exactNonNegativeInteger(value.capacity_conflict_missing, "tracked_rule.capacity_conflict_missing"),
  };
}

function decodePredictionCoverage(value: RawRecord): ConsoleV2PredictionCoverage {
  return {
    basis: requiredText(value.basis, "prediction_coverage.basis"),
    generationId: requiredId(value.generation_id, "prediction_coverage.generation_id"),
    generationObservedAt: requiredTime(value.generation_observed_at, "prediction_coverage.generation_observed_at"),
    eligibleMarketCount: nullableNumber(value.eligible_market_count),
    expectedTaskCount: nullableNumber(value.expected_task_count),
    completedTaskCount: nullableNumber(value.completed_task_count),
    pendingTaskCount: nullableNumber(value.pending_task_count),
    predictionAsOf: requiredTime(value.prediction_as_of, "prediction_coverage.prediction_as_of"),
    latestReceivedAt: optionalTime(value.latest_received_at),
    models: Array.isArray(value.models) ? arrayRecords(value.models).map(decodePredictionCoverageModel) : undefined,
  };
}

function decodePredictionCoverageModel(value: RawRecord): ConsoleV2PredictionCoverageModel {
  return { predictionModelId: requiredText(value.prediction_model_id, "prediction_coverage.models.prediction_model_id"), expectedTaskCount: nullableNumber(value.expected_task_count), completedTaskCount: nullableNumber(value.completed_task_count), pendingTaskCount: nullableNumber(value.pending_task_count) };
}

function decodePredictionModel(value: RawRecord): ConsoleV2PredictionModel {
  return { modelId: requiredText(value.model_id, "prediction_model.model_id"), currentDispatchChannels: dispatchChannels(value.current_dispatch_channels), taskCount: nullableNumber(value.task_count), resultCount: nullableNumber(value.result_count), directResultCount: nullableNumber(value.direct_result_count), sandboxResultCount: nullableNumber(value.sandbox_result_count), latestPredictionAsOf: optionalTime(value.latest_prediction_as_of), latestReceivedAt: optionalTime(value.latest_received_at) };
}

function decodePredictionBatch(value: RawRecord): ConsoleV2PredictionBatchSummary {
  return { modelId: requiredText(value.model_id, "prediction_batch.model_id"), predictionAsOf: requiredTime(value.prediction_as_of, "prediction_batch.prediction_as_of"), marketSource: requiredText(value.market_source, "prediction_batch.market_source"), resultCount: nullableNumber(value.result_count), sandboxCount: nullableNumber(value.sandbox_count), directResultCount: nullableNumber(value.direct_result_count), sandboxResultCount: nullableNumber(value.sandbox_result_count), unknownResultCount: nullableNumber(value.unknown_result_count), maxResultId: requiredId(value.max_result_id, "prediction_batch.max_result_id"), sourceKinds: textArray(value.source_kinds), generationIds: idArray(value.generation_ids, "prediction_batch.generation_ids"), generations: arrayRecords(value.generations).map((ref) => ({ generationId: requiredId(ref.generation_id, "prediction_batch.generations.generation_id"), domain: optionalText(ref.domain), businessDate: optionalText(ref.business_date), roundIndex: ref.round_index == null ? null : exactPositiveInteger(ref.round_index, "prediction_batch.generations.round_index") })), latestReceivedAt: optionalTime(value.latest_received_at) };
}

function decodeGeneration(value: RawRecord): ConsoleV2Generation {
  return {
    generationId: requiredId(value.generation_id, "generation_id"), marketSource: optionalText(value.market_source),
    sourceSelectionRunId: requiredId(value.source_selection_run_id, "source_selection_run_id"),
    status: requiredText(value.status, "generation.status"),
    isCurrent: nullableBoolean(value.is_current),
    observedAt: optionalTime(value.observed_at),
    publishedAt: optionalTime(value.published_at),
    memberCount: nullableNumber(value.member_count),
    predictionEnabledCount: nullableNumber(value.prediction_enabled_count),
    domain: optionalText(value.domain), businessDate: optionalText(value.business_date),
    roundIndex: value.round_index == null ? null : exactPositiveInteger(value.round_index, "generation.round_index"),
    classCounts: decodeClassCounts(value.class_counts, "generation.class_counts"),
    roundSummary: decodeRoundSummary(value.round_summary),
  };
}

function decodeRunningMarket(value: RawRecord): ConsoleV2RunningMarket {
  return {
    generationId: requiredId(value.generation_id, "running_market.generation_id"), marketSource: optionalText(value.market_source), domainVolumeRank: value.domain_volume_rank == null ? null : exactPositiveInteger(value.domain_volume_rank, "domain_volume_rank"),
    runningMarketId: requiredId(value.running_market_id, "running_market.running_market_id"),
    sourceSelectionRunId: requiredId(value.source_selection_run_id, "running_market.source_selection_run_id"),
    sourceSelectedMarketId: requiredId(value.source_selected_market_id, "running_market.source_selected_market_id"),
    marketId: requiredText(value.market_id, "running_market.market_id"),
    conditionId: value.market_source === "KALSHI" ? optionalText(value.condition_id) ?? "" : requiredText(value.condition_id, "running_market.condition_id"),
    question: requiredText(value.question, "running_market.question"),
    primaryDomain: optionalText(value.primary_domain), matchedDomains: textArray(value.matched_domains),
    volume24h: nullableNumber(value.volume_24h), domainRank: nullableNumber(value.domain_rank), predictionEnabled: nullableBoolean(value.prediction_enabled),
    marketObservedAt: optionalTime(value.market_observed_at), endAt: optionalTime(value.end_at),
    generationDomain: optionalText(value.generation_domain), membershipClass: optionalText(value.membership_class),
    entryTier: optionalText(value.entry_tier), currentTier: optionalText(value.current_tier), borrowedFromTier: optionalText(value.borrowed_from_tier),
    trackedRuleId: optionalText(value.tracked_rule_id), priorityRank: nullableNumber(value.priority_rank), predictionGate: optionalText(value.prediction_gate),
  };
}

function decodeRunningPool(value: RawRecord): ConsoleV2RunningPool {
  return {
    runningMarketId: requiredId(value.running_market_id, "running_pool.running_market_id"), marketSource: optionalText(value.market_source), marketId: requiredText(value.market_id, "running_pool.market_id"), conditionId: value.market_source === "KALSHI" ? optionalText(value.condition_id) ?? "" : requiredText(value.condition_id, "running_pool.condition_id"),
    sourceSelectedMarketId: requiredId(value.source_selected_market_id, "running_pool.source_selected_market_id"), sourceSelectionRunId: requiredId(value.source_selection_run_id, "running_pool.source_selection_run_id"),
    isActive: nullableBoolean(value.is_active), retiredAt: optionalTime(value.retired_at), retiredReason: optionalText(value.retired_reason), question: requiredText(value.question, "running_pool.question"), primaryDomain: optionalText(value.primary_domain), matchedDomains: textArray(value.matched_domains), volume24h: nullableNumber(value.volume_24h), marketObservedAt: optionalTime(value.market_observed_at), endAt: optionalTime(value.end_at),
    membershipClass: optionalText(value.membership_class), trackedRuleId: optionalText(value.tracked_rule_id), entryTier: optionalText(value.entry_tier), borrowedFromTier: optionalText(value.borrowed_from_tier), currentTier: optionalText(value.current_tier),
  };
}

function decodeSelectionRun(value: RawRecord): ConsoleV2SelectionRun {
  return {
    selectionRunId: requiredId(value.selection_run_id, "selection_run_id"), marketSource: optionalText(value.market_source), selectorType: optionalText(value.selector_type), policyName: optionalText(value.policy_name), policyVersion: optionalText(value.policy_version), status: requiredText(value.status, "selection_run.status"), isCurrent: nullableBoolean(value.is_current), candidateCount: nullableNumber(value.candidate_count), selectedCount: nullableNumber(value.selected_count), rejectedCount: nullableNumber(value.rejected_count), startedAt: optionalTime(value.started_at), completedAt: optionalTime(value.completed_at), publishedAt: optionalTime(value.published_at),
    domain: optionalText(value.domain), roundIndex: value.round_index == null ? null : exactPositiveInteger(value.round_index, "selection_run.round_index"),
  };
}

function decodeSelectedMarket(value: RawRecord): ConsoleV2SelectedMarket {
  return { selectedMarketId: requiredId(value.selected_market_id, "selected_market_id"), domainVolumeRank: value.domain_volume_rank == null ? null : exactPositiveInteger(value.domain_volume_rank, "domain_volume_rank"), selectionRunId: requiredId(value.selection_run_id, "selected_market.selection_run_id"), marketSource: optionalText(value.market_source), marketId: requiredText(value.market_id, "selected_market.market_id"), conditionId: value.market_source === "KALSHI" ? optionalText(value.condition_id) ?? "" : requiredText(value.condition_id, "selected_market.condition_id"), question: requiredText(value.question, "selected_market.question"), primaryDomain: optionalText(value.primary_domain), rank: nullableNumber(value.rank), endAt: optionalTime(value.end_at), volume24h: nullableNumber(value.volume_24h), selectedAt: optionalTime(value.selected_at) };
}

function decodePrediction(value: RawRecord): ConsoleV2Prediction {
  const sandboxId = optionalText(value.sandbox_id);
  return { predictionId: requiredText(value.prediction_id, "prediction_id"), sandboxId, sourceJobId: optionalText(value.source_job_id), marketSource: optionalText(value.market_source), selectionRunId: optionalId(value.selection_run_id), selectedMarketId: optionalId(value.selected_market_id), marketId: requiredText(value.market_id, "prediction.market_id"), conditionId: value.market_source === "KALSHI" ? optionalText(value.condition_id) ?? "" : requiredText(value.condition_id, "prediction.condition_id"), question: requiredText(value.question, "prediction.question"), primaryDomain: optionalText(value.primary_domain), roundDomain: nullableRoundDomain(value.round_domain), executionMode: optionalText(value.execution_mode), outcome0Name: optionalText(value.outcome_0_name), outcome0Probability: nullableNumber(value.outcome_0_probability), outcome1Name: optionalText(value.outcome_1_name), outcome1Probability: nullableNumber(value.outcome_1_probability), modelName: optionalText(value.model_name), ...optionalRun(value.prediction_run), predictorVersion: optionalText(value.predictor_version), predictionAsOf: optionalTime(value.prediction_as_of), receivedAt: optionalTime(value.received_at), completedAt: optionalTime(value.completed_at), generationId: optionalId(value.generation_id), sourceKind: sandboxId ? "SANDBOX" : value.sandbox_id === null && hasCompleteDirectIdentity(value) ? "DIRECT" : "UNKNOWN" };
}

function hasCompleteDirectIdentity(value: RawRecord) {
  return Boolean(optionalText(value.prediction_id) && optionalText(value.source_job_id) && optionalText(value.selected_market_id) && optionalText(value.model_name) && optionalTime(value.prediction_as_of) && optionalText(value.market_source) && optionalText(value.execution_mode) === "LIVE");
}

function decodePredictionTask(value: RawRecord): ConsoleV2PredictionTask {
  return { predictionId: requiredText(value.prediction_id, "prediction_task.prediction_id"), sourceJobId: optionalText(value.source_job_id), predictionModelId: requiredText(value.prediction_model_id, "prediction_task.prediction_model_id"), marketSource: optionalText(value.market_source), selectionRunId: requiredId(value.selection_run_id, "prediction_task.selection_run_id"), selectedMarketId: requiredId(value.selected_market_id, "prediction_task.selected_market_id"), marketId: requiredText(value.market_id, "prediction_task.market_id"), conditionId: value.market_source === "KALSHI" ? optionalText(value.condition_id) ?? "" : requiredText(value.condition_id, "prediction_task.condition_id"), question: requiredText(value.question, "prediction_task.question"), predictionAsOf: optionalTime(value.prediction_as_of), taskAvailableAt: optionalTime(value.task_available_at), status: requiredText(value.status, "prediction_task.status"), receivedAt: optionalTime(value.received_at), completedAt: optionalTime(value.completed_at), generationId: optionalId(value.generation_id) };
}

function decodeAsset(value: RawRecord): ConsoleV2Asset {
  return { assetKind: requiredText(value.asset_kind, "asset.asset_kind"), marketSource: optionalText(value.market_source), sandboxId: optionalText(value.sandbox_id), selectedMarketId: optionalId(value.selected_market_id), datasetMembershipIdentity: value.dataset_membership_identity ? decodeDatasetMembershipIdentity(asRecord(value.dataset_membership_identity)) : undefined, jobId: optionalText(value.job_id), marketId: optionalText(value.market_id), conditionId: optionalText(value.condition_id), question: optionalText(value.question), generatedQaId: optionalId(value.generated_qa_id), sourceQaId: optionalText(value.source_qa_id), qaVersion: nullableNumber(value.qa_version), mode: optionalText(value.mode), decisionAt: optionalTime(value.decision_at), informationCutoffAt: optionalTime(value.information_cutoff_at), builtAt: optionalTime(value.built_at), committedAt: optionalTime(value.committed_at), archiveSizeBytes: nullableNumber(value.archive_size_bytes), tradeEnabled: nullableBoolean(value.trade_enabled) };
}

function decodeDatasetMembershipIdentity(value: RawRecord): ConsoleV2DatasetMembershipIdentity {
  return { sourceNamespace: requiredText(value.source_namespace, "dataset_membership_identity.source_namespace"), externalDirectoryId: requiredText(value.external_directory_id, "dataset_membership_identity.external_directory_id"), memberCount: nullableNumber(value.member_count) };
}

function decodeDatasetMember(value: RawRecord): ConsoleV2DatasetMember {
  return { memberId: requiredId(value.member_id, "dataset_member.member_id"), datasetVersion: requiredText(value.dataset_version, "dataset_member.dataset_version"), variant: requiredText(value.variant, "dataset_member.variant"), purpose: requiredText(value.purpose, "dataset_member.purpose"), sourceNamespace: optionalText(value.source_namespace), externalDirectoryId: optionalText(value.external_directory_id), decisionAt: optionalTime(value.decision_at), sourceVersion: optionalText(value.source_version), status: requiredText(value.status, "dataset_member.status"), cleaningRecordId: optionalId(value.cleaning_record_id), artifactSha256: optionalText(value.artifact_sha256), createdAt: optionalTime(value.created_at), updatedAt: optionalTime(value.updated_at) };
}

function decodeMarketData(value: RawRecord): ConsoleV2MarketData {
  return { seriesId: requiredId(value.series_id, "market_data.series_id"), sampleAt: optionalTime(value.sample_at), status: requiredText(value.status, "market_data.status"), targetCount: nullableNumber(value.target_count), snapshotCount: nullableNumber(value.snapshot_count), okCount: nullableNumber(value.ok_count), emptyCount: nullableNumber(value.empty_count), missingCount: nullableNumber(value.missing_count), errorCount: nullableNumber(value.error_count), requestCount: nullableNumber(value.request_count), startedAt: optionalTime(value.started_at), completedAt: optionalTime(value.completed_at) };
}

function decodeSettlement(value: RawRecord): ConsoleV2Settlement {
  return { marketSource: optionalText(value.market_source), marketId: requiredText(value.market_id, "settlement.market_id"), conditionId: requiredText(value.condition_id, "settlement.condition_id"), status: requiredText(value.status, "settlement.status"), resolvedOutcome: optionalText(value.resolved_outcome), settlementYes: nullableNumber(value.settlement_yes), settlementNo: nullableNumber(value.settlement_no), closedAt: optionalTime(value.closed_at), resolvedAt: optionalTime(value.resolved_at), sourceAt: optionalTime(value.source_at), availableAt: optionalTime(value.available_at) };
}

function decodePageJob(value: RawRecord): ConsoleV2PageJob {
  return { jobId: requiredText(value.job_id, "page_job.job_id"), source: optionalText(value.source), variant: optionalText(value.variant), status: requiredText(value.status, "page_job.status"), attempts: nullableNumber(value.attempts), discoveredCount: nullableNumber(value.discovered_count), importedCount: nullableNumber(value.imported_count), errorCount: nullableNumber(value.error_count), updatedAt: optionalTime(value.updated_at), completedAt: optionalTime(value.completed_at) };
}

function decodeBacktestProduct(value: RawRecord): ConsoleV2BacktestProduct {
  return { productKind: requiredText(value.product_kind, "backtest_product.product_kind"), version: requiredText(value.version, "backtest_product.version"), status: requiredText(value.status, "backtest_product.status"), windowStart: optionalTime(value.window_start), windowEnd: optionalTime(value.window_end), publishedAt: optionalTime(value.published_at), count: nullableNumber(value.count) };
}


function decodeServiceMetric(value: RawRecord): ConsoleV2ServiceMetric {
  const runtime = asRecord(value.runtime); const memory = asRecord(value.memory);
  const service = requiredText(value.service, "service_metrics.service").replaceAll("_", "-");
  const local = asRecord(value.local_direct_24h);
  const localDirect24h = value.local_direct_24h == null ? undefined : {
    modelId: requiredText(local.model_id, "local_direct_24h.model_id"),
    waiting: exactNonNegativeInteger(local.waiting, "local_direct_24h.waiting"),
    leased: exactNonNegativeInteger(local.leased, "local_direct_24h.leased"),
    delivered: exactNonNegativeInteger(local.delivered, "local_direct_24h.delivered"),
    failed: exactNonNegativeInteger(local.failed, "local_direct_24h.failed"),
  };
  return { service, localDirect24h, observedAt: optionalTime(value.observed_at), uptimeSeconds: nullableNumber(value.uptime_seconds), runtime: { goroutines: nullableNumber(runtime.goroutines), goVersion: optionalText(runtime.go_version) }, memory: { heapAllocBytes: nullableNumber(memory.heap_alloc_bytes), heapInuseBytes: nullableNumber(memory.heap_inuse_bytes), sysBytes: nullableNumber(memory.sys_bytes ?? memory.heap_sys_bytes) }, availability: asStringRecord(value.availability) };
}

function decodeRuntime(value: RawRecord): ConsoleV2Runtime {
  const accountDataState = optionalText(value.account_data_state) ?? "unavailable";
  return { observedAt: requiredTime(value.observed_at, "runtime.observed_at"), runner: decodeRuntimeRunner(asRecord(value.runner)), bindings: arrayRecords(value.bindings).map(decodeBinding), submission: decodeRuntimeSubmission(asRecord(value.submission)), accountDataState, accounts: arrayRecords(value.accounts).map(decodeRuntimeAccount) };
}

function decodeRuntimeSubmission(value: RawRecord): ConsoleV2RuntimeSubmission {
  return { orderSubmissionEnabled: nullableBoolean(value.order_submission_enabled), entrySubmissionDisabled: nullableBoolean(value.entry_submission_disabled), submissionDisabledAccounts: textArray(value.submission_disabled_accounts), entryDisabledAccounts: textArray(value.entry_disabled_accounts), strategyDisabledAccounts: textArray(value.strategy_disabled_accounts), kalshiStrategyInputEnabled: nullableBoolean(value.kalshi_strategy_input_enabled) };
}

function decodeRuntimeAccount(value: RawRecord): ConsoleV2RuntimeAccount {
  return { executionAccountId: requiredText(value.execution_account_id, "runtime.account.execution_account_id"), modelId: requiredText(value.model_id, "runtime.account.model_id"), ...optionalRun(value.prediction_run), strategyId: requiredText(value.strategy_id, "runtime.account.strategy_id"), sourceMode: optionalText(value.source_mode) ?? "unknown", configuredBinding: nullableBoolean(value.configured_binding), databaseBindingEnabled: nullableBoolean(value.database_binding_enabled), riskPolicyEnabled: nullableBoolean(value.risk_policy_enabled), accountPaused: nullableBoolean(value.account_paused), strategyInputState: requiredText(value.strategy_input_state, "runtime.account.strategy_input_state"), entryGateState: requiredText(value.entry_gate_state, "runtime.account.entry_gate_state"), orderSubmissionState: requiredText(value.order_submission_state, "runtime.account.order_submission_state"), lastCycleAt: optionalTime(value.last_cycle_at), lastCycleStatus: optionalText(value.last_cycle_status), lastCycleEntryBlockReason: optionalText(value.last_cycle_entry_block_reason), lastReconciliationAt: optionalTime(value.last_reconciliation_at), lastReconciliationStatus: optionalText(value.last_reconciliation_status), openIssueCount: nullableNumber(value.open_issue_count), openOrderCount: nullableNumber(value.open_order_count) };
}

function decodeRuntimeRunner(value: RawRecord): ConsoleV2RuntimeRunner {
  return {
    enabled: nullableBoolean(value.enabled), running: nullableBoolean(value.running), loopStarted: nullableBoolean(value.loop_started), inFlight: nullableBoolean(value.in_flight), state: optionalText(value.state), intervalSeconds: nullableNumber(value.interval_seconds),
    loopStoppedAt: optionalTime(value.loop_stopped_at), nextBoundary: optionalTime(value.next_boundary), nextDueAt: optionalTime(value.next_due_at), lastStartedAt: optionalTime(value.last_started_at), lastCompletedAt: optionalTime(value.last_completed_at), lastSucceededAt: optionalTime(value.last_succeeded_at), hasLastError: nullableBoolean(value.has_last_error), lastErrorCode: optionalText(value.last_error_code), skippedBoundaries: nullableNumber(value.skipped_boundaries),
  };
}

function decodeBinding(value: RawRecord): ConsoleV2Binding {
  return { predictionModelId: optionalText(value.prediction_model_id), ...optionalRun(value.prediction_run), modelId: optionalText(value.model_id), strategyId: optionalText(value.strategy_id), executionAccountId: optionalText(value.execution_account_id), sourceMode: optionalText(value.source_mode) };
}

function decodeDecisionCycle(value: RawRecord): ConsoleV2DecisionCycle {
  return { cycleId: requiredText(value.cycle_id, "decision_cycle.cycle_id"), decisionAt: optionalTime(value.decision_at), modelId: optionalText(value.model_id), predictionModelId: optionalText(value.prediction_model_id), strategyId: optionalText(value.strategy_id), executionAccountId: optionalText(value.execution_account_id), inputId: optionalText(value.input_id), predictionSnapshotId: optionalText(value.prediction_snapshot_id), orderbookSnapshotSetId: optionalText(value.orderbook_snapshot_set_id), inputCreatedAt: optionalTime(value.input_created_at), outputRecordedAt: optionalTime(value.output_recorded_at), orderSubmissionEnabled: nullableBoolean(value.order_submission_enabled), entrySubmissionEnabled: nullableBoolean(value.entry_submission_enabled), entryBlockReason: optionalText(value.entry_block_reason), predictionCount: nullableNumber(value.prediction_count), positionLotCount: nullableNumber(value.position_lot_count), intentCount: nullableNumber(value.intent_count), deliveryPendingCount: nullableNumber(value.delivery_pending_count), deliveryFailedCount: nullableNumber(value.delivery_failed_count), status: requiredText(value.status, "decision_cycle.status") };
}

function decodeOrder(value: RawRecord): ConsoleV2Order {
  return { orderId: requiredText(value.order_id, "order.order_id"), clientOrderId: optionalText(value.client_order_id), venueOrderId: optionalText(value.venue_order_id), status: requiredText(value.status, "order.status"), side: optionalText(value.side), price: nullableNumber(value.price), shares: nullableNumber(value.shares), filledShares: nullableNumber(value.filled_shares), averageFillPrice: nullableNumber(value.average_fill_price), executionAccountId: optionalText(value.execution_account_id), modelId: optionalText(value.model_id), strategyId: optionalText(value.strategy_id), marketSource: optionalText(value.market_source), source: optionalText(value.venue ?? value.source), marketId: optionalText(value.market_id), conditionId: optionalText(value.condition_id), tokenId: optionalText(value.token_id), marketQuestion: optionalText(value.market_question), outcomeName: optionalText(value.outcome_name), createdAt: optionalTime(value.created_at), updatedAt: optionalTime(value.updated_at), evidenceSummary: decodeOrderEvidenceSummary(value.evidence_summary) };
}

function decodeOrderEvidenceSummary(value: unknown): ConsoleV2OrderEvidenceSummary {
  const record = asRecord(value);
  return { fillEvidenceState: optionalText(record.fill_evidence_state) ?? "unknown", accountingState: optionalText(record.accounting_state) ?? "unknown", confirmedFillCount: nullableNumber(record.confirmed_fill_count), appliedFillCount: nullableNumber(record.applied_fill_count), pendingFillCount: nullableNumber(record.pending_fill_count), openIssueCount: nullableNumber(record.open_issue_count), reservationState: optionalText(record.reservation_state) ?? "unknown" };
}

function decodePositionLot(value: RawRecord): ConsoleV2PositionLot {
  return { lotId: requiredText(value.lot_id, "position_lot.lot_id"), modelId: optionalText(value.model_id), strategyId: optionalText(value.strategy_id), executionAccountId: optionalText(value.execution_account_id), marketId: optionalText(value.market_id), conditionId: optionalText(value.condition_id), tokenId: optionalText(value.token_id), status: requiredText(value.status, "position_lot.status"), openingOrderId: optionalText(value.opening_order_id), openingFillKey: optionalText(value.opening_fill_key), originalShares: nullableNumber(value.original_shares), remainingShares: nullableNumber(value.remaining_shares), originalCost: nullableNumber(value.original_cost), remainingCost: nullableNumber(value.remaining_cost), averageEntryPrice: nullableNumber(value.average_entry_price), openedAt: optionalTime(value.opened_at), closedAt: optionalTime(value.closed_at) };
}

function decodeHolding(value: RawRecord): ConsoleV2Holding {
  return decodeTradingHolding(value, { requiredText, optionalText, optionalTime });
}

function decodeReconciliationRun(value: RawRecord): ConsoleV2ReconciliationRun {
  return { runId: requiredText(value.run_id, "reconciliation_run.run_id"), executionAccountId: optionalText(value.execution_account_id), trigger: optionalText(value.trigger), focusOrderId: optionalText(value.focus_order_id), status: requiredText(value.status, "reconciliation_run.status"), result: optionalText(value.result), startedAt: optionalTime(value.started_at), completedAt: optionalTime(value.completed_at) };
}

function decodeReconciliationIssue(value: RawRecord): ConsoleV2ReconciliationIssue {
  return { issueId: requiredText(value.issue_id, "reconciliation_issue.issue_id"), runId: optionalText(value.run_id), executionAccountId: optionalText(value.execution_account_id), issueType: optionalText(value.issue_type), resolution: optionalText(value.resolution), severity: optionalText(value.severity), status: requiredText(value.status, "reconciliation_issue.status"), reasonCode: optionalText(value.reason_code), orderId: optionalText(value.order_id), venueOrderId: optionalText(value.venue_order_id), venueTradeId: optionalText(value.venue_trade_id), marketId: optionalText(value.market_id), conditionId: optionalText(value.condition_id), tokenId: optionalText(value.token_id), localValue: optionalText(value.local_value), remoteValue: optionalText(value.remote_value), source: optionalText(value.source), observedAt: optionalTime(value.observed_at), firstObservedAt: optionalTime(value.first_observed_at), impactScope: optionalText(value.impact_scope), resolvedAt: optionalTime(value.resolved_at) };
}

function decodeRedemption(value: RawRecord): ConsoleV2Redemption {
  return { redemptionId: requiredText(value.redemption_id, "redemption.redemption_id"), conditionId: optionalText(value.condition_id), marketId: optionalText(value.market_id), executionAccountId: optionalText(value.execution_account_id), status: requiredText(value.status, "redemption.status"), transactionHash: optionalText(value.transaction_hash), payoutBaseUnits: nullableNumber(value.payout_base_units), receiptBlockNumber: nullableNumber(value.receipt_block_number), confirmations: nullableNumber(value.confirmations), createdAt: optionalTime(value.created_at), updatedAt: optionalTime(value.updated_at), confirmedAt: optionalTime(value.confirmed_at), appliedAt: optionalTime(value.applied_at) };
}

function decodeOrderTrace(value: RawRecord): ConsoleV2OrderTrace {
  return { observedAt: optionalTime(value.observed_at), order: asRecord(value.order), deliveries: arrayRecords(value.deliveries), events: arrayRecords(value.events), attempts: arrayRecords(value.attempts), fills: arrayRecords(value.fills), positionLots: arrayRecords(value.position_lots), reconciliationIssues: arrayRecords(value.reconciliation_issues) };
}

function decodeRecord(value: RawRecord): Record<string, unknown> { return value; }

function asRecord(value: unknown): RawRecord { return value !== null && typeof value === "object" && !Array.isArray(value) ? value as RawRecord : {}; }
function asRecordOrUndefined(value: unknown): RawRecord | undefined { const record = value === undefined || value === null ? undefined : asRecord(value); return record && Object.keys(record).length ? record : undefined; }
function arrayRecords(value: unknown): RawRecord[] { return Array.isArray(value) ? value.map(asRecord) : []; }
function textArray(value: unknown): string[] { return Array.isArray(value) ? value.filter((item) => typeof item === "string" && item.trim()).map(String) : []; }
function idArray(value: unknown, field: string): string[] { if (!Array.isArray(value)) throw new ConsoleV2ContractError(`V2 接口缺少 ${field}`); return value.map((item, index) => { if (typeof item !== "number" || !Number.isSafeInteger(item) || item < 1) throw new ConsoleV2ContractError(`V2 接口返回了无效的 ${field}[${index}]`); return String(item); }); }
function asStringRecord(value: unknown): Record<string, string> { const record = asRecord(value); return Object.fromEntries(Object.entries(record).filter(([, item]) => typeof item === "string").map(([key, item]) => [key, String(item)])); }
function text(value: unknown): string | undefined { return value === undefined || value === null || value === "" ? undefined : String(value); }
function requiredText(value: unknown, field: string): string { const result = text(value)?.trim(); if (!result) throw new ConsoleV2ContractError(`V2 接口缺少 ${field}`); return result; }
function requiredId(value: unknown, field: string): string { return requiredText(value, field); }
function nullableRoundDomain(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value !== "string" || !value.trim()) throw new ConsoleV2ContractError("V2 接口返回了无效的 prediction.round_domain");
  return value.trim();
}
/** Omit prediction_run unless it is an in-range integer; older backends do not send it. */
function optionalRun(value: unknown): { predictionRun?: number } { const run = predictionRunValue(value); return run === undefined ? {} : { predictionRun: run }; }
function optionalText(value: unknown): string | undefined { const result = text(value)?.trim(); return result || undefined; }
function optionalId(value: unknown): string | undefined { return optionalText(value); }
function optionalTime(value: unknown): string | undefined { return typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : undefined; }
function requiredTime(value: unknown, field: string): string { const result = optionalTime(value); if (!result) throw new ConsoleV2ContractError(`V2 接口缺少有效 ${field}`); return result; }
function nullableNumber(value: unknown): number | null { if (value === null || value === undefined || value === "") return null; const result = Number(value); return Number.isFinite(result) ? result : null; }
function exactPositiveInteger(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) throw new ConsoleV2ContractError(`V2 接口缺少有效 ${field}`);
  return value;
}
function exactNonNegativeInteger(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) throw new ConsoleV2ContractError(`V2 接口缺少有效 ${field}`);
  return value;
}
function nullableBoolean(value: unknown): boolean | null { return typeof value === "boolean" ? value : value === null || value === undefined ? null : String(value).toLowerCase() === "true" ? true : String(value).toLowerCase() === "false" ? false : null; }

export interface ConsoleV2Account {
  executionAccountId: string;
  marketSource: "POLYMARKET" | "KALSHI";
  strategyId?: string;
  mode?: "ACTIVE" | "SELL_ONLY" | "PAUSED";
  predictionModelId?: string;
  /** Run of the prediction model consumed by this account; absent without binding or on older backends. */
  predictionRun?: number;
  sourceMode?: "SANDBOX" | "DIRECT";
}
export interface ConsoleV2AccountSettlement { settlementId: string; marketSource: string; executionAccountId: string; marketId?: string; conditionId?: string; status: string; transactionHash?: string; payout?: string; createdAt?: string; updatedAt?: string; settledAt?: string; confirmedAt?: string; appliedAt?: string }
function decodeAccounts(value: RawRecord) {
  if (!Array.isArray(value.accounts)) throw new ConsoleV2ContractError("accounts列表无效");
  return { observedAt: requiredTime(value.observed_at, "accounts.observed_at"), accounts: arrayRecords(value.accounts).map((item): ConsoleV2Account => {
    const source = requiredText(item.market_source, "accounts.market_source");
    if (source !== "POLYMARKET" && source !== "KALSHI") throw new ConsoleV2ContractError("账户来源无效");
    const mode = optionalAccountText(item.mode);
    const sourceMode = optionalAccountText(item.source_mode);
    const strategyId = optionalAccountText(item.strategy_id);
    const predictionModelId = optionalAccountText(item.prediction_model_id);
    if (mode !== undefined && mode !== "ACTIVE" && mode !== "SELL_ONLY" && mode !== "PAUSED") throw new ConsoleV2ContractError("账户运行模式无效");
    if (sourceMode !== undefined && sourceMode !== "SANDBOX" && sourceMode !== "DIRECT") throw new ConsoleV2ContractError("账户预测来源无效");
    return {
      executionAccountId: requiredText(item.execution_account_id, "accounts.execution_account_id"), marketSource: source,
      ...(strategyId ? { strategyId } : {}),
      ...(mode ? { mode } : {}),
      ...(predictionModelId ? { predictionModelId } : {}),
      ...optionalRun(item.prediction_run),
      ...(sourceMode ? { sourceMode } : {}),
    };
  }) };
}
function optionalAccountText(value: unknown): string | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") throw new ConsoleV2ContractError("账户配置字段无效");
  return value.trim() || undefined;
}
function decodeAccountSettlement(value: RawRecord): ConsoleV2AccountSettlement {
  const marketSource = requiredText(value.market_source, "market_source");
  const status = requiredText(value.status, "status");
  const pmStatuses = ["READY", "APPROVAL_SUBMITTING", "APPROVAL_SUBMITTED", "REDEEM_SUBMITTING", "REDEEM_SUBMITTED", "CONFIRMED", "APPLIED", "MANUAL_REVIEW"];
  if ((marketSource !== "POLYMARKET" && marketSource !== "KALSHI") || !(marketSource === "KALSHI" ? ["APPLIED", "MANUAL_REVIEW"] : pmStatuses).includes(status)) throw new ConsoleV2ContractError("结算来源或状态无效");
  let payout: string | undefined;
  if (value.payout !== null && value.payout !== undefined) {
    if (typeof value.payout !== "string" || !/^-?\d+(?:\.\d+)?$/.test(value.payout) || !Number.isFinite(Number(value.payout))) throw new ConsoleV2ContractError("结算金额无效");
    payout = value.payout;
  }
  return { settlementId: requiredText(value.settlement_id, "settlement_id"), marketSource, executionAccountId: requiredText(value.execution_account_id, "execution_account_id"), marketId: optionalText(value.market_id), conditionId: optionalText(value.condition_id), status, transactionHash: optionalText(value.transaction_hash), payout, createdAt: optionalTime(value.created_at), updatedAt: optionalTime(value.updated_at), settledAt: optionalTime(value.settled_at), confirmedAt: optionalTime(value.confirmed_at), appliedAt: optionalTime(value.applied_at) };
}
function dispatchChannels(value: unknown): string[] {
  if (!Array.isArray(value) || value.some((item) => item !== "DIRECT" && item !== "SANDBOX_NEW_READY")) throw new ConsoleV2ContractError("模型当前派发元数据无效");
  return [...new Set(value)];
}

function nullableExactCount(value: unknown, field: string): number | null {
  return value === null || value === undefined ? null : exactNonNegativeInteger(value, field);
}
