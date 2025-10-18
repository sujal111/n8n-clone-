import { Handle, Position } from 'reactflow';
import { Zap, Webhook, Clock } from 'lucide-react';
import { TriggerType } from '@n8n-clone/types';

export default function TriggerNode({ data }: any) {
  const getIcon = () => {
    switch (data.triggerType) {
      case TriggerType.MANUAL:
        return <Zap size={20} className="text-yellow-600" />;
      case TriggerType.WEBHOOK:
        return <Webhook size={20} className="text-blue-600" />;
      case TriggerType.CRON:
        return <Clock size={20} className="text-purple-600" />;
      default:
        return <Zap size={20} />;
    }
  };

  const getLabel = () => {
    switch (data.triggerType) {
      case TriggerType.MANUAL:
        return 'Manual Trigger';
      case TriggerType.WEBHOOK:
        return 'Webhook';
      case TriggerType.CRON:
        return 'Cron Schedule';
      default:
        return 'Trigger';
    }
  };

  return (
    <div className="px-4 py-3 shadow-md rounded-lg bg-white border-2 border-gray-200">
      <div className="flex items-center gap-2">
        {getIcon()}
        <div className="font-medium text-sm">{getLabel()}</div>
      </div>
      {data.config?.path && (
        <div className="text-xs text-gray-500 mt-1">{data.config.path}</div>
      )}
      {data.config?.expression && (
        <div className="text-xs text-gray-500 mt-1">{data.config.expression}</div>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
