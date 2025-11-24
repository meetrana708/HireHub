import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import JobList from './components/JobList';
import JobDetail from './components/JobDetail';
import ApplicationForm from './components/ApplicationForm';
import './App.css';

function App() {
  return (
    <div className="App">
      <nav className="navbar">
        <h1>HireHub</h1>
        <Link to="/">Home</Link>
      </nav>
      <Routes>
        <Route path="/" element={<JobList />} />
        <Route path="/jobs/:id" element={<JobDetail />} />
        <Route path="/apply/:jobId" element={<ApplicationForm />} />
      </Routes>
    </div>
  );
}

export default App;