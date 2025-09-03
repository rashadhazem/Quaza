import React from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  FiTrendingUp, 
  FiTarget, 
  FiAward, 
  FiClock,
  FiArrowRight,
  FiCheckCircle,
  FiXCircle
} from 'react-icons/fi';
import { studentAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const Dashboard = () => {
  const { data: dashboardData, isLoading, error } = useQuery(
    'studentDashboard',
    studentAPI.getDashboard
  );

  if (isLoading) return <LoadingSpinner />;
  if (error) return <div>Error loading dashboard</div>;

  const { user, statistics, recentActivity, categoryStats } = dashboardData?.data.data || {};
  
  const statCards = [
    {
      title: 'Total Score',
      value: statistics?.totalScore || 0,
      icon: <FiTrendingUp className="w-6 h-6" />,
      color: 'bg-blue-500',
      textColor: 'text-blue-500'
    },
    {
      title: 'Questions Answered',
      value: statistics?.totalAnswered || 0,
      icon: <FiTarget className="w-6 h-6" />,
      color: 'bg-green-500',
      textColor: 'text-green-500'
    },
    {
      title: 'Accuracy',
      value: `${statistics?.accuracy || 0}%`,
      icon: <FiAward className="w-6 h-6" />,
      color: 'bg-purple-500',
      textColor: 'text-purple-500'
    },
    {
      title: 'Points Needed',
      value: statistics?.pointsNeeded || 0,
      icon: <FiClock className="w-6 h-6" />,
      color: 'bg-orange-500',
      textColor: 'text-orange-500'
    }
  ];

  return (
    <>
      <Helmet>
        <title>Dashboard - QUIZA</title>
        <meta name="description" content="Your QUIZA learning dashboard" />
      </Helmet>

      <div className="space-y-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white"
        >
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, {user?.name}! 👋
          </h1>
          <p className="text-blue-100 text-lg">
            Ready to continue your programming journey?
          </p>
        </motion.div>

        {/* Statistics Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {statCards.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${stat.color} text-white`}>
                  {stat.icon}
                </div>
                <span className={`text-2xl font-bold ${stat.textColor}`}>
                  {stat.value}
                </span>
              </div>
              <h3 className="text-gray-600 font-medium">{stat.title}</h3>
            </div>
          ))}
        </motion.div>

        {/* Certificate Status */}
        {statistics?.canGenerateCertificate && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-6 text-white"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold mb-2">🎉 Congratulations!</h3>
                <p className="text-green-100">
                  You've reached the score threshold! You can now generate your certificate.
                </p>
              </div>
              <Link
                to="/certificate"
                className="bg-white text-green-600 px-6 py-3 rounded-lg font-semibold hover:bg-green-50 transition-colors"
              >
                Get Certificate
              </Link>
            </div>
          </motion.div>
        )}

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {/* Practice Questions */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Practice Questions</h3>
            <p className="text-gray-600 mb-6">
              Continue practicing with our interactive coding challenges.
            </p>
            <Link
              to="/questions"
              className="inline-flex items-center bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Start Practice
              <FiArrowRight className="ml-2" />
            </Link>
          </div>

          {/* View Progress */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h3 className="text-xl font-bold text-gray-900 mb-4">View Progress</h3>
            <p className="text-gray-600 mb-6">
              Track your learning journey and see detailed analytics.
            </p>
            <Link
              to="/progress"
              className="inline-flex items-center bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700 transition-colors"
            >
              View Progress
              <FiArrowRight className="ml-2" />
            </Link>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-white rounded-xl shadow-lg"
        >
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-xl font-bold text-gray-900">Recent Activity</h3>
          </div>
          <div className="p-6">
            {recentActivity && recentActivity.length > 0 ? (
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-4">
                    <div className={`p-2 rounded-full ${
                      activity.isCorrect ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                    }`}>
                      {activity.isCorrect ? <FiCheckCircle className="w-4 h-4" /> : <FiXCircle className="w-4 h-4" />}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">
                        {activity.questionTitle || 'Question'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(activity.answeredAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`font-semibold ${
                        activity.isCorrect ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {activity.isCorrect ? '+' : '0'} {activity.points || 0} pts
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                No recent activity. Start practicing to see your progress!
              </p>
            )}
          </div>
        </motion.div>

        {/* Category Performance */}
        {categoryStats && Object.keys(categoryStats).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="bg-white rounded-xl shadow-lg"
          >
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-900">Category Performance</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(categoryStats).map(([category, stats]) => (
                  <div key={category} className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-2">{category}</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress:</span>
                        <span className="font-medium">{stats.progress}%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Accuracy:</span>
                        <span className="font-medium">{stats.accuracy}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${stats.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </>
  );
};

export default Dashboard; 