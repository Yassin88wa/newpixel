import React, { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#030303] flex items-center justify-center p-4 text-center font-sans" dir="rtl">
          <div className="max-w-md w-full bg-[#0d0f12] border border-red-900/30 rounded-3xl p-8 shadow-2xl">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="text-red-500 w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black text-white mb-2">حدث خطأ غير متوقع</h1>
            <p className="text-gray-400 mb-6 text-sm leading-relaxed">
              واجه التطبيق مشكلة أثناء التشغيل. يرجى التأكد من اتصالك بالإنترنت وتحديث الصفحة.
            </p>
            
            <div className="bg-black/30 rounded-xl p-4 mb-6 border border-white/5 text-left dir-ltr overflow-auto max-h-32">
                <code className="text-red-400 text-xs font-mono break-all">
                    {this.state.error?.message}
                </code>
            </div>

            <button
              onClick={() => {
                  localStorage.removeItem('newpixel_current_user'); // Clear potential bad data
                  window.location.reload();
              }}
              className="w-full py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCw size={18} /> تحديث الصفحة وإصلاح
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}