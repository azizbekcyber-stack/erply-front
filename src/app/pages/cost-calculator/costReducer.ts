import {
  createCostItem,
  createEmptyProduct,
  createMaterial,
  safeNumber,
  type CostItem,
  type Labor,
  type Material,
  type Product,
} from "./costCalculator";

export type CostListKey = "utilities" | "additionalCosts";

export type CostAction =
  | { type: "SET_NAME"; name: string }
  | { type: "SET_QUANTITY"; quantity: number }
  | { type: "ADD_MATERIAL" }
  | { type: "UPDATE_MATERIAL"; id: string; patch: Partial<Material> }
  | { type: "REMOVE_MATERIAL"; id: string }
  | { type: "ADD_COST_ITEM"; list: CostListKey }
  | {
      type: "UPDATE_COST_ITEM";
      list: CostListKey;
      id: string;
      patch: Partial<CostItem>;
    }
  | { type: "REMOVE_COST_ITEM"; list: CostListKey; id: string }
  | { type: "SET_LABOR"; patch: Partial<Labor> }
  | { type: "RESET" }
  | { type: "HYDRATE"; product: Product };

export const initialProduct: Product = createEmptyProduct();

export function costReducer(state: Product, action: CostAction): Product {
  switch (action.type) {
    case "SET_NAME":
      return { ...state, name: action.name };

    case "SET_QUANTITY":
      // quantity must be > 0 for cost-per-unit; allow user to type but clamp
      return { ...state, quantity: safeNumber(action.quantity) };

    case "ADD_MATERIAL":
      return { ...state, materials: [...state.materials, createMaterial()] };

    case "UPDATE_MATERIAL":
      return {
        ...state,
        materials: state.materials.map((m) =>
          m.id === action.id ? { ...m, ...sanitizeMaterial(action.patch) } : m,
        ),
      };

    case "REMOVE_MATERIAL":
      return {
        ...state,
        materials: state.materials.filter((m) => m.id !== action.id),
      };

    case "ADD_COST_ITEM":
      return {
        ...state,
        [action.list]: [...state[action.list], createCostItem()],
      };

    case "UPDATE_COST_ITEM":
      return {
        ...state,
        [action.list]: state[action.list].map((c) =>
          c.id === action.id ? { ...c, ...sanitizeCostItem(action.patch) } : c,
        ),
      };

    case "REMOVE_COST_ITEM":
      return {
        ...state,
        [action.list]: state[action.list].filter((c) => c.id !== action.id),
      };

    case "SET_LABOR":
      return {
        ...state,
        labor: { ...state.labor, ...sanitizeLabor(action.patch) },
      };

    case "RESET":
      return createEmptyProduct();

    case "HYDRATE":
      return action.product;

    default:
      return state;
  }
}

function sanitizeMaterial(patch: Partial<Material>): Partial<Material> {
  const out: Partial<Material> = { ...patch };
  if (patch.price !== undefined) out.price = safeNumber(patch.price);
  if (patch.amount !== undefined) out.amount = safeNumber(patch.amount);
  return out;
}

function sanitizeCostItem(patch: Partial<CostItem>): Partial<CostItem> {
  const out: Partial<CostItem> = { ...patch };
  if (patch.cost !== undefined) out.cost = safeNumber(patch.cost);
  return out;
}

function sanitizeLabor(patch: Partial<Labor>): Partial<Labor> {
  const out: Partial<Labor> = {};
  if (patch.workerCount !== undefined)
    out.workerCount = safeNumber(patch.workerCount);
  if (patch.hourlyRate !== undefined)
    out.hourlyRate = safeNumber(patch.hourlyRate);
  if (patch.hoursWorked !== undefined)
    out.hoursWorked = safeNumber(patch.hoursWorked);
  return out;
}
