import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlus, FiEdit, FiTrash2, FiEye } from 'react-icons/fi';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';
import { useParams, useNavigate } from 'react-router-dom';
const AdminQuestions = () => {
  const [filters, setFilters] = useState({
    page: 1,
    limit: 10
  });
   const deleteMutation = useMutation(
  (id) => adminAPI.deleteQuestion(id),
  {
    onSuccess: () => {
      toast.success("Question deleted successfully");
      queryClient.invalidateQueries(['questions']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete question");
    }
  }
);
   const navigate = useNavigate();
    const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery(
    ['adminQuestions', filters],
    () => adminAPI.getQuestions(filters)
  );

  console.log(data?.data.data.questions);
  const categories = ['JavaScript', 'Python', 'Java', 'C++', 'Data Structures', 'Algorithms', 'Web Development', 'Database', 'General'];
  const difficulties = ['easy', 'medium', 'hard'];

  if (isLoading) return <LoadingSpinner />;
  if (error) return <div className="text-center text-red-600">Error loading questions</div>;

  const { questions = [], pagination = {} } = data?.data.data|| {};
  
 
const handleDelete = (id) => {
  if (window.confirm("Are you sure you want to delete this question?")) {
    deleteMutation.mutate(id);
    navigate('/admin/questions');
  }
};

  const handleFilterChange = (key, value) => {
    setFilters(prev => {
      const updated = { ...prev, [key]: value, page: 1 };
      if (!value) {
        delete updated[key];
      }
      return updated;
    });
  };

  return (
    <>
      <Helmet>
        <title>Manage Questions - QUIZA Admin</title>
        <meta name="description" content="Admin question management" />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Questions</h1>
            <p className="text-gray-600 mt-2">Create, edit, and manage programming questions</p>
          </div>
          <Link
            to="/admin/questions/create"
            className="mt-4 md:mt-0 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <FiPlus className="mr-2" />
            Create Question
          </Link>
        </div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filters</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <select
              value={filters.category || ''}
              onChange={e => handleFilterChange('category', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            <select
              value={filters.difficulty || ''}
              onChange={e => handleFilterChange('difficulty', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Difficulties</option>
              {difficulties.map(difficulty => (
                <option key={difficulty} value={difficulty}>
                  {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                </option>
              ))}
            </select>

            <select
              value={filters.isActive || ''}
              onChange={e => handleFilterChange('isActive', e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>

            <button
              onClick={() => setFilters({ page: 1, limit: 10 })}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </motion.div>

        {/* Questions List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-lg overflow-hidden"
        >
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-900">
              Questions ({pagination?.totalQuestions || 0})
            </h2>
          </div>
          
          <div className="divide-y divide-gray-200">
            {questions.length > 0 ? (
              questions.map((question, index) => (
                <motion.div
                  key={question._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-6 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{question.title}</h3>
                        <div className="flex items-center space-x-2">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            question.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                            question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {question.difficulty}
                          </span>
                          <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                            {question.points} pts
                          </span>
                          <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded-full">
                            {question.category}
                          </span>
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            question.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {question.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                      </div>
                      
                      <p className="text-gray-600 mb-3 line-clamp-2">{question.description}</p>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>{question.timesAnswered} answers</span>
                        <span>{question.successRate}% success rate</span>
                        <span>Created: {new Date(question.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <Link
                        to={`/admin/questions/${question._id}/edit`}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit"
                      >
                        <FiEdit className="w-4 h-4" />
                      </Link>
                      <button
                         onClick={()=>handleDelete(question._id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        
                        title="Delete"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="p-6 text-center text-gray-500">
                No questions found
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default AdminQuestions; 