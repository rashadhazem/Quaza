import React from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import { 
  FiUsers, 
  FiFileText, 
  FiTrendingUp, 
  FiAward,
  FiArrowRight,
  FiBarChart2,
  FiSettings
} from 'react-icons/fi';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const Dashboard = () => {
  const { data: dashboardData, isLoading, error } = useQuery(
    'adminDashboard',
    adminAPI.getDashboard
  );

  if (isLoading) return <LoadingSpinner />;
  if (error) return <div>Error loading dashboard</div>;
   console.log(dashboardData);
  const { statistics, topStudents, recentQuestions, categoryStats, difficultyStats } = dashboardData?.data.data || {};

  const statCards = [
    {
      title: 'Total Students',
      value: statistics?.totalStudents || 0,
      icon: <FiUsers className="w-6 h-6" />,
      color: 'bg-blue-500',
      textColor: 'text-blue-500'
    },
    {
      title: 'Total Questions',
      value: statistics?.totalQuestions || 0,
      icon: <FiFileText className="w-6 h-6" />,
      color: 'bg-green-500',
      textColor: 'text-green-500'
    },
    {
      title: 'Active Questions',
      value: statistics?.activeQuestions || 0,
      icon: <FiTrendingUp className="w-6 h-6" />,
      color: 'bg-purple-500',
      textColor: 'text-purple-500'
    },
    {
      title: 'Certificates Issued',
      value: statistics?.totalCertificates || 0,
      icon: <FiAward className="w-6 h-6" />,
      color: 'bg-orange-500',
      textColor: 'text-orange-500'
    }
  ];

  return (
    <>
      <Helmet>
        <title>Admin Dashboard - QUIZA</title>
        <meta name="description" content="QUIZA admin dashboard" />
      </Helmet>

      <div className="space-y-8">
        {/* Welcome Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl p-8 text-white"
        >
          <h1 className="text-3xl font-bold mb-2">
            Admin Dashboard 🛠️
          </h1>
          <p className="text-purple-100 text-lg">
            Manage your platform and monitor student progress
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

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {/* Manage Questions */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-blue-100 rounded-lg text-blue-600 mr-4">
                <FiFileText className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Questions</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Create, edit, and manage programming questions.
            </p>
            <div className="space-y-3">
              <Link
                to="/admin/questions"
                className="block w-full bg-blue-600 text-white px-4 py-2 rounded-lg text-center font-semibold hover:bg-blue-700 transition-colors"
              >
                View All Questions
              </Link>
              <Link
                to="/admin/questions/create"
                className="block w-full border border-blue-600 text-blue-600 px-4 py-2 rounded-lg text-center font-semibold hover:bg-blue-50 transition-colors"
              >
                Create New Question
              </Link>
            </div>
          </div>

          {/* Manage Students */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-green-100 rounded-lg text-green-600 mr-4">
                <FiUsers className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Students</h3>
            </div>
            <p className="text-gray-600 mb-6">
              Monitor student progress and manage accounts.
            </p>
            <Link
              to="/admin/students"
              className="block w-full bg-green-600 text-white px-4 py-2 rounded-lg text-center font-semibold hover:bg-green-700 transition-colors"
            >
              Manage Students
            </Link>
          </div>

          {/* Analytics */}
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex items-center mb-4">
              <div className="p-3 bg-purple-100 rounded-lg text-purple-600 mr-4">
                <FiBarChart2 className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Analytics</h3>
            </div>
            <p className="text-gray-600 mb-6">
              View detailed analytics and performance metrics.
            </p>
            <Link
              to="/admin/analytics"
              className="block w-full bg-purple-600 text-white px-4 py-2 rounded-lg text-center font-semibold hover:bg-purple-700 transition-colors"
            >
              View Analytics
            </Link>
          </div>
        </motion.div>

        {/* Top Performing Students */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="bg-white rounded-xl shadow-lg"
        >
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-xl font-bold text-gray-900">Top Performing Students</h3>
          </div>
          <div className="p-6">
            {topStudents && topStudents.length > 0 ? (
              <div className="space-y-4">
                {topStudents.map((student, index) => (
                  <div key={student._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{student.name}</p>
                        <p className="text-sm text-gray-500">{student.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-blue-600">{student.score} pts</p>
                      <p className="text-sm text-gray-500">{student.questionsAnswered.length} questions</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No students found.</p>
            )}
          </div>
        </motion.div>

        {/* Recent Questions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="bg-white rounded-xl shadow-lg"
        >
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-xl font-bold text-gray-900">Recent Questions</h3>
          </div>
          <div className="p-6">
            {recentQuestions && recentQuestions.length > 0 ? (
              <div className="space-y-4">
                {recentQuestions.map((question) => (
                  <div key={question._id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-semibold text-gray-900">{question.title}</p>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-sm text-gray-500">{question.category}</span>
                        <span className={`text-sm px-2 py-1 rounded-full ${
                          question.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                          question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {question.difficulty}
                        </span>
                        <span className="text-sm text-gray-500">{question.points} pts</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">{question.timesAnswered} answers</p>
                      <p className="text-sm font-medium text-green-600">{question.successRate}% success</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No questions found.</p>
            )}
          </div>
        </motion.div>

        {/* Category Statistics */}
        {categoryStats && categoryStats.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6"
          >
            {/* Category Stats */}
            <div className="bg-white rounded-xl shadow-lg">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-bold text-gray-900">Questions by Category</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {categoryStats.map((stat) => (
                    <div key={stat._id} className="flex items-center justify-between">
                      <span className="font-medium text-gray-900">{stat._id}</span>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-500">{stat.count} questions</span>
                        <span className="text-sm font-medium text-blue-600">{Math.round(stat.avgPoints)} avg pts</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Difficulty Stats */}
            <div className="bg-white rounded-xl shadow-lg">
              <div className="p-6 border-b border-gray-200">
                <h3 className="text-xl font-bold text-gray-900">Questions by Difficulty</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {difficultyStats.map((stat) => (
                    <div key={stat._id} className="flex items-center justify-between">
                      <span className={`font-medium capitalize ${
                        stat._id === 'easy' ? 'text-green-600' :
                        stat._id === 'medium' ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {stat._id}
                      </span>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm text-gray-500">{stat.count} questions</span>
                        <span className="text-sm font-medium text-blue-600">{Math.round(stat.avgPoints)} avg pts</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </>
  );
};

export default Dashboard; 