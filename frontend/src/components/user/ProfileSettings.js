import React, { useState, useEffect } from 'react';
import { Container, Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { useAuth } from '../../contexts/AuthContext';
import { userService } from '../../services/userService';
import '../../styles/ProfileSettings.css';
// const { currentUser, updateUser } = useAuth();

const ProfileSettings = () => {
    const { currentUser, updateUser } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        address: ''
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [validationErrors, setValidationErrors] = useState({});

    useEffect(() => {
        if (currentUser) {
            setFormData({
                name: currentUser.name || '',
                address: currentUser.address || ''
            });
        }
    }, [currentUser]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear validation error when user types
        if (validationErrors[name]) {
            setValidationErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    const validateForm = () => {
        const errors = {};

        if (formData.name && (formData.name.length < 20 || formData.name.length > 60)) {
            errors.name = 'Name must be between 20 and 60 characters';
        }

        if (formData.address && formData.address.length > 400) {
            errors.address = 'Address cannot exceed 400 characters';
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
            const response = await userService.updateProfile(formData);
            updateUser(response.user); // Update user in auth context
            setMessage({ type: 'success', text: response.message });
        } catch (error) {
            console.error('Error updating profile:', error);
            setMessage({
                type: 'danger',
                text: error.response?.data?.message || 'Failed to update profile'
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="profile-settings">
            <Row className="justify-content-center">
                <Col md={8} lg={6}>
                    <Card className="shadow-sm">
                        <Card.Header className="bg-primary text-white">
                            <h3 className="mb-0">Profile Settings</h3>
                        </Card.Header>
                        <Card.Body>
                            {message.text && (
                                <Alert variant={message.type}>{message.text}</Alert>
                            )}

                            <Form onSubmit={handleSubmit}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Email Address</Form.Label>
                                    <Form.Control
                                        type="email"
                                        value={currentUser?.email || ''}
                                        disabled
                                        readOnly
                                    />
                                    <Form.Text className="text-muted">
                                        Email cannot be changed
                                    </Form.Text>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Full Name</Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        isInvalid={!!validationErrors.name}
                                        placeholder="Enter your full name (20-60 characters)"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {validationErrors.name}
                                    </Form.Control.Feedback>
                                    <Form.Text className="text-muted">
                                        {formData.name.length}/60 characters
                                    </Form.Text>
                                </Form.Group>

                                <Form.Group className="mb-4">
                                    <Form.Label>Address</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={3}
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        isInvalid={!!validationErrors.address}
                                        placeholder="Enter your address (max 400 characters)"
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {validationErrors.address}
                                    </Form.Control.Feedback>
                                    <Form.Text className="text-muted">
                                        {formData.address.length}/400 characters
                                    </Form.Text>
                                </Form.Group>

                                <div className="d-grid">
                                    <Button
                                        variant="primary"
                                        type="submit"
                                        disabled={loading}
                                        size="lg"
                                    >
                                        {loading ? 'Updating...' : 'Update Profile'}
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

export default ProfileSettings;