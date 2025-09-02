import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Row, 
  Col, 
  Card, 
  Button, 
  Alert,
  Spinner
} from 'react-bootstrap';
import { getDashboardStats } from '../../services/api';
import UserManagement from './UserManagement';
import StoreManagement from './StoreManagement';
import { useLocation, useNavigate } from 'react-router-dom'; // Add these imports

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  // Determine active tab based on current path
  const getActiveTab = () => {
    if (location.pathname.includes('/admin/users')) return 'users';
    if (location.pathname.includes('/admin/stores')) return 'stores';
    return 'dashboard';
  };

  const [activeTab, setActiveTab] = useState(getActiveTab());

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  // Update active tab when location changes
  useEffect(() => {
    setActiveTab(getActiveTab());
  }, [location.pathname]);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getDashboardStats();
      
      console.log('📊 Dashboard stats response:', response.data);
      
      if (response.data) {
        setStats(response.data);
      } else {
        setError('Invalid response format from server');
      }
    } catch (error) {
      console.error('❌ Error fetching dashboard stats:', error);
      setError(error.response?.data?.message || 'Failed to load dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'dashboard') {
      navigate('/admin');
    } else {
      navigate(`/admin/${tab}`);
    }
  };

  const renderDashboard = () => (
    <Row>
      {loading ? (
        <Col md={12} className="text-center">
          <div className="py-5">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3">Loading dashboard statistics...</p>
          </div>
        </Col>
      ) : error ? (
        <Col md={12}>
          <Alert variant="danger">
            {error}
            <Button variant="outline-danger" size="sm" className="ms-3" onClick={fetchDashboardStats}>
              Retry
            </Button>
          </Alert>
        </Col>
      ) : (
        <>
          <Col md={4}>
            <Card className="mb-4">
              <Card.Body className="text-center">
                <Card.Title>Total Users</Card.Title>
                <Card.Text className="display-4 text-primary">
                  {stats.totalUsers || 0}
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="mb-4">
              <Card.Body className="text-center">
                <Card.Title>Total Stores</Card.Title>
                <Card.Text className="display-4 text-success">
                  {stats.totalStores || 0}
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
          <Col md={4}>
            <Card className="mb-4">
              <Card.Body className="text-center">
                <Card.Title>Total Ratings</Card.Title>
                <Card.Text className="display-4 text-info">
                  {stats.totalRatings || 0}
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
        </>
      )}
    </Row>
  );

  return (
    <Container fluid>
      <Row>
        <Col md={12}>
          <h1 className="my-4">Admin Dashboard</h1>
          <div className="mb-3">
            <Button 
              variant={activeTab === 'dashboard' ? 'primary' : 'outline-primary'} 
              className="me-2"
              onClick={() => handleTabChange('dashboard')}
            >
              Dashboard
            </Button>
            <Button 
              variant={activeTab === 'users' ? 'primary' : 'outline-primary'} 
              className="me-2"
              onClick={() => handleTabChange('users')}
            >
              Manage Users
            </Button>
            <Button 
              variant={activeTab === 'stores' ? 'primary' : 'outline-primary'} 
              onClick={() => handleTabChange('stores')}
            >
              Manage Stores
            </Button>
          </div>

          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'stores' && <StoreManagement />}
        </Col>
      </Row>
    </Container>
  );
};

export default AdminDashboard;