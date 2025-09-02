import React, { useState } from 'react';
import { Form, Button, Card, Alert, Container, Row, Col } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../../services/api';
import { login } from '../../services/auth';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setError('');
      setLoading(true);

      console.log('🔐 Login attempt:', { email });

      const response = await loginUser({
        email: email.toLowerCase().trim(),
        password
      });

      console.log('✅ Login response:', response.data);

      if (response.data.token && response.data.user) {
        // Call login function with token and user data
        login(response.data.token, response.data.user);

        // In Login.js, update the redirect logic:
        switch (response.data.user.role) {
          case 'admin':
            navigate('/admin');
            break;
          case 'store_owner':
            navigate('/store-owner');
            break;
          case 'user':
            navigate('/dashboard');
            break;
          default:
            navigate('/dashboard');
        }
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('❌ Login error:', error);
      const errorMessage = error.response?.data?.message ||
        error.message ||
        'Failed to log in. Please check your credentials and try again.';
      setError(errorMessage);
    }
    setLoading(false);
  };

  return (
    <Container>
      <Row className="justify-content-center">
        <Col xs={12} md={6} lg={4}>
          <Card className="mt-5 shadow-sm">
            <Card.Body className="p-4">
              <h2 className="text-center mb-4">Log In</h2>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form onSubmit={handleSubmit}>
                <Form.Group id="email" className="mb-3">
                  <Form.Label className="d-block text-start">Email</Form.Label>
                  <Form.Control
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="Enter your email"
                  />
                </Form.Group>
                <Form.Group id="password" className="mb-4"> {/* Increased margin-bottom */}
                  <Form.Label className="d-block text-start">Password</Form.Label>
                  <Form.Control
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Enter your password"
                  />
                </Form.Group>
                <Button 
                  disabled={loading} 
                  className="w-100" 
                  type="submit"
                  style={{ marginTop: '0.5rem' }} // Added space above button
                >
                  {loading ? 'Logging in...' : 'Log In'}
                </Button>
              </Form>
              {/* <div className="w-100 text-center mt-3">
                <Link to="/forgot-password">Forgot Password?</Link>
              </div> */}
            </Card.Body>
          </Card>
          <div className="w-100 text-center mt-3"> {/* Added more space here too */}
            Need an account? <Link to="/register">Sign Up</Link>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default Login;