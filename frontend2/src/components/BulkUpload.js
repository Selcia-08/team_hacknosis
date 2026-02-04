import { useState } from 'react';
import { motion } from 'framer-motion';
import './BulkUpload.css';

const BulkUpload = ({ onUpload }) => {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [previewData, setPreviewData] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const parseCSV = (text) => {
    const lines = text.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      
      const values = lines[i].split(',').map(v => v.trim());
      const row = {};
      
      headers.forEach((header, idx) => {
        row[header] = values[idx] || '';
      });
      
      data.push(row);
    }

    return data;
  };

  const validateData = (data) => {
    const validData = [];
    const errors = [];

    data.forEach((row, idx) => {
      const errors_item = [];

      if (!row.pickupLocation) errors_item.push('Missing pickup location');
      if (!row.dropLocation) errors_item.push('Missing drop location');
      if (!row.totalWeight || isNaN(row.totalWeight)) errors_item.push('Invalid weight');
      if (!row.deliveryDate) errors_item.push('Missing delivery date');

      if (errors_item.length === 0) {
        validData.push({
          id: `PKG-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          pickupLocation: row.pickupLocation,
          dropLocation: row.dropLocation,
          numberOfPackages: parseInt(row.numberOfPackages) || 1,
          totalWeight: parseFloat(row.totalWeight),
          packageType: row.packageType || 'standard',
          buildingType: row.buildingType || 'house',
          floorNumber: parseInt(row.floorNumber) || 1,
          elevatorAvailable: row.elevatorAvailable || 'yes',
          deliveryDate: row.deliveryDate,
          deliveryTimeWindow: row.deliveryTimeWindow || 'morning',
          routeDifficulty: row.routeDifficulty || 'easy',
          status: 'Pending'
        });
      } else {
        errors.push({ row: idx + 1, errors: errors_item });
      }
    });

    return { validData, errors };
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      processFile(files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = async (file) => {
    setErrorMessage('');
    
    if (!file.name.endsWith('.csv')) {
      setErrorMessage('Please upload a CSV file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const data = parseCSV(text);
        
        if (data.length === 0) {
          setErrorMessage('CSV file is empty');
          return;
        }

        const { validData, errors } = validateData(data);
        
        setUploadedFile(file);
        setPreviewData({
          valid: validData,
          invalid: errors,
          total: data.length
        });

        if (errors.length > 0) {
          setErrorMessage(`${errors.length} row(s) have issues`);
        }
      } catch (error) {
        setErrorMessage('Error parsing CSV file: ' + error.message);
      }
    };
    reader.readAsText(file);
  };

  const handleUpload = async () => {
    if (previewData.valid && previewData.valid.length > 0) {
      try {
        setIsProcessing(true);
        await onUpload(previewData.valid);
        setUploadedFile(null);
        setPreviewData([]);
      } catch (error) {
        setErrorMessage('Error uploading packages: ' + error.message);
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: 0.5 }
    }
  };

  return (
    <motion.div
      className="bulk-upload-container"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Upload Area */}
      <motion.div
        className={`upload-area glass ${dragActive ? 'active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        whileHover={{ scale: dragActive ? 1.02 : 1 }}
      >
        <div className="upload-content">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className="upload-icon">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          
          <h3 className="upload-title">Upload CSV File</h3>
          <p className="upload-subtitle">Drag and drop your CSV file here or click to browse</p>
          
          <label className="upload-label">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="upload-input"
            />
            <span className="upload-button">Choose File</span>
          </label>

          <p className="upload-hint">Supported format: CSV</p>
        </div>
      </motion.div>

      {errorMessage && (
        <motion.div
          className="error-message"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          ⚠ {errorMessage}
        </motion.div>
      )}

      {/* Preview Section */}
      {uploadedFile && previewData.valid && previewData.valid.length > 0 && (
        <motion.div
          className="preview-section"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="preview-header">
            <h3>Preview ({previewData.valid.length} valid records)</h3>
            {previewData.invalid && previewData.invalid.length > 0 && (
              <span className="invalid-badge">
                {previewData.invalid.length} invalid
              </span>
            )}
          </div>

          <div className="preview-table-wrapper">
            <table className="preview-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Pickup</th>
                  <th>Drop</th>
                  <th>Weight</th>
                  <th>Date</th>
                  <th>Type</th>
                </tr>
              </thead>
              <tbody>
                {previewData.valid.slice(0, 5).map((pkg, idx) => (
                  <tr key={idx} className="valid-row">
                    <td>{pkg.id}</td>
                    <td>{pkg.pickupLocation}</td>
                    <td>{pkg.dropLocation}</td>
                    <td>{pkg.totalWeight} kg</td>
                    <td>{pkg.deliveryDate}</td>
                    <td>{pkg.packageType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {previewData.valid.length > 5 && (
            <p className="preview-more">
              ... and {previewData.valid.length - 5} more rows
            </p>
          )}

          {previewData.invalid && previewData.invalid.length > 0 && (
            <div className="invalid-section">
              <h4>Invalid Records</h4>
              {previewData.invalid.slice(0, 3).map((error, idx) => (
                <div key={idx} className="invalid-row">
                  <span className="row-number">Row {error.row}:</span>
                  <span className="error-text">{error.errors.join(', ')}</span>
                </div>
              ))}
              {previewData.invalid.length > 3 && (
                <p className="more-errors">... and {previewData.invalid.length - 3} more</p>
              )}
            </div>
          )}

          <div className="preview-actions">
            <motion.button
              type="button"
              className="cancel-button"
              onClick={() => {
                setUploadedFile(null);
                setPreviewData([]);
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Cancel
            </motion.button>
            <motion.button
              type="button"
              className="confirm-button"
              onClick={handleUpload}
              disabled={isProcessing || !previewData.valid || previewData.valid.length === 0}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isProcessing ? 'Uploading...' : `Upload ${previewData.valid.length} Packages`}
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* CSV Template */}
      <motion.div
        className="template-section glass"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h3>CSV Template</h3>
        <p>Your CSV file should have the following columns:</p>
        <div className="template-code">
          <pre>pickupLocation,dropLocation,numberOfPackages,totalWeight,packageType,buildingType,floorNumber,elevatorAvailable,deliveryDate,deliveryTimeWindow,routeDifficulty</pre>
        </div>
        <p className="template-example">
          Example: <code>Warehouse A,123 Main St,2,15.5,standard,apartment,3,yes,2026-02-10,morning,easy</code>
        </p>
      </motion.div>
    </motion.div>
  );
};

export default BulkUpload;
