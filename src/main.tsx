import React, { Component, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FBF8F2] text-[#1F1A14] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#E5DCCB] rounded-lg p-6 text-center space-y-3">
            <h1 className="font-serif text-xl font-bold">পৃষ্ঠাটি লোড করতে সমস্যা হয়েছে</h1>
            <p className="text-sm text-[#5C5042]">
              দয়া করে ব্রাউজারটি রিলোড করুন অথবা সংরক্ষিত ডেটা রিসেট করে আবার চেষ্টা করুন।
            </p>
            <button
              type="button"
              onClick={() => {
                try {
                  localStorage.clear();
                } catch {
                  // Ignore storage errors
                }
                window.location.reload();
              }}
              className="px-4 py-2 text-sm font-medium bg-[#7A4E24] text-white rounded-md cursor-pointer"
            >
              পুনরায় লোড করুন
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
