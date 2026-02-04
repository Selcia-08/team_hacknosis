import { useState } from 'react';
import { motion } from 'framer-motion';
import './PackageForm.css';

const PackageForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({
    id: `PKG-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
    pickupLocation: '',
    dropLocation: '',
    numberOfPackages: 1,
    totalWeight: '',
    packageType: 'standard',
    buildingType: 'house',
    floorNumber: 1,
    elevatorAvailable: 'yes',
    deliveryDate: '',
    deliveryTimeWindow: 'morning',
    routeDifficulty: 'easy'
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await onSubmit(formData);
      setShowSuccess(true);
      setFormData({
        id: `PKG-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        pickupLocation: '',
        dropLocation: '',
        numberOfPackages: 1,
        totalWeight: '',
        packageType: 'standard',
        buildingType: 'house',
        floorNumber: 1,
        elevatorAvailable: 'yes',
        deliveryDate: '',
        deliveryTimeWindow: 'morning',
        routeDifficulty: 'easy'
      });
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Form submission error:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="package-form glass-heavy glow-border"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {showSuccess && (
        <motion.div 
          className="success-message"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
        >
          ✓ Package added successfully!
        </motion.div>
      )}

      <div className="form-grid">
        {/* Package ID */}
        <motion.div className="form-group" variants={itemVariants}>
          <label className="form-label">Package ID</label>
          <input
            type="text"
            name="id"
            value={formData.id}
            disabled
            className="form-input disabled"
          />
        </motion.div>

        {/* Delivery Date */}
        <motion.div className="form-group" variants={itemVariants}>
          <label className="form-label">Delivery Date *</label>
          <input
            type="date"
            name="deliveryDate"
            value={formData.deliveryDate}
            onChange={handleChange}
            required
            className="form-input"
          />
        </motion.div>

        {/* Pickup Location */}
        <motion.div className="form-group" variants={itemVariants}>
          <label className="form-label">Pickup Location *</label>
          <input
            type="text"
            name="pickupLocation"
            placeholder="e.g., Warehouse A"
            value={formData.pickupLocation}
            onChange={handleChange}
            required
            className="form-input"
          />
        </motion.div>

        {/* Drop Location */}
        <motion.div className="form-group" variants={itemVariants}>
          <label className="form-label">Drop Location *</label>
          <input
            type="text"
            name="dropLocation"
            placeholder="e.g., 123 Main St"
            value={formData.dropLocation}
            onChange={handleChange}
            required
            className="form-input"
          />
        </motion.div>

        {/* Number of Packages */}
        <motion.div className="form-group" variants={itemVariants}>
          <label className="form-label">Number of Packages *</label>
          <input
            type="number"
            name="numberOfPackages"
            min="1"
            value={formData.numberOfPackages}
            onChange={handleChange}
            required
            className="form-input"
          />
        </motion.div>

        {/* Total Weight */}
        <motion.div className="form-group" variants={itemVariants}>
          <label className="form-label">Total Weight (kg) *</label>
          <input
            type="number"
            name="totalWeight"
            placeholder="e.g., 15.5"
            step="0.1"
            value={formData.totalWeight}
            onChange={handleChange}
            required
            className="form-input"
          />
        </motion.div>

        {/* Package Type */}
        <motion.div className="form-group" variants={itemVariants}>
          <label className="form-label">Package Type</label>
          <select
            name="packageType"
            value={formData.packageType}
            onChange={handleChange}
            className="form-input"
          >
            <option value="standard">Standard</option>
            <option value="fragile">Fragile</option>
            <option value="perishable">Perishable</option>
            <option value="hazardous">Hazardous</option>
          </select>
        </motion.div>

        {/* Building Type */}
        <motion.div className="form-group" variants={itemVariants}>
          <label className="form-label">Building Type</label>
          <select
            name="buildingType"
            value={formData.buildingType}
            onChange={handleChange}
            className="form-input"
          >
            <option value="house">House</option>
            <option value="apartment">Apartment</option>
            <option value="commercial">Commercial</option>
            <option value="warehouse">Warehouse</option>
          </select>
        </motion.div>

        {/* Floor Number (conditional) */}
        {formData.buildingType === 'apartment' && (
          <motion.div 
            className="form-group" 
            variants={itemVariants}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <label className="form-label">Floor Number</label>
            <input
              type="number"
              name="floorNumber"
              min="1"
              value={formData.floorNumber}
              onChange={handleChange}
              className="form-input"
            />
          </motion.div>
        )}

        {/* Elevator Available */}
        <motion.div className="form-group" variants={itemVariants}>
          <label className="form-label">Elevator Available</label>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                name="elevatorAvailable"
                value="yes"
                checked={formData.elevatorAvailable === 'yes'}
                onChange={handleChange}
              />
              <span>Yes</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="elevatorAvailable"
                value="no"
                checked={formData.elevatorAvailable === 'no'}
                onChange={handleChange}
              />
              <span>No</span>
            </label>
          </div>
        </motion.div>

        {/* Delivery Time Window */}
        <motion.div className="form-group" variants={itemVariants}>
          <label className="form-label">Delivery Time Window</label>
          <select
            name="deliveryTimeWindow"
            value={formData.deliveryTimeWindow}
            onChange={handleChange}
            className="form-input"
          >
            <option value="morning">Morning (8-12)</option>
            <option value="afternoon">Afternoon (12-17)</option>
            <option value="evening">Evening (17-21)</option>
            <option value="flexible">Flexible</option>
          </select>
        </motion.div>

        {/* Route Difficulty */}
        <motion.div className="form-group" variants={itemVariants}>
          <label className="form-label">Route Difficulty</label>
          <select
            name="routeDifficulty"
            value={formData.routeDifficulty}
            onChange={handleChange}
            className="form-input"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="very_hard">Very Hard</option>
          </select>
        </motion.div>
      </div>

      <motion.button
        type="submit"
        className="submit-button"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        disabled={isSubmitting}
        variants={itemVariants}
      >
        {isSubmitting ? 'Adding Package...' : 'Add Package'}
        <span className="button-glow"></span>
      </motion.button>
    </motion.form>
  );
};

export default PackageForm;
