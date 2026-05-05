import { useState } from 'react';
import './UploadPage.css';

const UploadPage = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files[0]) {
      setSelectedFile(files[0]);
    }
  };

  const handleFileSelect = (e) => {
    const files = e.target.files;
    if (files && files[0]) {
      setSelectedFile(files[0]);
    }
  };

  const handleUpload = () => {
    if (selectedFile) {
      console.log('File to upload:', selectedFile);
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
              {selectedFile ? selectedFile.name : 'Drag and drop your file here, or click to browse'}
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
            onClick={() => document.getElementById('file-input').click()}
          >
            Select File
          </button>
          
          {selectedFile && (
            <button 
              className="upload-button"
              onClick={handleUpload}
            >
              Upload
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default UploadPage;
