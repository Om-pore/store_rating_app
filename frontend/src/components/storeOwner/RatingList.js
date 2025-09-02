import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TablePagination,
    TableSortLabel,
    TextField,
    Chip,
    IconButton,
    Tooltip,
    CircularProgress,
    Alert,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem
} from '@mui/material';
import {
    Search,
    FilterList,
    Star,
    Edit,
    Visibility
} from '@mui/icons-material';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const RatingList = ({ isStoreOwnerView = false }) => {
    const [ratings, setRatings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [filterField, setFilterField] = useState('all');
    const [orderBy, setOrderBy] = useState('createdAt');
    const [order, setOrder] = useState('desc');
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalCount, setTotalCount] = useState(0); // Add totalCount state
    const { user } = useAuth();

    useEffect(() => {
        fetchRatings();
    }, [page, rowsPerPage, orderBy, order]); // Add dependencies for pagination and sorting

    const fetchRatings = async () => {
        try {
            setLoading(true);
            setError('');

            const endpoint = isStoreOwnerView
                ? '/store-owner/ratings'
                : '/admin/ratings';

            const response = await api.get(endpoint, {
                params: {
                    page: page + 1, // Material-UI uses 0-based indexing, API uses 1-based
                    limit: rowsPerPage,
                    sortBy: orderBy === 'date' ? 'created_at' : orderBy, // Map frontend field names to backend
                    sortOrder: order.toLowerCase()
                }
            });

            if (response.data) {
                // Handle both response formats
                if (Array.isArray(response.data.ratings)) {
                    setRatings(response.data.ratings);
                    setTotalCount(response.data.totalRatings || response.data.ratings.length);
                } else if (Array.isArray(response.data)) {
                    setRatings(response.data);
                    setTotalCount(response.data.length);
                } else {
                    setRatings(response.data.ratings || []);
                    setTotalCount(response.data.totalRatings || 0);
                }
            }
        } catch (err) {
            setError('Failed to fetch ratings data');
            console.error('Error fetching ratings:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSort = (property) => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };

    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    const handleSearchChange = (event) => {
        setSearchTerm(event.target.value);
        setPage(0);
    };

    const handleFilterChange = (event) => {
        setFilterField(event.target.value);
        setPage(0);
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const renderRatingStars = (rating) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <Star
                    key={i}
                    sx={{
                        color: i <= rating ? '#ffc107' : '#e0e0e0',
                        fontSize: '18px'
                    }}
                />
            );
        }
        return <Box display="flex">{stars}</Box>;
    };

    const getFilteredRatings = () => {
        if (!searchTerm) return ratings;
        
        return ratings.filter(rating => {
            // Handle different data structures from backend
            const userName = rating.user?.name || rating.User?.name || 'Unknown User';
            const userEmail = rating.user?.email || rating.User?.email || 'N/A';
            const storeName = rating.store?.name || rating.Store?.name || 'Unknown Store';
            const comment = rating.comment || '';

            // Apply search term filter
            const matchesSearch =
                userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                userEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
                storeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                comment.toLowerCase().includes(searchTerm.toLowerCase());

            // Apply field-specific filter if selected
            let matchesFieldFilter = true;
            if (filterField !== 'all' && searchTerm) {
                switch (filterField) {
                    case 'user':
                        matchesFieldFilter = userName.toLowerCase().includes(searchTerm.toLowerCase());
                        break;
                    case 'email':
                        matchesFieldFilter = userEmail.toLowerCase().includes(searchTerm.toLowerCase());
                        break;
                    case 'store':
                        matchesFieldFilter = storeName.toLowerCase().includes(searchTerm.toLowerCase());
                        break;
                    case 'comment':
                        matchesFieldFilter = comment.toLowerCase().includes(searchTerm.toLowerCase());
                        break;
                    default:
                        break;
                }
            }

            return matchesSearch && matchesFieldFilter;
        });
    };

    const getSortedRatings = () => {
        const filteredRatings = getFilteredRatings();
        
        return [...filteredRatings].sort((a, b) => {
            let aValue, bValue;

            switch (orderBy) {
                case 'user':
                    aValue = a.user?.name || a.User?.name || '';
                    bValue = b.user?.name || b.User?.name || '';
                    break;
                case 'store':
                    aValue = a.store?.name || a.Store?.name || '';
                    bValue = b.store?.name || b.Store?.name || '';
                    break;
                case 'rating':
                    aValue = a.rating;
                    bValue = b.rating;
                    break;
                case 'date':
                    aValue = new Date(a.createdAt || a.created_at);
                    bValue = new Date(b.createdAt || b.created_at);
                    break;
                default:
                    aValue = a[orderBy];
                    bValue = b[orderBy];
            }

            if (typeof aValue === 'string' && typeof bValue === 'string') {
                return order === 'desc' 
                    ? bValue.localeCompare(aValue)
                    : aValue.localeCompare(bValue);
            }

            if (aValue instanceof Date && bValue instanceof Date) {
                return order === 'desc' 
                    ? bValue - aValue
                    : aValue - bValue;
            }

            return order === 'desc' 
                ? (aValue < bValue ? 1 : -1)
                : (aValue > bValue ? 1 : -1);
        });
    };

    const sortedRatings = getSortedRatings();
    const paginatedRatings = sortedRatings.slice(
        page * rowsPerPage,
        page * rowsPerPage + rowsPerPage
    );

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box sx={{ p: 3 }}>
            <Typography variant="h4" gutterBottom sx={{ mb: 3 }}>
                {isStoreOwnerView ? 'Store Ratings' : 'Ratings Management'}
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {/* Search and Filter Controls */}
            <Paper sx={{ p: 2, mb: 3 }}>
                <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={6}>
                        <TextField
                            fullWidth
                            variant="outlined"
                            placeholder="Search ratings..."
                            value={searchTerm}
                            onChange={handleSearchChange}
                            InputProps={{
                                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />
                            }}
                        />
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <FormControl fullWidth>
                            <InputLabel>Filter By</InputLabel>
                            <Select
                                value={filterField}
                                label="Filter By"
                                onChange={handleFilterChange}
                            >
                                <MenuItem value="all">All Fields</MenuItem>
                                <MenuItem value="user">User Name</MenuItem>
                                <MenuItem value="email">User Email</MenuItem>
                                <MenuItem value="store">Store Name</MenuItem>
                                <MenuItem value="comment">Comment</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} md={3}>
                        <Typography variant="body2" color="text.secondary">
                            {sortedRatings.length} rating{sortedRatings.length !== 1 ? 's' : ''} found
                        </Typography>
                    </Grid>
                </Grid>
            </Paper>

            {/* Ratings Table */}
            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                <TableContainer sx={{ maxHeight: 600 }}>
                    <Table stickyHeader aria-label="ratings table">
                        <TableHead>
                            <TableRow>
                                <TableCell>
                                    <TableSortLabel
                                        active={orderBy === 'user'}
                                        direction={orderBy === 'user' ? order : 'asc'}
                                        onClick={() => handleSort('user')}
                                    >
                                        User
                                    </TableSortLabel>
                                </TableCell>
                                {!isStoreOwnerView && (
                                    <TableCell>
                                        <TableSortLabel
                                            active={orderBy === 'store'}
                                            direction={orderBy === 'store' ? order : 'asc'}
                                            onClick={() => handleSort('store')}
                                        >
                                            Store
                                        </TableSortLabel>
                                    </TableCell>
                                )}
                                <TableCell align="center">
                                    <TableSortLabel
                                        active={orderBy === 'rating'}
                                        direction={orderBy === 'rating' ? order : 'asc'}
                                        onClick={() => handleSort('rating')}
                                    >
                                        Rating
                                    </TableSortLabel>
                                </TableCell>
                                <TableCell>Comment</TableCell>
                                <TableCell>
                                    <TableSortLabel
                                        active={orderBy === 'date'}
                                        direction={orderBy === 'date' ? order : 'asc'}
                                        onClick={() => handleSort('date')}
                                    >
                                        Date
                                    </TableSortLabel>
                                </TableCell>
                                <TableCell align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {paginatedRatings.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={isStoreOwnerView ? 5 : 6} align="center">
                                        <Typography variant="body1" color="text.secondary" sx={{ py: 3 }}>
                                            {searchTerm ? 'No matching ratings found' : 'No ratings available'}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                paginatedRatings.map((rating) => {
                                    const userName = rating.user?.name || rating.User?.name || 'Unknown User';
                                    const userEmail = rating.user?.email || rating.User?.email || 'N/A';
                                    const storeName = rating.store?.name || rating.Store?.name || 'Unknown Store';
                                    const storeAddress = rating.store?.address || rating.Store?.address || 'N/A';
                                    const comment = rating.comment || 'No comment provided';
                                    const date = rating.createdAt || rating.created_at;

                                    return (
                                        <TableRow key={rating.id || rating.rating_id} hover>
                                            <TableCell>
                                                <Box>
                                                    <Typography variant="body1">{userName}</Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {userEmail}
                                                    </Typography>
                                                </Box>
                                            </TableCell>
                                            {!isStoreOwnerView && (
                                                <TableCell>
                                                    <Typography variant="body1">{storeName}</Typography>
                                                    <Typography variant="body2" color="text.secondary">
                                                        {storeAddress}
                                                    </Typography>
                                                </TableCell>
                                            )}
                                            <TableCell align="center">
                                                <Box display="flex" flexDirection="column" alignItems="center">
                                                    <Chip
                                                        label={rating.rating}
                                                        color={
                                                            rating.rating >= 4 ? 'success' :
                                                                rating.rating >= 3 ? 'primary' :
                                                                    'error'
                                                        }
                                                        sx={{ mb: 1 }}
                                                    />
                                                    {renderRatingStars(rating.rating)}
                                                </Box>
                                            </TableCell>
                                            <TableCell>
                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        maxWidth: 200,
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        whiteSpace: 'nowrap'
                                                    }}
                                                >
                                                    {comment}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>
                                                {formatDate(date)}
                                            </TableCell>
                                            <TableCell align="center">
                                                <Tooltip title="View Details">
                                                    <IconButton size="small">
                                                        <Visibility />
                                                    </IconButton>
                                                </Tooltip>
                                                {!isStoreOwnerView && (
                                                    <Tooltip title="Edit Rating">
                                                        <IconButton size="small">
                                                            <Edit />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    );
                                })
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
                <TablePagination
                    rowsPerPageOptions={[5, 10, 25]}
                    component="div"
                    count={sortedRatings.length}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </Paper>
        </Box>
    );
};

export default RatingList;