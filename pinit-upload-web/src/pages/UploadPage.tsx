import { useState } from 'react';
import type { DragEvent, ChangeEvent } from 'react';
import '../UploadPage.css';

const UploadPage = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      setFile(files[0]);
    }
  };

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      setFile(files[0]);
    }
  };

  const encryptFile = async (file: File) => {
    const arrayBuffer = await file.arrayBuffer();

    const key = await crypto.subtle.generateKey(
      {
        name: "AES-GCM",
        length: 256,
      },
      true,
      ["encrypt", "decrypt"]
    );

    const iv = crypto.getRandomValues(new Uint8Array(12));

    const encryptedData = await crypto.subtle.encrypt(
      {
        name: "AES-GCM",
        iv,
      },
      key,
      arrayBuffer
    );

    return {
      encryptedData,
      key,
      iv,
    };
  };

  const handleUpload = async () => {
  if (!file) {
    alert("Please select a file first");
    return;
  }

  try {
    setLoading(true);

    // Step 1: Encrypt
    const encrypted = await encryptFile(file);
    console.log("Encrypted:", encrypted);

    // Step 2: Send to backend
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("http://localhost:5000/api/upload", {
      method: "POST",
      body: formData,
    });

    const data = await response.json();
    console.log("Server response:", data);

    // Step 3: Update UI
    setResult(data);

    // Step 4: Show success message
    alert("File encrypted and analyzed successfully");

  } catch (error) {
    console.error(error);
    alert("Upload failed");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="upload-container">
      <div className="upload-card">
        <h1 className="upload-title">PINIT Secure Upload</h1>
        
        <div 
          className={`upload-box ${isDragging ? 'dragging' : ''}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="upload-content">
            <div className="upload-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
            </div>
            <p className="upload-text">
              {file ? file.name : 'Drag and drop your file here, or click to browse'}
            </p>
          </div>
        </div>

        <div className="upload-actions">
          <input
            type="file"
            id="file-input"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
          <button 
            className="select-button"
            onClick={() => document.getElementById('file-input')?.click()}
          >
            Select File
          </button>
          
          {file && (
            <button 
              className="upload-button"
              onClick={handleUpload}
              disabled={loading}
              style={{ opacity: loading ? 0.6 : 1 }}
            >
              {loading ? "Uploading..." : "Upload"}
            </button>
          )}
        </div>

        {result && (
          <div style={{ 
            marginTop: '20px', 
            padding: '15px', 
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            borderRadius: '12px',
            border: '1px solid rgba(255, 255, 255, 0.2)'
          }}>
            <p style={{ color: 'white', margin: '5px 0' }}>File: {result.fileName}</p>
            <p style={{ color: 'white', margin: '5px 0' }}>Source: {result.source || "Not detected"}</p>
            <p style={{ color: 'white', margin: '5px 0' }}>Confidence: {result.confidence || "-"}</p>
            {result.reason && (
              <div style={{ marginTop: '10px' }}>
                <p style={{ color: 'white', margin: '5px 0', fontWeight: 'bold' }}>Reason:</p>
                <p style={{ color: 'rgba(255, 255, 255, 0.8)', margin: '3px 0', fontSize: '14px' }}>
                  {result.reason}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadPage;
