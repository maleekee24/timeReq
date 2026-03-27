import React, { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    error: null
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      let errorMessage = this.state.error?.message || 'Unknown error';
      let isFirestorePermissionError = false;

      try {
        const parsedError = JSON.parse(errorMessage);
        if (parsedError.error && parsedError.error.includes('Missing or insufficient permissions')) {
          isFirestorePermissionError = true;
        }
      } catch (e) {
        if (errorMessage.includes('Missing or insufficient permissions')) {
          isFirestorePermissionError = true;
        }
      }

      if (isFirestorePermissionError) {
        return (
          <div className="min-h-screen flex items-center justify-center bg-red-50 p-4">
            <div className="bg-white p-8 rounded-2xl shadow-xl max-w-lg w-full border border-red-100">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-center text-gray-900 mb-4">
                ไม่สามารถเข้าถึงฐานข้อมูลได้
              </h1>
              <p className="text-gray-600 mb-6 text-center">
                แอปพลิเคชันไม่มีสิทธิ์ในการอ่านหรือเขียนข้อมูลใน Firestore (Missing or insufficient permissions)
              </p>
              
              <div className="bg-gray-50 rounded-lg p-4 mb-6">
                <h2 className="font-semibold text-gray-800 mb-2">วิธีแก้ไข:</h2>
                <ol className="list-decimal list-inside text-sm text-gray-600 space-y-2">
                  <li>ไปที่ <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">Firebase Console</a></li>
                  <li>เลือกโปรเจกต์ <strong>time-a82ec</strong></li>
                  <li>ไปที่เมนู <strong>Firestore Database</strong> &gt; แท็บ <strong>Rules</strong></li>
                  <li>เปลี่ยนกฎเป็นโค้ดด้านล่างนี้ (สำหรับการทดสอบ):</li>
                </ol>
                <pre className="mt-3 bg-gray-800 text-green-400 p-3 rounded text-xs overflow-x-auto">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`}
                </pre>
                <p className="text-xs text-red-500 mt-2 mt-2">
                  * หมายเหตุ: กฎนี้อนุญาตให้ทุกคนเข้าถึงข้อมูลได้ ใช้สำหรับการทดสอบเท่านั้น
                </p>
              </div>
              
              <button 
                onClick={() => window.location.reload()}
                className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white rounded-xl font-medium transition-colors"
              >
                โหลดหน้าเว็บใหม่
              </button>
            </div>
          </div>
        );
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <div className="bg-white p-8 rounded-2xl shadow-xl max-w-lg w-full">
            <h1 className="text-2xl font-bold text-red-600 mb-4">เกิดข้อผิดพลาด</h1>
            <p className="text-gray-600 mb-4">ขออภัย มีบางอย่างผิดปกติเกิดขึ้น</p>
            <pre className="bg-gray-100 p-4 rounded text-sm text-red-800 overflow-auto max-h-40">
              {errorMessage}
            </pre>
            <button 
              onClick={() => window.location.reload()}
              className="mt-6 w-full py-2 px-4 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
            >
              โหลดหน้าเว็บใหม่
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
