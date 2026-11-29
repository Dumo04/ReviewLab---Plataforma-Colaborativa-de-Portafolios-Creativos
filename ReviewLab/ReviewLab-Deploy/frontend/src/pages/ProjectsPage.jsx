import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { projectService } from '../services/projectService';
import { ProjectCard } from '../components/ProjectCard';
import { Navbar } from '../components/Navbar';

export function ProjectsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const message = location.state?.message;
    if (typeof message !== 'string' || !message) {
      return;
    }

    setSuccess(message);
    navigate(location.pathname + location.search + location.hash, {
      replace: true,
      state: null
    });
  }, [location, navigate]);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await projectService.getProjects();
        setProjects(response.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load projects');
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  return (
    <>
      <Navbar />
      <div className="projects-container">
        <h1>All Projects</h1>

        {success && <div className="success-message" role="status">{success}</div>}
        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="empty-state">
            <p>No projects yet. Be the first to create one!</p>
          </div>
        ) : (
          <div className="projects-grid">
            {projects.map(project => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
