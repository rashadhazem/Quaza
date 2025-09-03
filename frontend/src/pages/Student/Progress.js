import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery } from 'react-query';
import { motion } from 'framer-motion';
import { FiTrendingUp, FiTarget, FiAward, FiBarChart3 } from 'react-icons/fi';
import { studentAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const Progress = () => {
  const { data: progressData, isLoading, error } = useQuery(
    'studentProgress',
    studentAPI.getProgress
  );

  if (isLoading) return <LoadingSpinner />;
  if (error) return <div className="text-center text-red-600">Error loading progress</div>;

  const { categoryProgress, difficultyProgress, answerHistory, totalQuestions, totalAnswered, overallProgress } = progressData?.data.data || {};

  return (
    <>
      <Helmet>
        <title>Progress - QUIZA</title>
        <meta name="description" content="Track your learning progress on QUIZA" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Your Progress</h1>
          <p className="text-gray-600">Track your learning journey and performance</p>
        </motion.div>

        {/* Overall Progress */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold mb-2">{totalAnswered || 0}</div>
              <div className="text-blue-100">Questions Answered</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-2">{totalQuestions || 0}</div>
              <div className="text-blue-100">Total Questions</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-2">{overallProgress || 0}%</div>
              <div className="text-blue-100">Overall Progress</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold mb-2">
                {totalQuestions > 0 ? Math.round((totalAnswered / totalQuestions) * 100) : 0}%
              </div>
              <div className="text-blue-100">Completion Rate</div>
            </div>
          </div>
        </motion.div>

        {/* Category Progress */}
        {categoryProgress && Object.keys(categoryProgress).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-6">Progress by Category</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(categoryProgress).map(([category, stats]) => (
                <div key={category} className="border border-gray-200 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-3">{category}</h3>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Progress</span>
                        <span className="font-medium">{stats.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${stats.progress}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Answered: {stats.answered}/{stats.total}</span>
                      <span className="font-medium">{stats.accuracy}% accuracy</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Difficulty Progress */}
        {difficultyProgress && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-6">Progress by Difficulty</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Object.entries(difficultyProgress).map(([difficulty, stats]) => (
                <div key={difficulty} className="text-center">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                    difficulty === 'easy' ? 'bg-green-100' :
                    difficulty === 'medium' ? 'bg-yellow-100' : 'bg-red-100'
                  }`}>
                    <span className={`text-xl font-bold ${
                      difficulty === 'easy' ? 'text-green-600' :
                      difficulty === 'medium' ? 'text-yellow-600' : 'text-red-600'
                    }`}>
                      {difficulty.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2 capitalize">{difficulty}</h3>
                  <div className="space-y-2 text-sm">
                    <div>Progress: {stats.progress}%</div>
                    <div>Accuracy: {stats.accuracy}%</div>
                    <div>Answered: {stats.answered}/{stats.total}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Recent Activity */}
        {answerHistory && answerHistory.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-bold text-gray-900 mb-6">Recent Activity</h2>
            <div className="space-y-4">
              {answerHistory.slice(0, 10).map((activity, index) => (
                <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      activity.isCorrect ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      {activity.isCorrect ? (
                        <FiAward className="w-4 h-4 text-green-600" />
                      ) : (
                        <FiTarget className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{activity.questionTitle}</p>
                      <p className="text-sm text-gray-500">{activity.category} • {activity.difficulty}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${
                      activity.isCorrect ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {activity.isCorrect ? '+' : '0'} {activity.points} pts
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(activity.answeredAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </>
  );
};

export default Progress; 