import React, { useState, useEffect } from 'react';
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
  Spinner,
  Dropdown
} from 'react-bootstrap';
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Filter,
  SortDown,
  ThreeDotsVertical,
  Pencil
} from 'react-bootstrap-icons';
import { getAllUsers, deleteUser, updateUser } from '../../services/api';
import AddUserModal from './AddUserModal';
import EditUserModal from './EditUserModal';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [filterRole, setFilterRole] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  // In your UserManagement.js, update the fetchUsers function:
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getAllUsers({
        search: searchTerm,
        role: filterRole !== 'all' ? filterRole : undefined,
        sortBy: 'name',
        sortOrder: 'ASC',
        limit: 100
      });

      console.log('Users response:', response.data);

      if (response.data && response.data.users) {
        setUsers(response.data.users);
      } else {
        setError('Invalid response format from server');
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      const errorMessage = err.response?.data?.message || 'Failed to load users. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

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

  const handleDeleteUser = async (userId) => {
    try {
      setActionLoading(true);
      await deleteUser(userId);
      setUsers(users.filter(user => user.id !== userId));
      setDeleteConfirm(null);
    } catch (err) {
      console.error('Error deleting user:', err);
      setError('Failed to delete user. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddUser = (newUser) => {
    setUsers(prev => [newUser, ...prev]);
    setShowAddModal(false);
  };

  const handleEditUser = (updatedUser) => {
    setUsers(prev => prev.map(user =>
      user.id === updatedUser.id ? updatedUser : user
    ));
    setShowEditModal(false);
    setSelectedUser(null);
  };

  const handleRoleChange = async (user, newRole) => {
    try {
      setActionLoading(true);
      const response = await updateUser(user.id, { role: newRole });
      setUsers(prev => prev.map(u =>
        u.id === user.id ? { ...u, role: newRole } : u
      ));
    } catch (err) {
      console.error('Error updating user role:', err);
      setError('Failed to update user role. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const sortedUsers = [...users].sort((a, b) => {
    let aValue = a[sortField];
    let bValue = b[sortField];

    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
    return 0;
  });

  const filteredUsers = sortedUsers.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.address && user.address.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesRole = filterRole === 'all' || user.role === filterRole;

    return matchesSearch && matchesRole;
  });

  const getSortIcon = (field) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? <SortDown /> : <SortDown />;
  };

  const getRoleBadgeVariant = (role) => {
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

  const getRoleDisplayName = (role) => {
    switch (role) {
      case 'admin':
        return 'Administrator';
      case 'store_owner':
        return 'Store Owner';
      case 'user':
        return 'User';
      default:
        return role;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <Container fluid>
        <Row className="justify-content-center mt-5">
          <Col md={6} className="text-center">
            <Spinner animation="border" variant="primary" />
            <p className="mt-3">Loading users...</p>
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
            <h4 className="mb-0 me-3" >User Management</h4>
            <div className="flex-shrink-0">
              <Button
                variant="primary"
                onClick={() => setShowAddModal(true)}
                size="md"
                className="d-inline-flex align-items-center"
                style={{
                  whiteSpace: 'nowrap',
                  width: 'auto'
                }}
              >
                <Plus size={14} className="me-1" />
                Add User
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
              placeholder="Search users by name, email, or address..."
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
              <option value="all">All Roles</option>
              <option value="admin">Administrators</option>
              <option value="store_owner">Store Owners</option>
              <option value="user">Users</option>
            </Form.Select>
          </InputGroup>
        </Col>
        <Col md={3}>
          <Button
            variant="outline-secondary"
            onClick={fetchUsers}
            className="w-100"
          >
            Refresh
          </Button>
        </Col>
      </Row>

      {/* Users Table */}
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
                          <span>Name</span>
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
                      <th className="py-3">Role</th>
                      <th
                        style={{ cursor: 'pointer' }}
                        onClick={() => handleSort('createdAt')}
                        className="py-3"
                      >
                        <div className="d-flex align-items-center">
                          <span>Joined</span>
                          {getSortIcon('createdAt')}
                        </div>
                      </th>
                      <th className="py-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="text-center py-4">
                          {searchTerm || filterRole !== 'all'
                            ? 'No users found matching your criteria.'
                            : 'No users available.'
                          }
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((user) => (
                        <tr key={user.id}>
                          <td className="py-3">
                            <div className="fw-semibold">{user.name}</div>
                          </td>
                          <td className="py-3">
                            <a href={`mailto:${user.email}`} className="text-decoration-none">
                              {user.email}
                            </a>
                          </td>
                          <td className="py-3">
                            <div className="text-muted small" style={{ maxWidth: '200px' }}>
                              {user.address || 'No address provided'}
                            </div>
                          </td>
                          <td className="py-3">
                            <Badge bg={getRoleBadgeVariant(user.role)} className="text-capitalize">
                              {getRoleDisplayName(user.role)}
                            </Badge>
                          </td>
                          <td className="py-3">
                            <div className="text-muted small">
                              {formatDate(user.createdAt)}
                            </div>
                          </td>
                          <td className="py-3 text-center">
                            <Dropdown>
                              <Dropdown.Toggle
                                variant="outline-secondary"
                                size="sm"
                                id={`dropdown-${user.id}`}
                                className="d-flex align-items-center"
                              >
                                <ThreeDotsVertical size={14} />
                              </Dropdown.Toggle>

                              <Dropdown.Menu>
                                <Dropdown.Item
                                  onClick={() => {
                                    setSelectedUser(user);
                                    setShowEditModal(true);
                                  }}
                                >
                                  <Pencil size={14} className="me-2" />
                                  Edit User
                                </Dropdown.Item>

                                <Dropdown.Divider />

                                <Dropdown.Header>Change Role</Dropdown.Header>
                                <Dropdown.Item
                                  onClick={() => handleRoleChange(user, 'admin')}
                                  disabled={user.role === 'admin' || actionLoading}
                                >
                                  Make Administrator
                                </Dropdown.Item>
                                <Dropdown.Item
                                  onClick={() => handleRoleChange(user, 'store_owner')}
                                  disabled={user.role === 'store_owner' || actionLoading}
                                >
                                  Make Store Owner
                                </Dropdown.Item>
                                <Dropdown.Item
                                  onClick={() => handleRoleChange(user, 'user')}
                                  disabled={user.role === 'user' || actionLoading}
                                >
                                  Make Regular User
                                </Dropdown.Item>

                                <Dropdown.Divider />

                                <Dropdown.Item
                                  className="text-danger"
                                  onClick={() => setDeleteConfirm(user)}
                                >
                                  <Trash2 size={14} className="me-2" />
                                  Delete User
                                </Dropdown.Item>
                              </Dropdown.Menu>
                            </Dropdown>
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
          {filteredUsers.length > 0 && (
            <div className="d-flex justify-content-between align-items-center mt-3">
              <div className="text-muted">
                Showing {filteredUsers.length} of {users.length} users
              </div>
            </div>
          )}
        </Col>
      </Row>

      {/* Add User Modal */}
      <AddUserModal
        show={showAddModal}
        onHide={() => setShowAddModal(false)}
        onUserAdded={handleAddUser}
      />

      {/* Edit User Modal */}
      {selectedUser && (
        <EditUserModal
          show={showEditModal}
          onHide={() => {
            setShowEditModal(false);
            setSelectedUser(null);
          }}
          onUserUpdated={handleEditUser}
          user={selectedUser}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal show={!!deleteConfirm} onHide={() => setDeleteConfirm(null)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete the user "{deleteConfirm?.name}"?
          This action cannot be undone and all data associated with this user will be permanently removed.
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
            onClick={() => handleDeleteUser(deleteConfirm.id)}
            disabled={actionLoading}
          >
            {actionLoading ? (
              <>
                <Spinner animation="border" size="sm" className="me-2" />
                Deleting...
              </>
            ) : (
              'Delete User'
            )}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  );
};

export default UserManagement;