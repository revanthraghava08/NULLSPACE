interface FloorGridProps {
  width: number;
  depth: number;
}

function FloorGrid({ width, depth }: FloorGridProps) {
  const size = Math.max(width, depth);
  const divisions = Math.max(1, Math.round(size * 2));

  return (
    <gridHelper
      args={[
        size,
        divisions,
        "#0891b2",
        "#334155",
      ]}
      position={[0, 0.015, 0]}
    />
  );
}

export default FloorGrid;