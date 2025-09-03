import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery } from 'react-query';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiUsers, FiFileText, FiAward } from 'react-icons/fi';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const AdminAnalytics = () => {
  const { data: analyticsData, isLoading, error } = useQuery(
    'adminAnalytics',
    adminAPI.getAnalytics
  );

  if (isLoading) return <LoadingSpinner />;
  if (error) return <div className="text-center text-red-600">Error loading analytics</div>;

  const { studentStats, questionStats, recentActivity } = analyticsData?.data.data || {};

  return (
    <>
      <Helmet>
        <title>Analytics - QUIZA Admin</title>
        <meta name="description" content="Platform analytics and insights" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-2">Platform insights and performance metrics</p>
        </div>

        {/* Student Statistics */}
        {studentStats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg text-blue-600 mr-4">
                  <FiUsers className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Students</p>
                  <p className="text-2xl font-bold text-gray-900">{studentStats.totalStudents || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg text-green-600 mr-4">
                  <FiTrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Average Score</p>
                  <p className="text-2xl font-bold text-gray-900">{Math.round(studentStats.avgScore || 0)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-purple-100 rounded-lg text-purple-600 mr-4">
                  <FiAward className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Certificates Issued</p>
                  <p className="text-2xl font-bold text-gray-900">{studentStats.totalCertificates || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-orange-100 rounded-lg text-orange-600 mr-4">
                  <FiFileText className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Max Score</p>
                  <p className="text-2xl font-bold text-gray-900">{studentStats.maxScore || 0}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Question Statistics */}
        {questionStats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg text-blue-600 mr-4">
                  <FiFileText className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Questions</p>
                  <p className="text-2xl font-bold text-gray-900">{questionStats.totalQuestions || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg text-green-600 mr-4">
                  <FiTrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Average Points</p>
                  <p className="text-2xl font-bold text-gray-900">{Math.round(questionStats.avgPoints || 0)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-purple-100 rounded-lg text-purple-600 mr-4">
                  <FiUsers className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Answered</p>
                  <p className="text-2xl font-bold text-gray-900">{questionStats.totalAnswered || 0}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg p-6">
              <div className="flex items-center">
                <div className="p-3 bg-orange-100 rounded-lg text-orange-600 mr-4">
                  <FiAward className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Success Rate</p>
                  <p className="text-2xl font-bold text-gray-900">{Math.round(questionStats.avgSuccessRate || 0)}%</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Recent Activity */}
        {recentActivity && recentActivity.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl shadow-lg"
          >
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">Recent Student Activity</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold">
                          {activity.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{activity.name}</p>
                        <p className="text-sm text-gray-500">{activity.email}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-blue-600">{activity.score} pts</p>
                      <p className="text-sm text-gray-500">
                        {activity.lastLogin ? new Date(activity.lastLogin).toLocaleDateString() : 'Never'}
                      </p>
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

export default AdminAnalytics; 