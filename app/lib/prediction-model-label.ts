import type { ConsoleV2PredictionModel } from "./console-v2";

export const ASTRA_ONLINE_LABEL = "Astra 6.3 online";

/** Presentation only. Neither the API model ID nor the historical binding changes. */
export function predictionModelLabel(modelId: string, sourceKind?: string) {
  // The stable route ID predates configurable reasoning effort.
  if (modelId === "Astra 6.3 Persistent") return ASTRA_ONLINE_LABEL;
  return modelId === "v4.1 flash" && sourceKind === "DIRECT" ? "v4.1 flash online" : modelId;
}

export function modelChoiceValue(modelId: string, sourceKind: string) {
  return modelId ? JSON.stringify([modelId, sourceKind]) : "";
}

export function predictionModelChoices(catalogue: ConsoleV2PredictionModel[]) {
  return catalogue.flatMap((item) => {
    const { modelId, currentDispatchChannels: channels } = item;
    const direct = channels.includes("DIRECT");
    const sandbox = channels.includes("SANDBOX_NEW_READY");
    const hasDirect = direct || (item.directResultCount ?? 0) > 0;
    const hasSandbox = sandbox || (item.sandboxResultCount ?? 0) > 0;
    // Persist a source filter for the shared Flash ID even if one of its
    // channels is temporarily disabled. Other single-channel links stay valid.
    const split = modelId === "v4.1 flash" || (hasDirect && hasSandbox);
    const option = (kind: string, active: boolean) => {
      const sourceKind = split ? kind : "";
      const value = modelChoiceValue(modelId, sourceKind);
      const channel = kind === "DIRECT" ? "Direct" : "Sandbox";
      const label = predictionModelLabel(modelId, kind) + (active ? " · " + channel : "");
      return { modelId, sourceKind, value, label, active };
    };
    if (!hasDirect && !hasSandbox) return [option("", false)];
    return [...(hasSandbox ? [option("SANDBOX", sandbox)] : []), ...(hasDirect ? [option("DIRECT", direct)] : [])];
  });
}
