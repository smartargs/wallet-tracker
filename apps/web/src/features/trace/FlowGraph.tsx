import { useEffect, useMemo } from 'react';
import {
  Background,
  Controls,
  Handle,
  MarkerType,
  MiniMap,
  Position,
  ReactFlow,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Link } from 'react-router-dom';

import type { AddressLabel } from '@/data/types';
import { compactAmount, formatUnits, shortAddress } from '@/lib/format';
import { layoutPositions } from './layout';
import type { TraceGraph } from './trace';

export type TraceNodeData = {
  address: string;
  isRoot: boolean;
  hop: number;
  label: AddressLabel | null;
  terminal: string | null;
  expanded: boolean;
  droppedOutflows: number;
  busy: boolean;
  onExpand: (address: string) => void;
  [key: string]: unknown;
};

type TraceFlowNode = Node<TraceNodeData, 'trace'>;

function AddressNode({ data }: NodeProps<TraceFlowNode>) {
  const borderColor = data.isRoot
    ? 'var(--neo)'
    : data.terminal
      ? `var(--cat-${data.terminal})`
      : 'var(--border-strong)';

  return (
    <div
      className="rounded-card border bg-card px-3 py-2 shadow-rest"
      style={{ width: 220, borderColor }}
    >
      <Handle type="target" position={Position.Left} />
      <div className="flex items-center gap-1.5">
        {data.label && (
          <span className={`pill cat-${data.label.category} max-w-[130px] truncate`}>
            {data.label.label}
          </span>
        )}
        {data.isRoot && <span className="pill dir-in">root</span>}
        {data.terminal && <span className={`pill cat-${data.terminal}`}>{data.terminal}</span>}
      </div>
      <div className="mt-1 flex items-center justify-between gap-2">
        <Link to={`/address/${data.address}`} className="addr" title={data.address}>
          {shortAddress(data.address)}
        </Link>
        {!data.expanded && (
          <button
            className={`btn sm nodrag ${data.terminal ? '' : 'primary'}`}
            disabled={data.busy}
            title={
              data.terminal
                ? 'Tracing usually ends here (labeled infrastructure) — expand anyway'
                : undefined
            }
            onClick={() => data.onExpand(data.address)}
          >
            expand
          </button>
        )}
      </div>
      <div className="mt-0.5 text-[10px] text-ink-4">
        hop {data.hop}
        {data.droppedOutflows > 0 && ` · +${data.droppedOutflows} hidden`}
        {data.expanded && data.droppedOutflows === 0 && !data.isRoot && ' · fully expanded'}
      </div>
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

const nodeTypes = { trace: AddressNode };

/** Re-fit the viewport whenever the graph grows (auto-trace, expand). */
function AutoFit({ nodeCount }: { nodeCount: number }) {
  const { fitView } = useReactFlow();
  useEffect(() => {
    const id = requestAnimationFrame(() => fitView({ padding: 0.15, maxZoom: 1, duration: 300 }));
    return () => cancelAnimationFrame(id);
  }, [nodeCount, fitView]);
  return null;
}

export function FlowGraph({
  graph,
  labels,
  tokenSymbol,
  tokenDecimals,
  busy,
  onExpand,
}: {
  graph: TraceGraph;
  labels: Map<string, AddressLabel>;
  tokenSymbol: string;
  tokenDecimals: number;
  busy: boolean;
  onExpand: (address: string) => void;
}) {
  const { nodes, edges } = useMemo(() => {
    const nodeList = Object.values(graph.nodes);
    const edgeList = Object.values(graph.edges);
    const positions = layoutPositions(
      nodeList.map((n) => n.address),
      edgeList,
    );

    const maxTotal = edgeList.reduce((m, e) => {
      const v = BigInt(e.totalRaw);
      return v > m ? v : m;
    }, 1n);

    const nodes: TraceFlowNode[] = nodeList.map((n) => ({
      id: n.address,
      type: 'trace',
      position: positions.get(n.address) ?? { x: 0, y: 0 },
      data: {
        address: n.address,
        isRoot: n.address === graph.root,
        hop: n.hop,
        label: labels.get(n.address) ?? null,
        terminal: n.terminal,
        expanded: n.expanded,
        droppedOutflows: n.droppedOutflows,
        busy,
        onExpand,
      },
    }));

    const edges: Edge[] = edgeList.map((e) => {
      const amount = compactAmount(formatUnits(e.totalRaw, tokenDecimals));
      // stroke 1.5..5px on a log scale relative to the biggest edge
      const ratio = Number((BigInt(e.totalRaw) * 1000n) / maxTotal) / 1000 || 0.001;
      const width = 1.5 + 3.5 * Math.max(0, 1 + Math.log10(Math.max(ratio, 0.001)) / 3);
      return {
        id: e.id,
        source: e.from,
        target: e.to,
        label: `${amount} ${tokenSymbol}${e.count > 1 ? ` ×${e.count}` : ''}`,
        labelStyle: { fill: 'var(--ink-2)', fontSize: 11, fontFamily: 'var(--mono)' },
        labelBgStyle: { fill: 'var(--bg)', fillOpacity: 0.85 },
        style: { stroke: 'var(--ink-4)', strokeWidth: width },
        markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--ink-4)' },
      };
    });

    return { nodes, edges };
  }, [graph, labels, tokenSymbol, tokenDecimals, busy, onExpand]);

  return (
    <div className="h-[calc(100vh-220px)] min-h-[420px] overflow-hidden rounded-card border border-border bg-bg-tint">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.15, maxZoom: 1 }}
        proOptions={{ hideAttribution: true }}
        colorMode="dark"
        nodesConnectable={false}
        deleteKeyCode={null}
      >
        <AutoFit nodeCount={nodes.length} />
        <Background gap={24} color="var(--border)" />
        <Controls showInteractive={false} />
        <MiniMap pannable zoomable className="!bg-bg-tint" nodeColor="var(--border-strong)" />
      </ReactFlow>
    </div>
  );
}
