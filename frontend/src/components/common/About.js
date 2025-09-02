import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
import { Link } from 'react-router-dom';
// import Header from '../common/Header';
import '../../styles/About.css';

const About = () => {
  return (
    <>
      
      <Container className="about-container py-5">
        <Row className="justify-content-center">
          <Col lg={10}>
            <div className="text-center mb-5">
              <h1 className="display-4 fw-bold text-primary mb-3">About StoreRatings</h1>
              <p className="lead text-muted">
                Your trusted platform for honest store reviews and ratings
              </p>
            </div>

            <Row className="mb-5">
              <Col md={6} className="mb-4">
                <Card className="h-100 shadow-sm border-0">
                  <Card.Body className="p-4">
                    <div className="text-center mb-4">
                      <span className="display-1">⭐</span>
                    </div>
                    <h3 className="card-title h4 mb-3">Our Mission</h3>
                    <p className="card-text">
                      StoreRatings was created to help consumers make informed decisions by providing
                      authentic reviews and ratings for stores. We believe in transparency and
                      honesty in the shopping experience.
                    </p>
                  </Card.Body>
                </Card>
              </Col>
              <Col md={6} className="mb-4">
                <Card className="h-100 shadow-sm border-0">
                  <Card.Body className="p-4">
                    <div className="text-center mb-4">
                      <span className="display-1">🔍</span>
                    </div>
                    <h3 className="card-title h4 mb-3">What We Do</h3>
                    <p className="card-text">
                      We provide a platform where users can share their shopping experiences, rate
                      stores based on various criteria, and help others discover the best places to
                      shop in their community.
                    </p>
                  </Card.Body>
                </Card>
              </Col>
            </Row>

            <div className="mb-5">
              <h2 className="text-center mb-4">How It Works</h2>
              <Row>
                <Col md={4} className="mb-4">
                  <div className="text-center">
                    <div className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                         style={{width: '80px', height: '80px'}}>
                      <span className="text-white fs-2">1</span>
                    </div>
                    <h4 className="h5">Sign Up</h4>
                    <p className="text-muted">
                      Create an account to start reviewing stores or manage your business ratings.
                    </p>
                  </div>
                </Col>
                <Col md={4} className="mb-4">
                  <div className="text-center">
                    <div className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                         style={{width: '80px', height: '80px'}}>
                      <span className="text-white fs-2">2</span>
                    </div>
                    <h4 className="h5">Rate Stores</h4>
                    <p className="text-muted">
                      Share your experiences by rating stores based on service, quality, and value.
                    </p>
                  </div>
                </Col>
                <Col md={4} className="mb-4">
                  <div className="text-center">
                    <div className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                         style={{width: '80px', height: '80px'}}>
                      <span className="text-white fs-2">3</span>
                    </div>
                    <h4 className="h5">Make Informed Choices</h4>
                    <p className="text-muted">
                      Use community ratings to find the best stores for your needs.
                    </p>
                  </div>
                </Col>
              </Row>
            </div>

            <div className="bg-light rounded-3 p-5 mb-5">
              <Row className="align-items-center">
                <Col md={8}>
                  <h2 className="mb-3">Join Our Community</h2>
                  <p className="mb-4">
                    Whether you're a shopper looking to share your experiences or a store owner
                    interested in managing your ratings, StoreRatings has something for you.
                  </p>
                  <Link to="/register" className="btn btn-primary btn-lg me-3">
                    Sign Up Now
                  </Link>
                  <Link to="/" className="btn btn-outline-primary btn-lg">
                    Learn More
                  </Link>
                </Col>
                <Col md={4} className="text-center">
                  <span className="display-1">👥</span>
                </Col>
              </Row>
            </div>

            <div className="mb-5">
              <h2 className="text-center mb-4">Frequently Asked Questions</h2>
              <Row>
                <Col md={6} className="mb-4">
                  <h4 className="h5">How do I create a review?</h4>
                  <p className="text-muted">
                    Simply sign up for an account, search for the store you want to review, and click
                    on the "Add Review" button. You can rate the store and share your experience.
                  </p>
                </Col>
                <Col md={6} className="mb-4">
                  <h4 className="h5">Can store owners respond to reviews?</h4>
                  <p className="text-muted">
                    Yes, store owners can create an account and claim their store to respond to
                    customer reviews and manage their store profile.
                  </p>
                </Col>
                <Col md={6} className="mb-4">
                  <h4 className="h5">Is StoreRatings free to use?</h4>
                  <p className="text-muted">
                    Yes, StoreRatings is completely free for users to browse and submit reviews.
                    Store owners can claim their store and access basic features for free.
                  </p>
                </Col>
                <Col md={6} className="mb-4">
                  <h4 className="h5">How are reviews moderated?</h4>
                  <p className="text-muted">
                    Our team uses both automated systems and manual review to ensure all content
                    meets our community guidelines and maintains a high standard of quality.
                  </p>
                </Col>
              </Row>
            </div>
          </Col>
        </Row>
      </Container>
    </>
  );
};

export default About;