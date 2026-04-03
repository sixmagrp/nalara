"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertCircle } from "lucide-react";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  errorMsg: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorMsg: ""
  };

  public static getDerivedStateFromError(error: Error): State {
    let msg = "An unexpected error occurred.";
    try {
      // Check if it's our custom Firestore error JSON
      const parsed = JSON.parse(error.message);
      if (parsed && parsed.error) {
        msg = `Database Error: ${parsed.error}`;
      } else {
        msg = error.message;
      }
    } catch (e) {
      msg = error.message;
    }
    return { hasError: true, errorMsg: msg };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="p-6 m-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-4">
          <AlertCircle className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
          <div>
            <h2 className="text-lg font-bold text-red-900 mb-1">Something went wrong</h2>
            <p className="text-sm text-red-700 font-mono break-all">{this.state.errorMsg}</p>
            <button
              className="mt-4 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-800 text-sm font-semibold rounded-lg transition-colors"
              onClick={() => this.setState({ hasError: false, errorMsg: "" })}
            >
              Try again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
