'use client';

import { useState, useRef } from 'react';
import { Upload, FileText, X, Check } from 'lucide-react';

export default function FileUpload({ selectedFile, setSelectedFile }) {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('idle');
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    const pdfFile = files.find((file) => file.type === 'application/pdf');

    if (pdfFile) {
      setSelectedFile({
        name: pdfFile.name,
        size: (pdfFile.size / (1024 * 1024)).toFixed(1) + ' MB',
        file: pdfFile,
      });
      simulateUpload();
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(1) + ' MB',
        file,
      });
      simulateUpload();
    }
  };

  const simulateUpload = () => {
    setUploadStatus('uploading');
    setTimeout(() => {
      setUploadStatus('success');
    }, 2000);
  };

  const removeFile = () => {
    setSelectedFile(null);
    setUploadStatus('idle');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black p-4 flex items-center justify-center">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-white to-gray-300 rounded-2xl mb-4">
            <FileText className="w-8 h-8 text-black" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">PDF Processor</h1>
          <p className="text-gray-300 text-lg">
            Upload or select a PDF to get started
          </p>
        </div>

        {/* Main Upload Container */}
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 shadow-2xl">
          {!selectedFile ? (
            <div className="space-y-6">
              {/* Drag & Drop Zone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
                  isDragOver
                    ? 'border-white bg-white/20 scale-105'
                    : 'border-gray-400 hover:border-white hover:bg-white/5'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={handleFileSelect}
                  className="hidden"
                />

                <div className="flex flex-col items-center space-y-4">
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${
                      isDragOver
                        ? 'bg-white text-black scale-110'
                        : 'bg-gray-800 text-white'
                    }`}
                  >
                    <Upload className="w-8 h-8" />
                  </div>

                  <div>
                    <h3 className="text-xl font-semibold text-white mb-2">
                      {isDragOver ? 'Drop your PDF here' : 'Upload PDF File'}
                    </h3>
                    <p className="text-gray-300">
                      Drag and drop your PDF or click to browse
                    </p>
                    <p className="text-sm text-gray-400 mt-2">
                      Maximum file size: 10MB
                    </p>
                  </div>
                </div>

                {/* Animated border effect */}
                <div className="absolute inset-0 rounded-2xl opacity-0 hover:opacity-100 transition-opacity duration-300">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-white/10 to-gray-300/10 animate-pulse"></div>
                </div>
              </div>
            </div>
          ) : (
            /* Selected File Display */
            <div className="text-center space-y-6">
              <div className="relative inline-flex items-center justify-center w-20 h-20 bg-gradient-to-r from-white to-gray-300 rounded-2xl">
                {uploadStatus === 'uploading' ? (
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-black border-t-transparent"></div>
                ) : uploadStatus === 'success' ? (
                  <Check className="w-10 h-10 text-black" />
                ) : (
                  <FileText className="w-10 h-10 text-black" />
                )}
              </div>

              <div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  {selectedFile.name}
                </h3>
                <p className="text-gray-300 mb-4">{selectedFile.size}</p>

                {uploadStatus === 'uploading' && (
                  <div className="w-full bg-gray-800 rounded-full h-2 mb-4">
                    <div
                      className="bg-gradient-to-r from-white to-gray-300 h-2 rounded-full animate-pulse"
                      style={{ width: '100%' }}
                    ></div>
                  </div>
                )}

                {uploadStatus === 'success' && (
                  <div className="inline-flex items-center space-x-2 text-green-500 mb-4">
                    <Check className="w-5 h-5" />
                    <span>Successfully uploaded!</span>
                  </div>
                )}
              </div>

              <div className="flex space-x-4 justify-center">
                <button
                  onClick={removeFile}
                  className="flex items-center space-x-2 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl transition-colors duration-300 border border-gray-600"
                >
                  <X className="w-5 h-5" />
                  <span>Remove</span>
                </button>

                <button className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-white to-gray-300 hover:from-gray-100 hover:to-gray-200 text-black rounded-xl transition-all duration-300 shadow-lg hover:shadow-white/25 font-medium">
                  <span>Process PDF</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}