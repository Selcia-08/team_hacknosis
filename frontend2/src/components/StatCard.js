import { motion } from 'framer-motion';
import './StatCard.css';

const StatCard = ({ title, value, icon }) => {
  return (
    <motion.div
      className="stat-card glass glow-border"
      whileHover={{ y: -5, scale: 1.02 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="stat-header">
        <span className="stat-icon">{icon}</span>
      </div>
      <div className="stat-content">
        <p className="stat-title">{title}</p>
        <motion.h3 
          className="stat-value"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {value}
        </motion.h3>
      </div>
      <div className="stat-bar"></div>
    </motion.div>
  );
};

export default StatCard;
