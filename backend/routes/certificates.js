const express = require('express');
const PDFDocument = require('pdfkit');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/certificates/generate
// @desc    Generate certificate for student
// @access  Private (Students)
router.post('/generate', protect, authorize('student'), async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // Check if user can generate certificate
    if (!user.canGenerateCertificate()) {
      return res.status(400).json({
        success: false,
        message: `You need ${parseInt(process.env.CERTIFICATE_THRESHOLD || 100) - user.score} more points to generate a certificate`
      });
    }

    // Update user to mark certificate as generated
    user.certificateGenerated = true;
    user.certificateGeneratedAt = new Date();
    await user.save();

    res.json({
      success: true,
      message: 'Certificate generated successfully',
      data: {
        certificateGeneratedAt: user.certificateGeneratedAt,
        score: user.score
      }
    });
  } catch (error) {
    console.error('Generate certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while generating certificate'
    });
  }
});

// @route   GET /api/certificates/download
// @desc    Download certificate as PDF
// @access  Private (Students)
router.get('/download', protect, authorize('student'), async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user.certificateGenerated) {
      return res.status(400).json({
        success: false,
        message: 'Certificate not generated yet'
      });
    }

    // Create PDF document
    const doc = new PDFDocument({
      size: 'A4',
      layout: 'landscape'
    });

    // Set response headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="QUAZA_Certificate_${user.name.replace(/\s+/g, '_')}.pdf"`);

    // Pipe PDF to response
    doc.pipe(res);

    // Add certificate content
    generateCertificateContent(doc, user);

    // Finalize PDF
    doc.end();
  } catch (error) {
    console.error('Download certificate error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while downloading certificate'
    });
  }
});


// Helper function to generate certificate content
function generateCertificateContent(doc, user) {
  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;
  
  // Add background
  doc.rect(0, 0, pageWidth, pageHeight)
     .fill('#f8f9fa');
  
  // Add border
  doc.rect(20, 20, pageWidth - 40, pageHeight - 40)
     .lineWidth(3)
     .stroke('#007bff');
  
  // Add inner border
  doc.rect(30, 30, pageWidth - 60, pageHeight - 60)
     .lineWidth(1)
     .stroke('#dee2e6');
  
  // Add logo/header
  doc.fontSize(48)
     .font('Helvetica-Bold')
     .fill('#007bff')
     .text('QUAZA', pageWidth / 2, 80, { align: 'center' });
  
  doc.fontSize(24)
     .font('Helvetica')
     .fill('#6c757d')
     .text('Coding Excellence Platform', pageWidth / 2, 130, { align: 'center' });
  
  // Add certificate title
  doc.fontSize(36)
     .font('Helvetica-Bold')
     .fill('#212529')
     .text('Certificate of Completion', pageWidth / 2, 200, { align: 'center' });
  
  // Add student name
  doc.fontSize(28)
     .font('Helvetica-Bold')
     .fill('#007bff')
     .text(user.name, pageWidth / 2, 280, { align: 'center' });
  
  // Add certificate text
  doc.fontSize(16)
     .font('Helvetica')
     .fill('#495057')
     .text('has successfully completed the coding challenges and demonstrated', pageWidth / 2, 340, { align: 'center' });
  
  doc.text('exceptional programming skills and problem-solving abilities.', pageWidth / 2, 365, { align: 'center' });
  
  // Add score
  doc.fontSize(20)
     .font('Helvetica-Bold')
     .fill('#28a745')
     .text(`Final Score: ${user.score} Points`, pageWidth / 2, 420, { align: 'center' });
  
  // Add date
  const date = user.certificateGeneratedAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  doc.fontSize(14)
     .font('Helvetica')
     .fill('#6c757d')
     .text(`Issued on: ${date}`, pageWidth / 2, 480, { align: 'center' });
  
  // Add certificate ID
  const certificateId = `QUAZA-${user._id.toString().slice(-8).toUpperCase()}-${user.certificateGeneratedAt.getFullYear()}`;
  
  doc.fontSize(12)
     .font('Helvetica')
     .fill('#6c757d')
     .text(`Certificate ID: ${certificateId}`, pageWidth / 2, 510, { align: 'center' });
  
  // Add footer
  doc.fontSize(10)
     .font('Helvetica')
     .fill('#6c757d')
     .text('This certificate is issued by QUAZA Coding Platform', pageWidth / 2, pageHeight - 80, { align: 'center' });
  
  doc.text('For verification, visit our platform or contact support', pageWidth / 2, pageHeight - 60, { align: 'center' });
  
  // Add decorative elements
  addDecorativeElements(doc, pageWidth, pageHeight);
}
// @route   GET /api/certificates/status
// @desc    Get certificate status
// @access  Private (Students)
router.get('/status', protect, authorize('student'), async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const certificateThreshold = parseInt(process.env.CERTIFICATE_THRESHOLD || 100);
    
    res.json({
      success: true,
      data: {
        score: user.score,
        certificateThreshold,
        pointsNeeded: Math.max(0, certificateThreshold - user.score),
        canGenerate: user.canGenerateCertificate(),
        isGenerated: user.certificateGenerated,
        generatedAt: user.certificateGeneratedAt
      }
    });
  } catch (error) {
    console.error('Certificate status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching certificate status'
    });
  }
});

// Helper function to add decorative elements
function addDecorativeElements(doc, pageWidth, pageHeight) {
  // Add corner decorations
  const cornerSize = 40;
  
  // Top-left corner
  doc.moveTo(30, 30)
     .lineTo(30 + cornerSize, 30)
     .lineTo(30, 30 + cornerSize)
     .stroke('#007bff');
  
  // Top-right corner
  doc.moveTo(pageWidth - 30, 30)
     .lineTo(pageWidth - 30 - cornerSize, 30)
     .lineTo(pageWidth - 30, 30 + cornerSize)
     .stroke('#007bff');
  
  // Bottom-left corner
  doc.moveTo(30, pageHeight - 30)
     .lineTo(30 + cornerSize, pageHeight - 30)
     .lineTo(30, pageHeight - 30 - cornerSize)
     .stroke('#007bff');
  
  // Bottom-right corner
  doc.moveTo(pageWidth - 30, pageHeight - 30)
     .lineTo(pageWidth - 30 - cornerSize, pageHeight - 30)
     .lineTo(pageWidth - 30, pageHeight - 30 - cornerSize)
     .stroke('#007bff');
  
  // Add subtle background pattern
  for (let i = 0; i < 5; i++) {
    const x = 100 + (i * 150);
    const y = 150 + (i * 100);
    
    doc.circle(x, y, 2)
       .fill('#e9ecef');
  }
}

module.exports = router; 