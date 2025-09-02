import React, { useState } from 'react';
import { Navbar, Nav, Container, Button, Dropdown, Badge } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useAuth } from '../../contexts/AuthContext.js';
import { useNavigate } from 'react-router-dom';
import '../../styles/Header.css';

const Header = () => {
  const { currentUser, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to log out:', error);
    }
    setExpanded(false);
  };

  const handleNavClick = () => {
    setExpanded(false);
  };

  const getDashboardLink = () => {
    if (!currentUser) return '/login';

    switch (currentUser.role) {
      case 'admin':
        return '/admin';
      case 'store_owner':
        return '/store-owner';
      case 'user':
        return '/dashboard';
      default:
        return '/login';
    }
  };

  const getDashboardText = () => {
    if (!currentUser) return 'Dashboard';

    switch (currentUser.role) {
      case 'admin':
        return 'Admin Dashboard';
      case 'store_owner':
        return 'Store Owner Dashboard';
      case 'user':
        return 'User Dashboard';
      default:
        return 'Dashboard';
    }
  };

  const getUserBadgeVariant = (role) => {
    switch (role) {
      case 'admin':
        return 'danger';
      case 'store_owner':
        return 'warning';
      case 'user':
        return 'info';
      default:
        return 'secondary';
    }
  };

  const getUserBadgeText = (role) => {
    switch (role) {
      case 'admin':
        return 'Administrator';
      case 'store_owner':
        return 'Store Owner';
      case 'user':
        return 'User';
      default:
        return 'Unknown';
    }
  };

  return (
    <Navbar
      bg="dark"
      variant="dark"
      expand="lg"
      className="shadow-sm"
      expanded={expanded}
      onToggle={setExpanded}
    >
      <Container>
        <Navbar.Brand
          as={LinkContainer}
          to={isAuthenticated ? getDashboardLink() : '/'}
          style={{ cursor: 'pointer' }}
        >
          <div className="d-flex align-items-center">
            <span className="fw-bold fs-3">⭐</span>
            <span className="ms-2 fw-bold">StoreRatings</span>
          </div>
        </Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            {isAuthenticated ? (
              <>
                <LinkContainer to={getDashboardLink()} onClick={handleNavClick}>
                  <Nav.Link className="fw-semibold">
                    {getDashboardText()}
                  </Nav.Link>
                </LinkContainer>

                {currentUser?.role === 'admin' && (
                  <>
                    <LinkContainer to="/admin/users" onClick={handleNavClick}>
                      <Nav.Link>Manage Users</Nav.Link>
                    </LinkContainer>
                    <LinkContainer to="/admin/stores" onClick={handleNavClick}>
                      <Nav.Link>Manage Stores</Nav.Link>
                    </LinkContainer>
                  </>
                )}

                {currentUser?.role === 'user' && (
                  <LinkContainer to="/stores" onClick={handleNavClick}>
                    <Nav.Link>Browse Stores</Nav.Link>
                  </LinkContainer>
                )}

                {currentUser?.role === 'store_owner' && (
                  <LinkContainer to="/store-owner/ratings" onClick={handleNavClick}>
                    <Nav.Link>View Ratings</Nav.Link>
                  </LinkContainer>
                )}
              </>
            ) : (
              <>
                <LinkContainer to="/" onClick={handleNavClick}>
                  <Nav.Link>Home</Nav.Link>
                </LinkContainer>
                <LinkContainer to="/about" onClick={handleNavClick}>
                  <Nav.Link>About</Nav.Link>
                </LinkContainer>
              </>
            )}
          </Nav>

          <Nav className="align-items-center">
            {isAuthenticated ? (
              <Dropdown align="end">
                <Dropdown.Toggle
                  variant="outline-light"
                  id="dropdown-user"
                  className="d-flex align-items-center"
                >
                  <div className="d-flex align-items-center">
                    <div
                      className="bg-primary rounded-circle d-flex align-items-center justify-content-center me-2"
                      style={{ width: '32px', height: '32px', fontSize: '14px' }}
                    >
                      {currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <div className="d-none d-md-block">
                      <div className="small fw-semibold">{currentUser?.name}</div>
                      <Badge
                        bg={getUserBadgeVariant(currentUser?.role)}
                        className="text-capitalize"
                        style={{ fontSize: '0.65rem' }}
                      >
                        {getUserBadgeText(currentUser?.role)}
                      </Badge>
                    </div>
                  </div>
                </Dropdown.Toggle>

                <Dropdown.Menu className="shadow">
                  <Dropdown.Header>
                    <div className="fw-bold">{currentUser?.name}</div>
                    <small className="text-muted">{currentUser?.email}</small>
                  </Dropdown.Header>

                  <Dropdown.Divider />

                  {/* In Header.js - update the dropdown section */}
                  {currentUser?.role === 'store_owner' ? (
                    <>
                      <LinkContainer to="/store-owner/profile-settings" onClick={handleNavClick}>
                        <Dropdown.Item>
                          <i className="bi bi-person me-2"></i>
                          Store Owner Profile Settings
                        </Dropdown.Item>
                      </LinkContainer>
                      <LinkContainer to="/store-owner/change-password" onClick={handleNavClick}>
                        <Dropdown.Item>
                          <i className="bi bi-shield-lock me-2"></i>
                          Store Owner Change Password
                        </Dropdown.Item>
                      </LinkContainer>
                    </>
                  ) : currentUser?.role === 'admin' ? (
                    <>
                      <LinkContainer to="/admin/profile-settings" onClick={handleNavClick}>
                        <Dropdown.Item>
                          <i className="bi bi-person me-2"></i>
                          Admin Profile Settings
                        </Dropdown.Item>
                      </LinkContainer>
                      <LinkContainer to="/admin/change-password" onClick={handleNavClick}>
                        <Dropdown.Item>
                          <i className="bi bi-shield-lock me-2"></i>
                          Admin Change Password
                        </Dropdown.Item>
                      </LinkContainer>
                    </>
                  ) : (
                    <>
                      <LinkContainer to="/profile" onClick={handleNavClick}>
                        <Dropdown.Item>
                          <i className="bi bi-person me-2"></i>
                          Profile Settings
                        </Dropdown.Item>
                      </LinkContainer>
                      <LinkContainer to="/change-password" onClick={handleNavClick}>
                        <Dropdown.Item>
                          <i className="bi bi-shield-lock me-2"></i>
                          Change Password
                        </Dropdown.Item>
                      </LinkContainer>
                    </>
                  )}

                  <Dropdown.Divider />

                  <Dropdown.Item onClick={handleLogout} className="text-danger">
                    <i className="bi bi-box-arrow-right me-2"></i>
                    Logout
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            ) : (
              <div className="d-flex gap-2">
                <LinkContainer to="/login" onClick={handleNavClick}>
                  <Button variant="outline-light" size="sm">
                    Login
                  </Button>
                </LinkContainer>
                <LinkContainer to="/register" onClick={handleNavClick}>
                  <Button variant="primary" size="sm">
                    Sign Up
                  </Button>
                </LinkContainer>
              </div>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
};

export default Header;