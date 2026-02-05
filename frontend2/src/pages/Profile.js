import { motion } from 'framer-motion';
import './Profile.css';

const Profile = ({ user, onLogout, onBack }) => {
  return (
    <div className="profile-container">
      <motion.div
        className="profile-card glass-heavy glow-border"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="profile-header">
          <button className="back-button" onClick={onBack}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <h2 className="profile-title glow-text">Profile Settings</h2>
        </div>

        {/* Avatar Section */}
        <div className="profile-avatar-section">
          <div className="avatar-large">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h3 className="user-name-large">{user.name}</h3>
          <p className="user-role">Operations Administrator</p>
        </div>

        {/* Information Cards */}
        <div className="info-grid">
          <motion.div 
            className="info-card glass"
            whileHover={{ y: -5 }}
          >
            <div className="info-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="info-content">
              <p className="info-label">Email</p>
              <p className="info-value">{user.email}</p>
            </div>
          </motion.div>

          <motion.div 
            className="info-card glass"
            whileHover={{ y: -5 }}
          >
            <div className="info-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div className="info-content">
              <p className="info-label">Username</p>
              <p className="info-value">{user.username || user.name}</p>
            </div>
          </motion.div>

          <motion.div 
            className="info-card glass"
            whileHover={{ y: -5 }}
          >
            <div className="info-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="info-content">
              <p className="info-label">Role</p>
              <p className="info-value">Admin</p>
            </div>
          </motion.div>

          <motion.div 
            className="info-card glass"
            whileHover={{ y: -5 }}
          >
            <div className="info-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="info-content">
              <p className="info-label">Status</p>
              <p className="info-value status-active">
                <span className="status-dot"></span>
                Active
              </p>
            </div>
          </motion.div>
        </div>

        {/* Actions */}
        <div className="profile-actions">
          <motion.button
            className="action-button edit-profile-btn"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            Edit Profile
          </motion.button>

          <motion.button
            className="action-button change-password-btn"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
            Change Password
          </motion.button>

          <motion.button
            className="action-button logout-btn"
            onClick={onLogout}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
