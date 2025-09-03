import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery } from 'react-query';
import { motion } from 'framer-motion';
import { FiUser, FiMail, FiAward, FiToggleLeft, FiToggleRight } from 'react-icons/fi';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';

const AdminStudents = () => {
  const [filters, setFilters] = useState({
    search: '',
    sortBy: 'createdAt',
    sortOrder: 'desc',
    page: 1,
    limit: 10
  });

  const { data, isLoading, error } = useQuery(
    ['adminStudents', filters],
    () => adminAPI.getStudents(filters)
  );

  const students = data?.data?.data.students || [];
  const pagination = data?.data?.data.pagination || {};

  return (
    <>
      <Helmet>
        <title>Manage Students - QUIZA Admin</title>
        <meta name="description" content="Admin student management" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Manage Students</h1>
          <p className="text-gray-600 mt-2">Monitor student progress and manage accounts</p>
        </div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Search by name or email..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            
            <select
              value={filters.sortBy}
              onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value, page: 1 }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="name">Sort by Name</option>
              <option value="email">Sort by Email</option>
              <option value="score">Sort by Score</option>
              <option value="createdAt">Sort by Date</option>
            </select>

            <select
              value={filters.sortOrder}
              onChange={(e) => setFilters(prev => ({ ...prev, sortOrder: e.target.value, page: 1 }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>

            <button
              onClick={() => setFilters({ search: '', sortBy: 'createdAt', sortOrder: 'desc', page: 1, limit: 10 })}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </motion.div>

        {/* Students List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-lg overflow-hidden"
        >
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">
              Students ({pagination?.totalStudents || students.length})
            </h2>
          </div>
          <div className="divide-y divide-gray-200">
            {isLoading ? (
              <LoadingSpinner />
            ) : error ? (
              <div className="p-6 text-center text-red-600">Error loading students</div>
            ) : students.length > 0 ? (
              students.map((student, index) => (
                <motion.div
                  key={student._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-6 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold">
                          {student.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{student.name}</h3>
                        <p className="text-gray-600">{student.email}</p>
                        <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
                          <span>{student.questionsAnswered.length} questions answered</span>
                          <span>Joined: {new Date(student.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600 mb-1">{student.score} pts</div>
                      <div className="flex items-center space-x-2">
                        {student.certificateGenerated && (
                          <FiAward className="w-4 h-4 text-green-600" title="Certificate Generated" />
                        )}
                        {student.isActive ? (
                          <FiToggleRight className="w-4 h-4 text-green-600" title="Active" />
                        ) : (
                          <FiToggleLeft className="w-4 h-4 text-red-600" title="Inactive" />
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="p-6 text-center text-gray-500">
                No students found
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default AdminStudents; 