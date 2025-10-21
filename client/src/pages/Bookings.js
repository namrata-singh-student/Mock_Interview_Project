import React from 'react';
import { motion } from 'framer-motion';
// import { Calendar, Clock, User, Video, MessageSquare } from 'lucide-react';

const Bookings = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          <h1 className="text-4xl font-bold text-secondary-900 mb-4">
            My Bookings
          </h1>
          <p className="text-xl text-secondary-600">
            Manage your interview bookings and schedule new ones.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Bookings;
