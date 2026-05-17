import { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { removeNotification } from '../redux/slices/ui.slice';
import { AlertCircle, CheckCircle, AlertTriangle, Info, X } from 'lucide-react';

const TOAST_DURATION_MS = 5000;

const getIcon = (type) => {
  switch (type) {
    case 'success':
      return <CheckCircle size={20} />;
    case 'error':
      return <AlertCircle size={20} />;
    case 'warning':
      return <AlertTriangle size={20} />;
    default:
      return <Info size={20} />;
  }
};

const getStyles = (type) => {
  switch (type) {
    case 'success':
      return 'bg-green-900/20 border-green-700 text-green-400';
    case 'error':
      return 'bg-red-900/20 border-red-700 text-red-400';
    case 'warning':
      return 'bg-yellow-900/20 border-yellow-700 text-yellow-400';
    default:
      return 'bg-blue-900/20 border-blue-700 text-blue-400';
  }
};

function ToastItem({ notification, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(notification.id);
    }, TOAST_DURATION_MS);

    return () => clearTimeout(timer);
  }, [notification.id, onDismiss]);

  return (
    <div
      className={`flex items-start gap-3 p-4 rounded-lg border ${getStyles(
        notification.type || 'info'
      )} animate-in fade-in slide-in-from-right-2`}
    >
      <div className="flex-shrink-0">{getIcon(notification.type)}</div>
      <div className="flex-1">
        {notification.title && (
          <h4 className="font-semibold text-sm">{notification.title}</h4>
        )}
        <p className="text-sm">{notification.message}</p>
      </div>
      <button
        onClick={() => onDismiss(notification.id)}
        className="text-current opacity-50 hover:opacity-100 transition-opacity"
      >
        <X size={16} />
      </button>
    </div>
  );
}

export default function Toast() {
  const dispatch = useDispatch();
  const { notifications } = useSelector(state => state.ui);

  const handleDismiss = (id) => dispatch(removeNotification(id));

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-sm">
      {notifications.map((notification) => (
        <ToastItem
          key={notification.id}
          notification={notification}
          onDismiss={handleDismiss}
        />
      ))}
    </div>
  );
}
