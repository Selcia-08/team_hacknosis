import { useState } from 'react';
import { motion } from 'framer-motion';
import './PackageTable.css';

const PackageTable = ({ packages, isLoading, onDelete }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const itemsPerPage = 10;

  // Filter packages
  const filteredPackages = packages.filter(pkg => {
    const matchesSearch = 
      pkg.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pkg.pickupLocation.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pkg.dropLocation.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterStatus === 'all' || pkg.status === filterStatus;
    
    return matchesSearch && matchesFilter;
  });

  // Pagination
  const totalPages = Math.ceil(filteredPackages.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const displayedPackages = filteredPackages.slice(startIndex, startIndex + itemsPerPage);

  const handleDeleteClick = (packageId) => {
    if (window.confirm('Are you sure you want to delete this package?')) {
      onDelete(packageId);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const rowVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 }
  };

  return (
    <div className="package-table-container glass-heavy glow-border">
      {/* Table Controls */}
      <div className="table-controls">
        <div className="search-box">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search by ID, pickup, or drop location..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="search-input"
          />
        </div>

        <select 
          value={filterStatus} 
          onChange={(e) => {
            setFilterStatus(e.target.value);
            setCurrentPage(1);
          }}
          className="filter-select"
        >
          <option value="all">All Status</option>
          <option value="Pending">Pending</option>
          <option value="In Transit">In Transit</option>
          <option value="Delivered">Delivered</option>
          <option value="Delayed">Delayed</option>
        </select>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="table-loading">
          <div className="loading-spinner"></div>
          <p>Loading packages...</p>
        </div>
      ) : displayedPackages.length === 0 ? (
        <div className="table-empty">
          <p>No packages found</p>
        </div>
      ) : (
        <motion.div
          className="table-wrapper"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <table className="packages-table">
            <thead>
              <tr>
                <th>Package ID</th>
                <th>Delivery Date</th>
                <th>Pickup → Drop</th>
                <th>Qty</th>
                <th>Weight</th>
                <th>Route Difficulty</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {displayedPackages.map((pkg) => (
                <motion.tr key={pkg.id} variants={rowVariants}>
                  <td className="package-id-cell">
                    <span className="badge-primary">{pkg.id}</span>
                  </td>
                  <td>
                    {new Date(pkg.deliveryDate).toLocaleDateString()}
                  </td>
                  <td className="location-cell">
                    <div className="location-path">
                      <span className="location">{pkg.pickupLocation}</span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                      <span className="location">{pkg.dropLocation}</span>
                    </div>
                  </td>
                  <td className="text-center">{pkg.numberOfPackages}</td>
                  <td className="text-center">{pkg.totalWeight} kg</td>
                  <td>
                    <span className={`difficulty-badge difficulty-${pkg.routeDifficulty}`}>
                      {pkg.routeDifficulty}
                    </span>
                  </td>
                  <td>
                    <span className={`status-badge status-${pkg.status?.toLowerCase()}`}>
                      {pkg.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="action-btn edit-btn"
                        title="Edit package"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button 
                        className="action-btn delete-btn"
                        onClick={() => handleDeleteClick(pkg.id)}
                        title="Delete package"
                      >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}

      {/* Pagination */}
      {displayedPackages.length > 0 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            Previous
          </button>
          
          <div className="page-info">
            Page {currentPage} of {totalPages}
          </div>
          
          <button
            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default PackageTable;
