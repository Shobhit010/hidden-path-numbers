export interface Point {
  x: number;
  y: number;
}

export interface TileData {
  x: number;
  y: number;
  isPath: boolean;
  distanceToPath: number;
  isRevealed: boolean;
  isCurrent: boolean;
}

export function generatePath(width: number, height: number): Point[] {
  const path: Point[] = [];
  let current: Point = { x: 0, y: 0 };
  path.push({ ...current });

  const target: Point = { x: width - 1, y: height - 1 };

  while (current.x !== target.x || current.y !== target.y) {
    const possibleMoves: Point[] = [];
    const moves = [
      { x: 1, y: 0 },  // Right
      { x: -1, y: 0 }, // Left
      { x: 0, y: 1 },  // Down
      { x: 0, y: -1 }  // Up
    ];

    for (const m of moves) {
      const nx = current.x + m.x;
      const ny = current.y + m.y;
      
      // Keep within bounds
      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        // Prevent immediate backtracking or crossing
        if (!path.some(p => p.x === nx && p.y === ny)) {
          // Heuristic: Weight moves towards target higher, but allow others
          const distToTarget = Math.abs(target.x - nx) + Math.abs(target.y - ny);
          const currentDist = Math.abs(target.x - current.x) + Math.abs(target.y - current.y);
          
          // Add twice if it's "forward" progress, or once if it's "sideways/back"
          // This keeps the snaking but ensures we reach the end
          if (distToTarget < currentDist) {
            possibleMoves.push({ x: nx, y: ny }, { x: nx, y: ny }, { x: nx, y: ny });
          } else {
            possibleMoves.push({ x: nx, y: ny });
          }
        }
      }
    }

    if (possibleMoves.length === 0) break; // Stuck (unlikely given weighting)

    current = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
    path.push({ ...current });
  }

  return path;
}

export function calculateDistances(width: number, height: number, path: Point[]): number[][] {
  const distances: number[][] = Array.from({ length: height }, () => Array(width).fill(0));

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let minDist = Infinity;
      for (const p of path) {
        const dist = Math.abs(x - p.x) + Math.abs(y - p.y);
        if (dist < minDist) minDist = dist;
      }
      distances[y][x] = minDist;
    }
  }

  return distances;
}
