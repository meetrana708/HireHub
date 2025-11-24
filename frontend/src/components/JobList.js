import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function JobList() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        // Determine the URL for the job service.  When running locally via
        // docker-compose, the job service listens on port 3001; when the
        // frontend is deployed behind an API gateway you can set the
        // REACT_APP_JOB_SERVICE_URL environment variable to the appropriate
        // endpoint.  See the README for details.
        const baseUrl = process.env.REACT_APP_JOB_SERVICE_URL || 'http://localhost:3001';
        const response = await axios.get(`${baseUrl}/jobs`);
        setJobs(response.data);
      } catch (err) {
        console.error(err);
        setError('Failed to load jobs');
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  if (loading) return <p>Loading jobs...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="job-list">
      <h2>Available Jobs</h2>
      {jobs.length === 0 ? (
        <p>No jobs available at the moment.</p>
      ) : (
        <ul>
          {jobs.map((job) => (
            <li key={job._id} className="job-item">
              <h3>{job.title}</h3>
              <p>{job.company} – {job.location}</p>
              <Link to={`/jobs/${job._id}`}>View Details</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default JobList;