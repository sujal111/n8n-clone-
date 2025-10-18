import { Handle, Position } from 'reactflow';
import { Send, Mail, Brain } from 'lucide-react';
import { ActionType } from '@n8n-clone/types';

export default function ActionNode({ data }: any) {
  const getIcon = () => {
    switch (data.actionType) {
      case ActionType.TELEGRAM:
        return <Send size={20} className="text-blue-500" />;
      case ActionType.EMAIL:
        return <Mail size={20} className="text-green-500" />;
      case ActionType.LLM:
        return <Brain size={20} className="text-purple-500" />;
      default:
        return <Send size={20} />;
    }
  };

  const getLabel = () => {
    switch (data.actionType) {
      case ActionType.TELEGRAM:
        return 'Telegram';
      case ActionType.EMAIL:
        return 'Email';
      case ActionType.LLM:
        return 'LLM';
      default:
        return 'Action';
    }
  };

  return (
    <div className="px-4 py-3 shadow-md rounded-lg bg-white border-2 border-gray-200">
      <Handle type="target" position={Position.Top} />
      <div className="flex items-center gap-2">
        {getIcon()}
        <div className="font-medium text-sm">{getLabel()}</div>
      </div>
      {data.config?.message && (
        <div className="text-xs text-gray-500 mt-1 truncate max-w-[150px]">
          {data.config.message}
        </div>
      )}
      {data.config?.subject && (
        <div className="text-xs text-gray-500 mt-1 truncate max-w-[150px]">
          {data.config.subject}
        </div>
      )}
      {data.config?.prompt && (
        <div className="text-xs text-gray-500 mt-1 truncate max-w-[150px]">
          {data.config.prompt}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
