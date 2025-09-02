import React from 'react';
import { Container, Alert, Button } from 'react-bootstrap';
import { Link } from 'react-router-dom';

const Unauthorized = () => {
  return (
    <Container className="mt-5">
      <Alert variant="danger">
        <Alert.Heading>Access Denied</Alert.Heading>
        <p>You don't have permission to access this page.</p>
        <hr />
        <div className="d-flex justify-content-end">
          <Button as={Link} to="/" variant="outline-danger">
            Go Home
          </Button>
        </div>
      </Alert>
    </Container>
  );
};

export default Unauthorized;