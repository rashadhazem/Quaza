import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { motion } from 'framer-motion';
import { FiDownload, FiAward, FiCheckCircle, FiClock } from 'react-icons/fi';
import { certificateAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const Certificate = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const queryClient = useQueryClient();

  const { data: statusData, isLoading } = useQuery(
    'certificateStatus',
    certificateAPI.getStatus
  );

  const generateMutation = useMutation(
    certificateAPI.generate,
    {
      onSuccess: () => {
        toast.success('Certificate generated successfully!');
        queryClient.invalidateQueries('certificateStatus');
        queryClient.invalidateQueries('studentDashboard');
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Error generating certificate');
      }
    }
  );

  const downloadMutation = useMutation(
    certificateAPI.download,
    {
      onSuccess: (data) => {
        const url = window.URL.createObjectURL(new Blob([data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', 'QUAZA_Certificate.pdf');
        document.body.appendChild(link);
        link.click();
        link.remove();
        toast.success('Certificate downloaded successfully!');
      },
      onError: (error) => {
        toast.error('Error downloading certificate');
      }
    }
  );

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      await generateMutation.mutateAsync();
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    try {
      await downloadMutation.mutateAsync();
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  if (isLoading) return <LoadingSpinner />;

  const { score, certificateThreshold, pointsNeeded, canGenerate, isGenerated, generatedAt } = statusData?.data.data || {};

  return (
    <>
      <Helmet>
        <title>Certificate - QUIZA</title>
        <meta name="description" content="Generate and download your QUIZA certificate" />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Certificate</h1>
          <p className="text-gray-600">Earn your certificate of completion</p>
        </motion.div>

        {/* Certificate Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl shadow-lg p-8"
        >
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <FiAward className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Certificate of Completion</h2>
            <p className="text-gray-600">QUAZA Coding Excellence Platform</p>
          </div>

          {/* Progress */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-2">{score || 0}</div>
              <div className="text-gray-600">Your Score</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-2">{certificateThreshold || 100}</div>
              <div className="text-gray-600">Required Score</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-2">{pointsNeeded || 0}</div>
              <div className="text-gray-600">Points Needed</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between text-sm text-gray-600 mb-2">
              <span>Progress to Certificate</span>
              <span>{Math.min(100, Math.round(((score || 0) / (certificateThreshold || 100)) * 100))}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, Math.round(((score || 0) / (certificateThreshold || 100)) * 100))}%` }}
              ></div>
            </div>
          </div>

          {/* Status Message */}
          {canGenerate ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
              <FiCheckCircle className="w-8 h-8 text-green-600 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-green-800 mb-2">Congratulations!</h3>
              <p className="text-green-700 mb-4">
                You've reached the required score threshold. You can now generate your certificate.
              </p>
              <button
                onClick={handleGenerate}
                disabled={isGenerating || isGenerated}
                className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline mr-2"></div>
                    Generating...
                  </>
                ) : isGenerated ? (
                  'Certificate Generated'
                ) : (
                  'Generate Certificate'
                )}
              </button>
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
              <FiClock className="w-8 h-8 text-yellow-600 mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-yellow-800 mb-2">Keep Learning!</h3>
              <p className="text-yellow-700 mb-4">
                You need {pointsNeeded} more points to generate your certificate. 
                Continue practicing to reach the threshold.
              </p>
              <a
                href="/questions"
                className="inline-block px-6 py-3 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700 transition-colors"
              >
                Practice More Questions
              </a>
            </div>
          )}
        </motion.div>

        {/* Download Section */}
        {isGenerated && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl shadow-lg p-8"
          >
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Download Your Certificate</h3>
              <p className="text-gray-600 mb-6">
                Your certificate was generated on {new Date(generatedAt).toLocaleDateString()}. 
                Click below to download it.
              </p>
              <button
                onClick={handleDownload}
                disabled={downloadMutation.isLoading}
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {downloadMutation.isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Downloading...
                  </>
                ) : (
                  <>
                    <FiDownload className="mr-2" />
                    Download Certificate
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}

        {/* Certificate Preview */}
        {isGenerated && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-8 border-2 border-dashed border-blue-300"
          >
            <div className="text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Certificate Preview</h3>
              <div className="bg-white rounded-lg p-6 shadow-lg max-w-md mx-auto">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600 mb-2">QUAZA</div>
                  <div className="text-sm text-gray-600 mb-4">Certificate of Completion</div>
                  <div className="border-t border-gray-200 pt-4">
                    <p className="text-gray-700 mb-2">This is to certify that</p>
                    <p className="font-semibold text-gray-900 mb-2">[Your Name]</p>
                    <p className="text-gray-700 mb-4">has successfully completed the coding challenges</p>
                    <p className="text-lg font-bold text-green-600">{score} Points Earned</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </>
  );
};

export default Certificate; 