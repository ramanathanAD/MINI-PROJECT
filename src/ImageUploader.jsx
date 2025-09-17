import React, { useState } from 'react';
import axios from 'axios';

const ImageUploader = () => {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Function to handle the file selection from the input field
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFile(selectedFile);
    if (selectedFile) {
      setPreviewUrl(URL.createObjectURL(selectedFile));
      // Reset previous states when a new file is selected
      setPrediction(null);
      setError(null);
    } else {
      setPreviewUrl(null);
    }
  };

  // Function to send the image to the backend for prediction
  const handlePredict = async () => {
    if (!file) {
      setError('Please select an image file first. 🐄');
      return;
    }

    setLoading(true);
    setError(null);
    setPrediction(null);

    // Create a FormData object to send the file to the API
    const formData = new FormData();
    formData.append('file', file);

    try {
      // **IMPORTANT:** Replace this URL with the one provided by your ngrok tunnel in Google Colab
      const backendUrl = 'https://b412e8765f7b.ngrok-free.app/predict'; 
      const response = await axios.post(backendUrl, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Update the state with the prediction result
      setPrediction(response.data);
    } catch (err) {
      setError('Error making prediction. Please check your backend server and URL. 🙁');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', textAlign: 'center', fontFamily: 'Arial, sans-serif' }}>
      <h1>Cattle Breed Predictor 🐮</h1>
      <p>Upload an image of a cattle to predict its breed.</p>
      
      <input 
        type="file" 
        onChange={handleFileChange} 
        accept="image/*" 
        style={{ marginBottom: '20px' }} 
      />
      
      {previewUrl && (
        <div style={{ marginTop: '20px' }}>
          <h3>Image Preview:</h3>
          <img 
            src={previewUrl} 
            alt="Preview" 
            style={{ maxWidth: '300px', maxHeight: '300px', border: '1px solid #ccc' }} 
          />
        </div>
      )}
      
      <button 
        onClick={handlePredict} 
        disabled={!file || loading}
        style={{ 
          marginTop: '20px', 
          padding: '10px 20px', 
          fontSize: '16px',
          cursor: 'pointer',
          backgroundColor: '#4CAF50',
          color: 'white',
          border: 'none',
          borderRadius: '5px'
        }}
      >
        {loading ? 'Predicting...' : 'Predict Breed'}
      </button>

      {error && <p style={{ color: 'red', marginTop: '10px' }}>{error}</p>}

      {prediction && (
        <div style={{ 
          marginTop: '20px', 
          border: '1px solid #ccc', 
          padding: '15px', 
          backgroundColor: '#f9f9f9',
          borderRadius: '8px' 
        }}>
          <h3>Prediction Result:</h3>
          <p>The predicted breed is: <strong>{prediction.prediction}</strong></p>
          <p>Confidence: {(prediction.confidence * 100).toFixed(2)}%</p>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;