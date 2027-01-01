export function greatestCommonDivisor(first: number, second: number): number {
  let a = Math.abs(Math.trunc(first));
  let b = Math.abs(Math.trunc(second));
  while (b !== 0) [a, b] = [b, a % b];
  return a;
}

export function leastCommonMultiple(first: number, second: number): number {
  if (first === 0 || second === 0) return 0;
  return Math.abs(Math.trunc(first * second)) / greatestCommonDivisor(first, second);
}

export function scaleRatio(valueA: number, valueB: number, targetB: number): number | null {
  if (valueB <= 0 || targetB < 0) return null;
  return (valueA * targetB) / valueB;
}

export function mean(values: readonly number[]): number | null {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
}

export function dataRange(values: readonly number[]): number | null {
  if (!values.length) return null;
  return Math.max(...values) - Math.min(...values);
}

export function shouldShowBatteryReminder(level: number, threshold = 20): boolean {
  return level < threshold;
}

export type LinearSearchStatus = "running" | "found" | "missing" | "boundary";

export function advanceLinearSearch({
  values,
  target,
  index,
  stopAtEnd,
}: {
  values: readonly string[];
  target: string;
  index: number;
  stopAtEnd: boolean;
}): { index: number; status: LinearSearchStatus } {
  if (index >= values.length) return { index: values.length, status: stopAtEnd ? "missing" : "boundary" };
  if (values[index] === target) return { index, status: "found" };
  if (index === values.length - 1) return { index: values.length, status: stopAtEnd ? "missing" : "boundary" };
  return { index: index + 1, status: "running" };
}

export interface FoodRelation {
  food: string;
  consumer: string;
}

export function directFoodWebNeighbors(speciesId: string, relations: FoodRelation[]): string[] {
  return [...new Set(relations.flatMap((relation) => {
    if (relation.food === speciesId) return [relation.consumer];
    if (relation.consumer === speciesId) return [relation.food];
    return [];
  }))];
}

export type GridDirection = "up" | "right" | "down" | "left";
export type GridPosition = { x: number; y: number };
export type GridTraceStatus = "goal" | "blocked" | "outside" | "incomplete";

export interface GridTrace {
  status: GridTraceStatus;
  position: GridPosition;
  visited: GridPosition[];
  failedAt: number | null;
}

const directionDelta: Record<GridDirection, GridPosition> = {
  up: { x: 0, y: -1 },
  right: { x: 1, y: 0 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
};

export function traceGridProgram({
  width,
  height,
  start,
  goal,
  blocked,
  commands,
}: {
  width: number;
  height: number;
  start: GridPosition;
  goal: GridPosition;
  blocked: GridPosition[];
  commands: GridDirection[];
}): GridTrace {
  let position = { ...start };
  const visited = [{ ...start }];
  if (position.x === goal.x && position.y === goal.y) return { status: "goal", position, visited, failedAt: null };

  for (let index = 0; index < commands.length; index += 1) {
    const delta = directionDelta[commands[index]];
    const next = { x: position.x + delta.x, y: position.y + delta.y };
    if (next.x < 0 || next.y < 0 || next.x >= width || next.y >= height) {
      return { status: "outside", position, visited, failedAt: index };
    }
    if (blocked.some((cell) => cell.x === next.x && cell.y === next.y)) {
      return { status: "blocked", position, visited, failedAt: index };
    }
    position = next;
    visited.push({ ...position });
    if (position.x === goal.x && position.y === goal.y) return { status: "goal", position, visited, failedAt: null };
  }
  return { status: "incomplete", position, visited, failedAt: null };
}
