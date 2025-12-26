import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught error:", error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-slate-800">
            <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-2xl w-full border border-slate-200">
                <h1 className="text-3xl font-bold text-rose-600 mb-4">Bir şeyler ters gitti.</h1>
                <p className="text-slate-600 mb-6">Uygulama beklenmedik bir hatayla karşılaştı ve durduruldu.</p>
                
                <div className="bg-slate-900 text-slate-50 p-4 rounded-xl overflow-auto max-h-64 text-sm font-mono mb-6">
                    <p className="font-bold text-rose-400 mb-2">{this.state.error && this.state.error.toString()}</p>
                    <pre>{this.state.errorInfo && this.state.errorInfo.componentStack}</pre>
                </div>

                <button 
                    onClick={() => window.location.reload()}
                    className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors"
                >
                    Sayfayı Yenile
                </button>
            </div>
        </div>
      );
    }

    return this.props.children; 
  }
}

export default ErrorBoundary;
