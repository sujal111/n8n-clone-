'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  BackgroundVariant,
  MiniMap,
} from 'reactflow';
import 'reactflow/dist/style.css';
import axios from 'axios';
import { Workflow, TriggerType, ActionType } from '@n8n-clone/types';
import { Save, Plus, ArrowLeft } from 'lucide-react';
import TriggerNode from '@/components/TriggerNode';
import ActionNode from '@/components/ActionNode';
import NodeConfigModal from '@/components/NodeConfigModal';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
};

export default function WorkflowBuilder() {
  const params = useParams();
  const router = useRouter();
  const workflowId = params.id as string;

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [workflow, setWorkflow] = useState<Workflow | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [showConfigModal, setShowConfigModal] = useState(false);

  useEffect(() => {
    fetchWorkflow();
  }, [workflowId]);

  const fetchWorkflow = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/workflows/${workflowId}`);
      const wf: Workflow = response.data;
      setWorkflow(wf);

      // Convert to ReactFlow format
      const flowNodes = wf.nodes.map((node) => ({
        id: node.id,
        type: node.type,
        position: node.position,
        data: node.data,
      }));

      const flowEdges = wf.edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
      }));

      setNodes(flowNodes);
      setEdges(flowEdges);
    } catch (error) {
      console.error('Error fetching workflow:', error);
    }
  };

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const saveWorkflow = async () => {
    if (!workflow) return;

    try {
      const workflowNodes = nodes.map((node) => ({
        id: node.id,
        type: node.type as 'trigger' | 'action',
        position: node.position,
        data: node.data,
      }));

      const workflowEdges = edges.map((edge) => ({
        id: edge.id,
        source: edge.source,
        target: edge.target,
      }));

      await axios.put(`${API_URL}/api/workflows/${workflowId}`, {
        nodes: workflowNodes,
        edges: workflowEdges,
      });

      alert('Workflow saved successfully!');
    } catch (error) {
      console.error('Error saving workflow:', error);
      alert('Failed to save workflow');
    }
  };

  const addTriggerNode = (triggerType: TriggerType) => {
    const newNode: Node = {
      id: `trigger-${Date.now()}`,
      type: 'trigger',
      position: { x: 250, y: 100 },
      data: {
        triggerType,
        config: {},
      },
    };

    setNodes((nds) => [...nds, newNode]);
    setShowAddMenu(false);
  };

  const addActionNode = (actionType: ActionType) => {
    const newNode: Node = {
      id: `action-${Date.now()}`,
      type: 'action',
      position: { x: 250, y: 300 },
      data: {
        actionType,
        config: {},
      },
    };

    setNodes((nds) => [...nds, newNode]);
    setShowAddMenu(false);
  };

  const onNodeClick = (event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    setShowConfigModal(true);
  };

  const updateNodeConfig = (nodeId: string, config: any, credentialId?: string) => {
    setNodes((nds) =>
      nds.map((node) => {
        if (node.id === nodeId) {
          return {
            ...node,
            data: {
              ...node.data,
              config,
              credentialId,
            },
          };
        }
        return node;
      })
    );
    setShowConfigModal(false);
    setSelectedNode(null);
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="bg-white border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/')}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-semibold">{workflow?.name || 'Workflow'}</h1>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddMenu(!showAddMenu)}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            <Plus size={20} />
            Add Node
          </button>
          <button
            onClick={saveWorkflow}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Save size={20} />
            Save
          </button>
        </div>
      </div>

      {/* Add Node Menu */}
      {showAddMenu && (
        <div className="absolute top-16 right-4 z-50 bg-white rounded-lg shadow-lg border p-4 w-64">
          <h3 className="font-semibold mb-3">Add Trigger</h3>
          <div className="space-y-2 mb-4">
            <button
              onClick={() => addTriggerNode(TriggerType.MANUAL)}
              className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded"
            >
              Manual Trigger
            </button>
            <button
              onClick={() => addTriggerNode(TriggerType.WEBHOOK)}
              className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded"
            >
              Webhook Trigger
            </button>
            <button
              onClick={() => addTriggerNode(TriggerType.CRON)}
              className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded"
            >
              Cron Trigger
            </button>
          </div>

          <h3 className="font-semibold mb-3">Add Action</h3>
          <div className="space-y-2">
            <button
              onClick={() => addActionNode(ActionType.TELEGRAM)}
              className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded"
            >
              Telegram
            </button>
            <button
              onClick={() => addActionNode(ActionType.EMAIL)}
              className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded"
            >
              Email (Resend)
            </button>
            <button
              onClick={() => addActionNode(ActionType.LLM)}
              className="w-full text-left px-3 py-2 hover:bg-gray-100 rounded"
            >
              LLM
            </button>
          </div>
        </div>
      )}

      {/* Workflow Canvas */}
      <div className="flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onNodeClick={onNodeClick}
          nodeTypes={nodeTypes}
          fitView
        >
          <Background variant={BackgroundVariant.Dots} />
          <Controls />
          <MiniMap />
        </ReactFlow>
      </div>

      {/* Node Config Modal */}
      {showConfigModal && selectedNode && (
        <NodeConfigModal
          node={selectedNode}
          onClose={() => {
            setShowConfigModal(false);
            setSelectedNode(null);
          }}
          onSave={updateNodeConfig}
        />
      )}
    </div>
  );
}
