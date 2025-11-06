// Simple toast notification utility
type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastOptions {
  type?: ToastType;
 duration?: number;
}

class Toast {
  static show(message: string, options: ToastOptions = {}) {
    const { type = 'info', duration = 3000 } = options;
    
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    
    // Add basic styling
    Object.assign(toast.style, {
      position: 'fixed',
      top: '20px',
      right: '20px',
      padding: '12px 16px',
      borderRadius: '4px',
      color: 'white',
      backgroundColor: this.getBackgroundColor(type),
      zIndex: '9999',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      maxWidth: '300px',
      wordWrap: 'break-word',
    });
    
    document.body.appendChild(toast);
    
    // Remove toast after duration
    setTimeout(() => {
      toast.style.transition = 'opacity 0.3s';
      toast.style.opacity = '0';
      setTimeout(() => {
        document.body.removeChild(toast);
      }, 300);
    }, duration);
  }
  
  private static getBackgroundColor(type: ToastType): string {
    const colors: Record<ToastType, string> = {
      success: '#22c55e',
      error: '#ef4444',
      info: '#3b82f6',
      warning: '#f59e0b'
    };
    
    return colors[type];
  }
}

export default Toast;