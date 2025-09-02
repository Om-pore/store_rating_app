// components/admin/AdminChangePassword.js
import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Alert, Row, Col, Spinner } from 'react-bootstrap';
import { adminService } from '../../services/adminService';
import '../../styles/ChangePassword.css';

const AdminChangePassword = () => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [validationErrors, setValidationErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  useEffect(() => {
    if (formData.newPassword) {
      calculatePasswordStrength(formData.newPassword);
    } else {
      setPasswordStrength(0);
    }
  }, [formData.newPassword]);

  const calculatePasswordStrength = (password) => {
    let strength = 0;
    
    if (password.length >= 8) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[!@#$%^&*]/.test(password)) strength += 1;
    if (password.length >= 12) strength += 1;
    
    setPasswordStrength(strength);
  };

  const getPasswordStrengthClass = () => {
    if (passwordStrength === 0) return '';
    if (passwordStrength <= 2) return 'password-strength-weak';
    if (passwordStrength === 3) return 'password-strength-medium';
    return 'password-strength-strong';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.currentPassword) {
      errors.currentPassword = 'Current password is required';
    }
    
    if (!formData.newPassword) {
      errors.newPassword = 'New password is required';
    } else if (formData.newPassword.length < 8 || formData.newPassword.length > 16) {
      errors.newPassword = 'Password must be 8-16 characters long';
    } else if (!/(?=.*[A-Z])(?=.*[!@#$%^&*])/.test(formData.newPassword)) {
      errors.newPassword = 'Password must contain at least one uppercase letter and one special character';
    }
    
    if (formData.newPassword !== formData.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setMessage({ type: '', text: '' });
    
    try {
      const response = await adminService.updatePassword({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      });
      
      setMessage({ type: 'success', text: response.message });
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setPasswordStrength(0);
    } catch (error) {
      console.error('Error changing password:', error);
      setMessage({ 
        type: 'danger', 
        text: error.response?.data?.message || 'Failed to change password' 
      });
    } finally {
      setLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  return (
    <Container className="change-password">
      <Row className="justify-content-center">
        <Col md={8} lg={6}>
          <Card className="shadow-sm">
            <Card.Header className="bg-danger text-white">
              <h3 className="mb-0">Admin Change Password</h3>
            </Card.Header>
            <Card.Body>
              {message.text && (
                <Alert variant={message.type}>{message.text}</Alert>
              )}
              
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Current Password</Form.Label>
                  <div className="password-input-group">
                    <Form.Control
                      type={showPassword ? "text" : "password"}
                      name="currentPassword"
                      value={formData.currentPassword}
                      onChange={handleChange}
                      isInvalid={!!validationErrors.currentPassword}
                      placeholder="Enter your current password"
                    />
                    <Button
                      variant="outline-secondary"
                      className="password-toggle"
                      onClick={togglePasswordVisibility}
                      type="button"
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </Button>
                    <Form.Control.Feedback type="invalid">
                      {validationErrors.currentPassword}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>
                
                <Form.Group className="mb-3">
                  <Form.Label>New Password</Form.Label>
                  <Form.Control
                    type={showPassword ? "text" : "password"}
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    isInvalid={!!validationErrors.newPassword}
                    placeholder="Enter new password (8-16 characters)"
                  />
                  {formData.newPassword && (
                    <>
                      <div className="password-strength-meter">
                        <div className={`password-strength-fill ${getPasswordStrengthClass()}`}></div>
                      </div>
                      <div className="password-requirements">
                        <div className="password-requirement">
                          <span className="icon">
                            {formData.newPassword.length >= 8 ? '✓' : '•'}
                          </span>
                          <span className={formData.newPassword.length >= 8 ? 'requirement-met' : 'requirement-not-met'}>
                            At least 8 characters
                          </span>
                        </div>
                        <div className="password-requirement">
                          <span className="icon">
                            {/(?=.*[A-Z])/.test(formData.newPassword) ? '✓' : '•'}
                          </span>
                          <span className={/(?=.*[A-Z])/.test(formData.newPassword) ? 'requirement-met' : 'requirement-not-met'}>
                            One uppercase letter
                          </span>
                        </div>
                        <div className="password-requirement">
                          <span className="icon">
                            {/(?=.*[!@#$%^&*])/.test(formData.newPassword) ? '✓' : '•'}
                          </span>
                          <span className={/(?=.*[!@#$%^&*])/.test(formData.newPassword) ? 'requirement-met' : 'requirement-not-met'}>
                            One special character
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                  <Form.Control.Feedback type="invalid">
                    {validationErrors.newPassword}
                  </Form.Control.Feedback>
                </Form.Group>
                
                <Form.Group className="mb-4">
                  <Form.Label>Confirm New Password</Form.Label>
                  <Form.Control
                    type={showPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    isInvalid={!!validationErrors.confirmPassword}
                    placeholder="Confirm your new password"
                  />
                  <Form.Control.Feedback type="invalid">
                    {validationErrors.confirmPassword}
                  </Form.Control.Feedback>
                </Form.Group>
                
                <div className="d-grid">
                  <Button 
                    variant="danger" 
                    type="submit" 
                    disabled={loading}
                    size="lg"
                  >
                    {loading ? (
                      <>
                        <Spinner
                          as="span"
                          animation="border"
                          size="sm"
                          role="status"
                          aria-hidden="true"
                          className="me-2"
                        />
                        Changing Password...
                      </>
                    ) : (
                      'Change Password'
                    )}
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminChangePassword;