import React, { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Button,
  Form,
  InputGroup,
  Badge,
  Alert,
  Modal,
  Spinner
} from 'react-bootstrap';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Star,
  Filter,
  SortAlphaDown,
  SortAlphaUp
} from 'react-bootstrap-icons';
import { getAllStores, deleteStore, createStore } from '../../services/api';
import AddStoreModal from './AddStoreModal';
import { getToken, isTokenValid, logout } from '../../services/auth'; // Import auth functions

const StoreManagement = () => {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [filterRole, setFilterRole] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchStores = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      // Check if token exists and is valid
      const token = getToken();
      console.log('🔐 Token:', token ? 'Exists' : 'Missing');

      if (!token) {
        setError('Please login to access store management');
        setTimeout(() => {
          window.location.href = '/login';
        }, 1500);
        return;
      }

      if (!isTokenValid()) {
        setError('Your session has expired. Please login again.');
        setTimeout(() => {
          logout();
        }, 1500);
        return;
      }

      const response = await getAllStores({
        search: searchTerm,
        sortBy: sortField,
        sortOrder: sortOrder.toUpperCase(), // Ensure uppercase for backend
        page: 1,
        limit: 100
      });

      console.log('✅ API Response:', response.data);

      // Handle different response structures
      if (response.data && Array.isArray(response.data.stores)) {
        setStores(response.data.stores);
      } else if (response.data && Array.isArray(response.data)) {
        setStores(response.data);
      } else {
        setError('Invalid response format from server');
        console.error('❌ Invalid response format:', response.data);
      }
    } catch (err) {
      console.error('❌ Error fetching stores:', err);

      if (err.response?.status === 401 || err.response?.status === 403) {
        setError('Session expired. Please login again.');
        setTimeout(() => {
          logout();
        }, 2000);
      } else {
        setError(err.response?.data?.message || 'Failed to load stores. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [searchTerm, sortField, sortOrder]);

  useEffect(() => {
    console.log('🏪 StoreManagement mounted');

    // Check authentication on component mount
    const token = getToken();
    if (!token) {
      setError('Please login to access store management');
      setTimeout(() => {
        window.location.href = '/login';
      }, 1500);
      return;
    }

    if (!isTokenValid()) {
      setError('Your session has expired. Please login again.');
      setTimeout(() => {
        logout();
      }, 1500);
      return;
    }

    fetchStores();
  }, [fetchStores]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleDeleteStore = async (storeId) => {
    try {
      setActionLoading(true);
      await deleteStore(storeId);
      setStores(stores.filter(store => store.id !== storeId));
      setDeleteConfirm(null);
    } catch (err) {
      console.error('Error deleting store:', err);
      if (err.response?.status === 401 || err.response?.status === 403) {
        setError('Session expired. Please login again.');
        setTimeout(() => {
          logout();
        }, 2000);
      } else {
        setError('Failed to delete store. Please try again.');
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddStore = (newStore) => {
    setStores(prev => [newStore, ...prev]);
    setShowAddModal(false);
  };

  // Filter stores based on rating filter
  const filteredStores = stores.filter(store => {
    const matchesSearch = store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.address.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesFilter = filterRole === 'all' ||
      (filterRole === 'rated' && store.averageRating !== 'No ratings') ||
      (filterRole === 'no-ratings' && store.averageRating === 'No ratings');

    return matchesSearch && matchesFilter;
  });

  // Sort filtered stores
  const sortedStores = [...filteredStores].sort((a, b) => {
    let aValue = a[sortField];
    let bValue = b[sortField];

    if (sortField === 'averageRating') {
      aValue = aValue === 'No ratings' ? 0 : parseFloat(aValue);
      bValue = bValue === 'No ratings' ? 0 : parseFloat(bValue);
    }

    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const getSortIcon = (field) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? <SortAlphaDown /> : <SortAlphaUp />;
  };

  const renderRating = (rating) => {
    if (rating === 'No ratings') {
      return <span className="text-muted">No ratings</span>;
    }

    const numericRating = parseFloat(rating);
    let variant = 'success';
    if (numericRating < 2.5) variant = 'danger';
    else if (numericRating < 3.5) variant = 'warning';
    else if (numericRating < 4.5) variant = 'info';

    return (
      <div className="d-flex align-items-center">
        <Badge bg={variant} className="me-2">
          {numericRating.toFixed(1)}
        </Badge>
        <Star size={14} className="text-warning" />
      </div>
    );
  };

  if (loading) {
    return (
      <Container fluid>
        <Row className="justify-content-center mt-5">
          <Col md={6} className="text-center">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3">Loading stores...</p>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container fluid>
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center mt-3">
            <h4 className="mb-0 me-3">Store Management</h4>
            <div className="flex-shrink-0">
              <Button
                variant="primary"
                onClick={() => {
                  if (!isTokenValid()) {
                    setError('Please login to add stores');
                    setTimeout(() => {
                      logout();
                    }, 1500);
                    return;
                  }
                  setShowAddModal(true);
                }}
                size="md"
                className="d-inline-flex align-items-center"
                style={{
                  whiteSpace: 'nowrap',
                  width: 'auto'
                }}
                disabled={!isTokenValid()}
              >
                <Plus size={14} className="me-1" />
                Add Store
              </Button>
            </div>
          </div>
        </Col>
      </Row>

      {error && (
        <Row className="mb-3">
          <Col>
            <Alert variant="danger" onClose={() => setError('')} dismissible>
              {error}
            </Alert>
          </Col>
        </Row>
      )}

      {/* Search and Filter Section */}
      <Row className="mb-4">
        <Col md={6}>
          <InputGroup>
            <InputGroup.Text>
              <Search />
            </InputGroup.Text>
            <Form.Control
              type="text"
              placeholder="Search stores by name, email, or address..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </InputGroup>
        </Col>
        <Col md={3}>
          <InputGroup>
            <InputGroup.Text>
              <Filter />
            </InputGroup.Text>
            <Form.Select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="all">All Stores</option>
              <option value="rated">With Ratings</option>
              <option value="no-ratings">No Ratings</option>
            </Form.Select>
          </InputGroup>
        </Col>
        <Col md={3}>
          <Button
            variant="outline-secondary"
            onClick={fetchStores}
            className="w-100"
          >
            Refresh
          </Button>
        </Col>
      </Row>

      {/* Stores Table */}
      <Row>
        <Col>
          <Card>
            <Card.Body className="p-0">
              <div className="table-responsive">
                <Table hover className="mb-0">
                  <thead className="bg-light">
                    <tr>
                      <th
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleSort('name')}
                        className="py-3"
                      >
                        <div className="d-flex align-items-center">
                          <span>Store Name</span>
                          {getSortIcon('name')}
                        </div>
                      </th>
                      <th
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleSort('email')}
                        className="py-3"
                      >
                        <div className="d-flex align-items-center">
                          <span>Email</span>
                          {getSortIcon('email')}
                        </div>
                      </th>
                      <th className="py-3">Address</th>
                      <th className="py-3">Owner</th>
                      <th
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleSort('averageRating')}
                        className="py-3 text-center"
                      >
                        <div className="d-flex align-items-center justify-content-center">
                          <span>Rating</span>
                          {getSortIcon('averageRating')}
                        </div>
                      </th>
                      <th className="py-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredStores.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-4">
                          {searchTerm ? 'No stores found matching your search.' : 'No stores available.'}
                        </td>
                      </tr>
                    ) : (
                      filteredStores.map((store) => (
                        <tr key={store.id}>
                          <td className="py-3">
                            <div className="fw-semibold">{store.name}</div>
                          </td>
                          <td className="py-3">
                            <a href={`mailto:${store.email}`} className="text-decoration-none">
                              {store.email}
                            </a>
                          </td>
                          <td className="py-3">
                            <div className="text-muted small" style={{ maxWidth: '200px' }}>
                              {store.address}
                            </div>
                          </td>
                          <td className="py-3">
                            {store.Owner ? (
                              <div>
                                <div className="fw-semibold">{store.Owner.name}</div>
                                <div className="small text-muted">{store.Owner.email}</div>
                              </div>
                            ) : (
                              <span className="text-muted">Unknown</span>
                            )}
                          </td>
                          <td className="py-3 text-center">
                            {renderRating(store.averageRating)}
                          </td>
                          <td className="py-3 text-center">
                            <div className="d-flex justify-content-center gap-2">
                              <Button
                                variant="outline-primary"
                                size="sm"
                                title="Pencil Store"
                                disabled
                              >
                                <Pencil size={14} />
                              </Button>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                title="Delete Store"
                                onClick={() => setDeleteConfirm(store)}
                              >
                                <Trash2 size={14} />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </Table>
              </div>
            </Card.Body>
          </Card>

          {/* Pagination would go here */}
          {filteredStores.length > 0 && (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <div className="text-muted">
                Showing {filteredStores.length} of {stores.length} stores
              </div>
            </div>
          )}
        </Col>
      </Row>

      {/* Add Store Modal */}
      <AddStoreModal
        show={showAddModal}
        onHide={() => setShowAddModal(false)}
        onStoreAdded={handleAddStore}
      />

      {/* Delete Confirmation Modal */}
      <Modal show={!!deleteConfirm} onHide={() => setDeleteConfirm(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete the store "{deleteConfirm?.name}"?
          This action cannot be undone and all ratings for this store will be lost.
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setDeleteConfirm(null)}
            disabled={actionLoading}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => handleDeleteStore(deleteConfirm.id)}
            disabled={actionLoading}
          >
            {actionLoading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Deleting...
              </>
            ) : (
              'Delete Store'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default StoreManagement;