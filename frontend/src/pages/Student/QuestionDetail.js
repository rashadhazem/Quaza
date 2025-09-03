import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiCheckCircle, FiXCircle, FiClock } from 'react-icons/fi';
import { questionsAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const QuestionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [codeAnswer, setCodeAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: questionData, isLoading, error } = useQuery(
    ['question', id],
    () => questionsAPI.getById(id)
  );
  
  const answerMutation = useMutation(
    (answer) => questionsAPI.answer(id, answer),
    {
      onSuccess: (data) => {
        console.log("resalt of answer",data);
        toast.success(data.data.data.isCorrect ? 'Correct answer!' : 'Incorrect answer');
        queryClient.invalidateQueries(['studentDashboard']);
        queryClient.invalidateQueries(['questions']);
      },
      
      onError: (error) => {
      const status = error.response?.status;
      const message = error.response?.data?.message;
              console.log("the error",error.response?.data);
      if (status === 400) {
        toast.error(message || 'This question has already been answered.');
      } else {
        toast.error('An unexpected error occurred.');
        console.error(error);
      }
      }
    }
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAnswer && !codeAnswer.trim()) {
      toast.error('Please provide an answer');
      return;
    }

    setIsSubmitting(true);
    console.log("...",questionData.data);
    const answer = questionData.data.data.question.type === 'multiple-choice' ? selectedAnswer : codeAnswer;
    
    try {
      const ans=await answerMutation.mutateAsync(answer);
      console.log(ans,"this is the response if send anser");
    } 
     catch(error){
        console.log("the error",error);
      }
     finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <LoadingSpinner />;
  if (error) return <div className="text-center text-red-600">Error loading question</div>;

  const question = questionData?.data?.data?.question;

  if (!question) {
    return <div className="text-center text-red-600">Question not found</div>;
  }

  return (
    <>
      <Helmet>
        <title>{question.title} - QUIZA</title>
        <meta name="description" content={question.description} />
      </Helmet>

      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <button
            onClick={() => navigate('/questions')}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{question.title}</h1>
            <div className="flex items-center space-x-3 mt-2">
              <span className={`px-2 py-1 text-xs rounded-full ${
                question.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
                question.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {question.difficulty}
              </span>
              <span className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                {question.points} points
              </span>
              <span className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded-full">
                {question.category}
              </span>
            </div>
          </div>
        </div>

        {/* Question Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6"
        >
          <div className="prose max-w-none">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Question</h3>
            <p className="text-gray-700 mb-6 whitespace-pre-wrap">{question.description}</p>
          </div>

          {/* Answer Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {question.type === 'multiple-choice' ? (
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Select your answer:</h4>
                <div className="space-y-3">
                  {question.options.map((option) => (
                    <label
                      key={option._id}
                      className={`flex items-center p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedAnswer === option._id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="answer"
                        value={option._id}
                        checked={selectedAnswer === option._id}
                        onChange={(e) => setSelectedAnswer(e.target.value)}
                        className="sr-only"
                      />
                      <div className={`w-4 h-4 border-2 rounded-full mr-3 ${
                        selectedAnswer === option._id
                          ? 'border-blue-500 bg-blue-500'
                          : 'border-gray-300'
                      }`}>
                        {selectedAnswer === option._id && (
                          <div className="w-2 h-2 bg-white rounded-full m-0.5"></div>
                        )}
                      </div>
                      <span className="text-gray-900">{option.text}</span>
                    </label>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Write your code:</h4>
                {question.codeTemplate && (
                  <div className="mb-4">
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Code Template:</h5>
                    <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
                      {question.codeTemplate}
                    </pre>
                  </div>
                )}
                <textarea
                  value={codeAnswer}
                  onChange={(e) => setCodeAnswer(e.target.value)}
                  placeholder="Write your code here..."
                  className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || (!selectedAnswer && !codeAnswer.trim())}
              className="w-full flex items-center justify-center px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Submitting...
                </>
              ) : (
                'Submit Answer'
              )}
            </button>
          </form>
        </motion.div>

        {/* Answer Result */}
        {answerMutation.data && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-6 rounded-xl ${
              answerMutation.data.data.isCorrect
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            <div className="flex items-center space-x-3">
              {answerMutation.data.data.data.isCorrect ? (
                <FiCheckCircle className="w-6 h-6 text-green-600" />
              ) : (
                <FiXCircle className="w-6 h-6 text-red-600" />
              )}
              <div>
                <h4 className={`font-semibold ${
                  answerMutation.data.data.data.isCorrect ? 'text-green-800' : 'text-red-800'
                }`}>
                  {answerMutation.data.data.data.isCorrect ? 'Correct!' : 'Incorrect'}
                </h4>
                <p className={`text-sm ${
                  answerMutation.data.data.data.isCorrect ? 'text-green-700' : 'text-red-700'
                }`}>
                  {answerMutation.data.data.data.isCorrect 
                    ? `You earned ${answerMutation.data.data.data.pointsEarned} points!`
                    : 'Try again or check the explanation below.'
                  }
                </p>
              </div>
            </div>
            
            {answerMutation.data.data.data.explanation && (
              <div className="mt-4 p-4 bg-white rounded-lg">
                <h5 className="font-medium text-gray-900 mb-2">Explanation:</h5>
                <p className="text-gray-700">{answerMutation.data.data.data.explanation}</p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </>
  );
};

export default QuestionDetail; 