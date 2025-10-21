import React from 'react';
import { motion } from 'framer-motion';
import { Star, MapPin, Briefcase, Calendar } from 'lucide-react';

const Interviewers = () => {
  const interviewers = [
    {
      id: 1,
      name: 'Sarah Johnson',
      title: 'Senior Software Engineer',
      company: 'Google',
      rating: 4.9,
      reviews: 127,
      location: 'San Francisco, CA',
      experience: '8 years',
      skills: ['JavaScript', 'React', 'Node.js', 'System Design'],
      price: 75,
      availability: 'Available this week'
    },
    {
      id: 2,
      name: 'Michael Chen',
      title: 'Product Manager',
      company: 'Microsoft',
      rating: 4.8,
      reviews: 89,
      location: 'Seattle, WA',
      experience: '6 years',
      skills: ['Product Strategy', 'Agile', 'User Research', 'Analytics'],
      price: 85,
      availability: 'Available next week'
    },
    {
      id: 3,
      name: 'Emily Rodriguez',
      title: 'Data Scientist',
      company: 'Amazon',
      rating: 4.9,
      reviews: 156,
      location: 'Austin, TX',
      experience: '7 years',
      skills: ['Python', 'Machine Learning', 'SQL', 'Statistics'],
      price: 70,
      availability: 'Available today'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold text-secondary-900 mb-4">
            Expert Interviewers
          </h1>
          <p className="text-xl text-secondary-600 max-w-3xl mx-auto">
            Connect with experienced professionals from top companies who can help you 
            practice and improve your interview skills.
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="card p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="label">Skills</label>
              <select className="input">
                <option>All Skills</option>
                <option>JavaScript</option>
                <option>Python</option>
                <option>System Design</option>
                <option>Product Management</option>
              </select>
            </div>
            <div>
              <label className="label">Experience Level</label>
              <select className="input">
                <option>All Levels</option>
                <option>Entry Level</option>
                <option>Mid Level</option>
                <option>Senior Level</option>
              </select>
            </div>
            <div>
              <label className="label">Price Range</label>
              <select className="input">
                <option>Any Price</option>
                <option>$0 - $50</option>
                <option>$50 - $100</option>
                <option>$100+</option>
              </select>
            </div>
            <div>
              <label className="label">Availability</label>
              <select className="input">
                <option>Any Time</option>
                <option>This Week</option>
                <option>Next Week</option>
                <option>This Month</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Interviewers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {interviewers.map((interviewer, index) => (
            <motion.div
              key={interviewer.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="card hover-lift p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <span className="text-lg font-semibold text-primary-600">
                      {interviewer.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-secondary-900">
                      {interviewer.name}
                    </h3>
                    <p className="text-sm text-secondary-600">
                      {interviewer.title} at {interviewer.company}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    <span className="font-semibold text-secondary-900">
                      {interviewer.rating}
                    </span>
                  </div>
                  <p className="text-xs text-secondary-500">
                    {interviewer.reviews} reviews
                  </p>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center text-sm text-secondary-600">
                  <MapPin className="w-4 h-4 mr-2" />
                  {interviewer.location}
                </div>
                <div className="flex items-center text-sm text-secondary-600">
                  <Briefcase className="w-4 h-4 mr-2" />
                  {interviewer.experience} experience
                </div>
                <div className="flex items-center text-sm text-secondary-600">
                  <Calendar className="w-4 h-4 mr-2" />
                  {interviewer.availability}
                </div>
              </div>

              <div className="mb-6">
                <h4 className="text-sm font-medium text-secondary-900 mb-2">
                  Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {interviewer.skills.map((skill, skillIndex) => (
                    <span
                      key={skillIndex}
                      className="badge badge-primary text-xs"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold text-secondary-900">
                    ${interviewer.price}
                  </span>
                  <span className="text-sm text-secondary-600">/hour</span>
                </div>
                <button className="btn btn-primary btn-sm">
                  Book Interview
                </button>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Load More */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-center mt-12"
        >
          <button className="btn btn-outline btn-lg">
            Load More Interviewers
          </button>
        </motion.div>
      </div>
    </div>
  );
};

export default Interviewers;



