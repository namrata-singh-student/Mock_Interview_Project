import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  MessageSquare, 
  BarChart3, 
  Clock,
  TrendingUp,
  Users,
  Award,
  ArrowRight,
  Plus
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import LoadingSpinner from '../components/common/LoadingSpinner';

const Dashboard = () => {
  const { user } = useAuth();
  const { isConnected } = useSocket();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate loading stats
    const timer = setTimeout(() => {
      setStats({
        totalInterviews: user?.role === 'student' ? 12 : 45,
        completedInterviews: user?.role === 'student' ? 8 : 38,
        upcomingInterviews: user?.role === 'student' ? 2 : 3,
        averageRating: user?.role === 'student' ? 4.2 : 4.7
      });
      setLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, [user]);

  if (loading) {
    return <LoadingSpinner size="xl" className="min-h-screen" />;
  }

  const quickActions = user?.role === 'student' ? [
    {
      title: 'Book Interview',
      description: 'Schedule a mock interview with an expert',
      icon: Calendar,
      link: '/bookings',
      color: 'bg-primary-500'
    },
    {
      title: 'View Feedback',
      description: 'Check your latest interview feedback',
      icon: MessageSquare,
      link: '/feedback',
      color: 'bg-success-500'
    },
    {
      title: 'Browse Interviewers',
      description: 'Find experienced interviewers',
      icon: Users,
      link: '/interviewers',
      color: 'bg-warning-500'
    }
  ] : [
    {
      title: 'Create Slot',
      description: 'Add new interview availability',
      icon: Plus,
      link: '/interviewer/slots/create',
      color: 'bg-primary-500'
    },
    {
      title: 'My Slots',
      description: 'Manage your interview slots',
      icon: Clock,
      link: '/interviewer/slots',
      color: 'bg-success-500'
    },
    {
      title: 'My Bookings',
      description: 'View scheduled interviews',
      icon: Calendar,
      link: '/interviewer/bookings',
      color: 'bg-warning-500'
    }
  ];

  const recentActivity = user?.role === 'student' ? [
    {
      type: 'interview',
      title: 'Technical Interview with John Smith',
      time: '2 hours ago',
      status: 'completed'
    },
    {
      type: 'feedback',
      title: 'Feedback received for System Design interview',
      time: '1 day ago',
      status: 'new'
    },
    {
      type: 'booking',
      title: 'Interview scheduled with Sarah Johnson',
      time: '2 days ago',
      status: 'upcoming'
    }
  ] : [
    {
      type: 'interview',
      title: 'Conducted interview with Alex Chen',
      time: '1 hour ago',
      status: 'completed'
    },
    {
      type: 'slot',
      title: 'New slot created for tomorrow',
      time: '3 hours ago',
      status: 'created'
    },
    {
      type: 'booking',
      title: 'Interview booked by Maria Garcia',
      time: '1 day ago',
      status: 'booked'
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
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-secondary-900">
                Welcome back, {user?.name}!
              </h1>
              <p className="text-secondary-600 mt-1">
                {user?.role === 'student' 
                  ? 'Ready to practice your interview skills?' 
                  : 'Ready to help students improve their interview skills?'
                }
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-success-500' : 'bg-error-500'}`} />
              <span className="text-sm text-secondary-600">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary-600">Total Interviews</p>
                <p className="text-2xl font-bold text-secondary-900">{stats?.totalInterviews}</p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-primary-600" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary-600">Completed</p>
                <p className="text-2xl font-bold text-secondary-900">{stats?.completedInterviews}</p>
              </div>
              <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center">
                <Award className="w-6 h-6 text-success-600" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary-600">Upcoming</p>
                <p className="text-2xl font-bold text-secondary-900">{stats?.upcomingInterviews}</p>
              </div>
              <div className="w-12 h-12 bg-warning-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-warning-600" />
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-secondary-600">Average Rating</p>
                <p className="text-2xl font-bold text-secondary-900">{stats?.averageRating}/5</p>
              </div>
              <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-primary-600" />
              </div>
            </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="lg:col-span-2"
          >
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-secondary-900 mb-6">
                Quick Actions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {quickActions.map((action, index) => (
                  <Link
                    key={action.title}
                    to={action.link}
                    className="group p-4 rounded-lg border border-secondary-200 hover:border-primary-300 hover:shadow-soft transition-all duration-200"
                  >
                    <div className={`w-12 h-12 ${action.color} rounded-lg flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-200`}>
                      <action.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="font-medium text-secondary-900 mb-1">
                      {action.title}
                    </h3>
                    <p className="text-sm text-secondary-600 mb-3">
                      {action.description}
                    </p>
                    <div className="flex items-center text-primary-600 text-sm font-medium group-hover:text-primary-700">
                      Get started
                      <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform duration-200" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="lg:col-span-1"
          >
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-secondary-900 mb-6">
                Recent Activity
              </h2>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className={`w-2 h-2 rounded-full mt-2 ${
                      activity.status === 'completed' ? 'bg-success-500' :
                      activity.status === 'new' ? 'bg-primary-500' :
                      activity.status === 'upcoming' ? 'bg-warning-500' :
                      'bg-secondary-400'
                    }`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-secondary-900">
                        {activity.title}
                      </p>
                      <p className="text-xs text-secondary-500">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <Link
                to={user?.role === 'student' ? '/bookings' : '/interviewer/bookings'}
                className="block mt-4 text-sm text-primary-600 hover:text-primary-700 font-medium"
              >
                View all activity →
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;



