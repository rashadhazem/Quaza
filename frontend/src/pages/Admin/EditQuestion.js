import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { motion } from 'framer-motion';
import { FiSave, FiArrowLeft } from 'react-icons/fi';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const EditQuestion = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [questionType, setQuestionType] = useState('multiple-choice');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
    watch,
    reset
  } = useForm();

  // Fetch question data
  const { data: questionData, isLoading, error } = useQuery(
    ['adminQuestion', id],
    () => adminAPI.getQuestion(id),
    { enabled: !!id }
  );

  useEffect(() => {
    if (questionData?.data?.data?.question) {
      const q = questionData.data.data.question;
      setQuestionType(q.type);
      // Prepare options for form
      let options = q.options || [];
      let correctOption = 0;
      if (q.type === 'multiple-choice') {
        correctOption = options.findIndex(opt => opt.isCorrect);
        if (correctOption === -1) correctOption = 0;
      }
      reset({
        title: q.title,
        description: q.description,
        category: q.category,
        difficulty: q.difficulty,
        points: q.points,
        explanation: q.explanation || '',
        options: options.length ? options : [{ text: '' }, { text: '' }, { text: '' }, { text: '' }],
        correctOption: correctOption.toString(),
        codeTemplate: q.codeTemplate || '',
        correctAnswer: q.correctAnswer || ''
      });
    }
  }, [questionData, reset]);

  const mutation = useMutation(
    (updatedData) => adminAPI.updateQuestion(id, updatedData),
    {
      onSuccess: () => {
        toast.success('Question updated successfully!');
        queryClient.invalidateQueries('adminQuestions');
        navigate('/admin/questions');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Error updating question');
      }
    }
  );

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      let questionData;
      if (questionType === 'multiple-choice') {
        const correctOptionIndex = parseInt(data.correctOption, 10);
        const options = data.options.map((opt, idx) => ({
          text: opt.text,
          isCorrect: idx === correctOptionIndex
        }));
        questionData = {
          ...data,
          type: questionType,
          options,
        };
        delete questionData.correctOption;
      } else {
        questionData = {
          ...data,
          type: questionType,
          correctAnswer: data.correctAnswer,
          codeTemplate: data.codeTemplate
        };
      }
      await mutation.mutateAsync(questionData);
    } finally {
      setIsSubmitting(false);
    }
  };

  const categories = ['JavaScript', 'Python', 'Java', 'C++', 'Data Structures', 'Algorithms', 'Web Development', 'Database', 'General'];
  const difficulties = ['easy', 'medium', 'hard'];

  if (isLoading) return <LoadingSpinner />;
  if (error) return <div className="text-center text-red-600">Error loading question</div>;

  return (
    <>
      <Helmet>
        <title>Edit Question - QUIZA Admin</title>
        <meta name="description" content="Edit programming question" />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/admin/questions')}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Edit Question</h1>
            <p className="text-gray-600 mt-2">Update question details and content</p>
          </div>
        </div>

        {/* Question Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-8"
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Question Title *
                </label>
                <input
                  type="text"
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.title ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Enter question title"
                  {...register('title', { required: 'Title is required' })}
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category *
                </label>
                <select
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.category ? 'border-red-300' : 'border-gray-300'
                  }`}
                  {...register('category', { required: 'Category is required' })}
                >
                  <option value="">Select category</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Difficulty *
                </label>
                <select
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.difficulty ? 'border-red-300' : 'border-gray-300'
                  }`}
                  {...register('difficulty', { required: 'Difficulty is required' })}
                >
                  <option value="">Select difficulty</option>
                  {difficulties.map(difficulty => (
                    <option key={difficulty} value={difficulty}>
                      {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                    </option>
                  ))}
                </select>
                {errors.difficulty && (
                  <p className="mt-1 text-sm text-red-600">{errors.difficulty.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Points *
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.points ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Enter points (1-100)"
                  {...register('points', { 
                    required: 'Points are required',
                    min: { value: 1, message: 'Minimum 1 point' },
                    max: { value: 100, message: 'Maximum 100 points' }
                  })}
                />
                {errors.points && (
                  <p className="mt-1 text-sm text-red-600">{errors.points.message}</p>
                )}
              </div>
            </div>

            {/* Question Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Question Type *
              </label>
              <div className="flex space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="multiple-choice"
                    checked={questionType === 'multiple-choice'}
                    onChange={(e) => setQuestionType(e.target.value)}
                    className="mr-2"
                    disabled
                  />
                  Multiple Choice
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="code-answer"
                    checked={questionType === 'code-answer'}
                    onChange={(e) => setQuestionType(e.target.value)}
                    className="mr-2"
                    disabled
                  />
                  Code Answer
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-1">(Question type cannot be changed)</p>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Question Description *
              </label>
              <textarea
                rows="4"
                className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.description ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Enter question description"
                {...register('description', { required: 'Description is required' })}
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            {/* Question Type Specific Fields */}
            {questionType === 'multiple-choice' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Options *
                </label>
                <div className="space-y-3">
                  {[0, 1, 2, 3].map((index) => (
                    <div key={index} className="flex items-center space-x-3">
                      <input
                        type="radio"
                        name="correctOption"
                        value={index}
                        {...register('correctOption', { required: 'Please select correct answer' })}
                        className="mr-2"
                      />
                      <input
                        type="text"
                        className={`flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors[`options.${index}.text`] ? 'border-red-300' : 'border-gray-300'
                        }`}
                        placeholder={`Option ${index + 1}`}
                        {...register(`options.${index}.text`, { required: 'Option text is required' })}
                      />
                    </div>
                  ))}
                </div>
                {errors.correctOption && (
                  <p className="mt-1 text-sm text-red-600">{errors.correctOption.message}</p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Code Template
                  </label>
                  <textarea
                    rows="6"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                    placeholder="Enter code template (optional)"
                    {...register('codeTemplate')}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Correct Answer *
                  </label>
                  <textarea
                    rows="4"
                    className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm ${
                      errors.correctAnswer ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Enter expected answer"
                    {...register('correctAnswer', { required: 'Correct answer is required' })}
                  />
                  {errors.correctAnswer && (
                    <p className="mt-1 text-sm text-red-600">{errors.correctAnswer.message}</p>
                  )}
                </div>
              </div>
            )}

            {/* Explanation */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Explanation
              </label>
              <textarea
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter explanation (optional)"
                {...register('explanation')}
              />
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate('/admin/questions')}
                className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Updating...
                  </>
                ) : (
                  <>
                    <FiSave className="mr-2" />
                    Update Question
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </>
  );
};

export default EditQuestion; 