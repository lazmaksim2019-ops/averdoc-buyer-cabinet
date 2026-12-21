import type { Order, DemoState } from "@/lib/types";
import { getDemoStateSpec } from "@/lib/status-machine";

export interface KnownDemoState {
  state: DemoState;
  title: string;
  isPreview: boolean;
  isCurrent: boolean;
}

export const ALL_DEMO_STATES: DemoState[] = [
  "accepted",
  "matching",
  "preparing",
  "shipped"
];

export function getKnownDemoStates(order: Order): KnownDemoState[] {
  void order;
  return ALL_DEMO_STATES.map((state) => {
    const spec = getDemoStateSpec(state);
    return {
      state,
      title: spec.title,
      isPreview: spec.isPreview,
      isCurrent: state === "matching"
    };
  });
}
