import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';

function ApplicationForm() {
  const { jobId } = useParams();
  const [formData, setFormData] = useState({
    applicantName: '',
    applicantEmail: '',
    resumeLink: '',
    coverLetter: '',
  });
  const [status, setStatus] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);
    setError(null);
    try {
      const baseUrl = process.env.REACT_APP_APPLICATION_SERVICE_URL || 'http://localhost:3002';
      await axios.post(`${baseUrl}/applications`, {
        jobId,
        ...formData,
      });
      setStatus('Application submitted successfully!');
      setFormData({ applicantName: '', applicantEmail: '', resumeLink: '', coverLetter: '' });
    } catch (err) {
      console.error(err);
      setError('Failed to submit application');
    }
  };

  return (
    <div className="application-form">
      <h2>Apply for Job</h2>
      {status && <p className="success">{status}</p>}
      {error && <p className="error">{error}</p>}
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="applicantName">Name:</label>
          <input
            type="text"
            id="applicantName"
            name="applicantName"
            value={formData.applicantName}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label htmlFor="applicantEmail">Email:</label>
          <input
            type="email"
            id="applicantEmail"
            name="applicantEmail"
            value={formData.applicantEmail}
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label htmlFor="resumeLink">Resume link (optional):</label>
          <input
            type="url"
            id="resumeLink"
            name="resumeLink"
            value={formData.resumeLink}
            onChange={handleChange}
          />
        </div>
        <div>
          <label htmlFor="coverLetter">Cover Letter:</label>
          <textarea
            id="coverLetter"
            name="coverLetter"
            value={formData.coverLetter}
            onChange={handleChange}
          ></textarea>
        </div>
        <button type="submit">Submit Application</button>
      </form>
    </div>
  );
}

export default ApplicationForm;