import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Form, Button, Card, Alert, Container, Row, Col, ProgressBar } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import { registerUser } from '../../services/api';
import '../../styles/Register.css';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    address: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);

  const { login } = useAuth();
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};

    // Name validation - CHANGED FROM 5-40 TO 8-40 CHARACTERS
    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    } else if (formData.name.length < 20 || formData.name.length > 40) {
      newErrors.name = 'Name must be between 20 and 40 characters';
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8 || formData.password.length > 16) {
      newErrors.password = 'Password must be 8-16 characters long';
    } else if (!/(?=.*[A-Z])/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one uppercase letter';
    } else if (!/(?=.*[!@#$%^&*])/.test(formData.password)) {
      newErrors.password = 'Password must contain at least one special character';
    }

    // Confirm password validation
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Address validation
    if (formData.address && formData.address.length > 400) {
      newErrors.address = 'Address cannot exceed 400 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    
    // Length check
    if (password.length >= 8) strength += 25;
    if (password.length >= 12) strength += 25;
    
    // Complexity checks
    if (/(?=.*[A-Z])/.test(password)) strength += 25;
    if (/(?=.*[!@#$%^&*])/.test(password)) strength += 25;
    
    return strength;
  };

  const getPasswordStrengthColor = (strength) => {
    if (strength <= 25) return 'danger';
    if (strength <= 50) return 'warning';
    if (strength <= 75) return 'info';
    return 'success';
  };

  const getPasswordStrengthText = (strength) => {
    if (strength <= 25) return 'Very Weak';
    if (strength <= 50) return 'Weak';
    if (strength <= 75) return 'Good';
    return 'Strong';
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Calculate password strength
    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const userData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        address: formData.address.trim()
      };

      const response = await registerUser(userData);
      
      if (response.data) {
        // Automatically log the user in after successful registration
        await login(response.data.token, response.data.user);
        navigate('/dashboard');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setServerError(
        error.response?.data?.message || 
        error.message || 
        'Failed to create account. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <Row className="justify-content-center">
        <Col xs={12} md={8} lg={6}>
          <Card className="mt-5 shadow">
            <Card.Body className="p-4">
              <div className="text-center mb-4">
                <h2 className="fw-bold">Create Account</h2>
                <p className="text-muted">Join our community today</p>
              </div>

              {serverError && (
                <Alert variant="danger" className="mb-3">
                  {serverError}
                </Alert>
              )}

              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label className="d-block text-start w-100">Full Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    isInvalid={!!errors.name}
                    placeholder="Enter your full name (20-40 characters)" // UPDATED PLACEHOLDER
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {/* {errors.name} */}
                  </Form.Control.Feedback>
                  {/* <Form.Text className="text-muted d-block text-start w-100">
                    {formData.name.length}/40 characters
                  </Form.Text> */}
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="d-block text-start w-100">Email Address *</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    isInvalid={!!errors.email}
                    placeholder="Enter your email address"
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.email}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="d-block text-start w-100">Password *</Form.Label>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    isInvalid={!!errors.password}
                    placeholder="Create a strong password"
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.password}
                  </Form.Control.Feedback>
                  
                  {formData.password && (
                    <div className="mt-2">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <small className="text-start">Password Strength:</small>
                        <small className={`text-${getPasswordStrengthColor(passwordStrength)} fw-bold`}>
                          {getPasswordStrengthText(passwordStrength)}
                        </small>
                      </div>
                      <ProgressBar 
                        now={passwordStrength} 
                        variant={getPasswordStrengthColor(passwordStrength)}
                        className="mb-2"
                      />
                      <small className="text-muted text-start d-block">
                        8-16 characters with uppercase and special character
                      </small>
                    </div>
                  )}
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label className="d-block text-start w-100">Confirm Password *</Form.Label>
                  <Form.Control
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    isInvalid={!!errors.confirmPassword}
                    placeholder="Confirm your password"
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.confirmPassword}
                  </Form.Control.Feedback>
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label className="d-block text-start w-100">Address</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    isInvalid={!!errors.address}
                    placeholder="Enter your address (optional)"
                    disabled={loading}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.address}
                  </Form.Control.Feedback>
                  <Form.Text className="text-muted d-block text-start w-100">
                    {formData.address.length}/400 characters
                  </Form.Text>
                </Form.Group>

                <Button 
                  variant="primary" 
                  type="submit" 
                  className="w-100 py-2 fw-semibold"
                  disabled={loading}
                  size="lg"
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" />
                      Creating Account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </Button>
              </Form>

              <div className="text-center mt-4">
                <p className="mb-0">
                  Already have an account?{' '}
                  <Link 
                    to="/login" 
                    className="text-decoration-none fw-semibold"
                    style={{ pointerEvents: loading ? 'none' : 'auto' }}
                  >
                    Sign In
                  </Link>
                </p>
              </div>
            </Card.Body>
          </Card>

          {/* <div className="mt-3 p-3 bg-light rounded text-center">
            <h6 className="fw-bold mb-2">Account Types</h6>
            <p className="small text-muted mb-2 text-start">
              <strong>Normal Users:</strong> Register here to browse and rate stores
            </p>
            <p className="small text-muted mb-0 text-start">
              <strong>Store Owners & Administrators:</strong> Must be created by system administrator
            </p>
          </div> */}
        </Col>
      </Row>
    </Container>
  );
};

export default Register;