import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery } from 'react-query';
import { motion } from 'framer-motion';
import { FiAward } from 'react-icons/fi';
import { FaMedal } from 'react-icons/fa';
import { studentAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const Leaderboard = () => {
  const { data: leaderboardData, isLoading, error } = useQuery(
    'leaderboard',
    studentAPI.getLeaderboard
  );

  if (isLoading) return <LoadingSpinner />;
  if (error) return <div className="text-center text-red-600">Error loading leaderboard</div>;

  const { leaderboard, userRank, userScore } = leaderboardData?.data.data || {};

  const getRankIcon = (rank) => {
    if (rank === 1) return <FiAward className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <FiAward className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <FaMedal className="w-6 h-6 text-orange-500" />;
    return null;
  };

  return (
    <>
      <Helmet>
        <title>Leaderboard - QUIZA</title>
        <meta name="description" content="See the top performing students on QUIZA" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Leaderboard</h1>
          <p className="text-gray-600">See how you rank among other students</p>
        </motion.div>

        {/* User Rank */}
        {userRank && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-6 text-white"
          >
            <div className="text-center">
              <h2 className="text-xl font-semibold mb-2">Your Ranking</h2>
              <div className="text-4xl font-bold mb-2">#{userRank}</div>
              <div className="text-blue-100">Score: {userScore} points</div>
            </div>
          </motion.div>
        )}

        {/* Leaderboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg overflow-hidden"
        >
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">Top Performers</h2>
          </div>
          
          <div className="divide-y divide-gray-200">
            {leaderboard && leaderboard.length > 0 ? (
              leaderboard.map((student, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="flex items-center justify-between p-6 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-12 h-12">
                      {getRankIcon(student.rank)}
                      {!getRankIcon(student.rank) && (
                        <span className="text-lg font-bold text-gray-400">#{student.rank}</span>
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{student.name}</h3>
                      <p className="text-sm text-gray-500">{student.questionsAnswered} questions answered</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">{student.score} pts</div>
                    {student.hasCertificate && (
                      <div className="text-sm text-green-600 font-medium">✓ Certificate</div>
                    )}
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="p-6 text-center text-gray-500">
                No leaderboard data available
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default Leaderboard; 