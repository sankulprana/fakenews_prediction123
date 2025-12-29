/**
 * ML Model Service for Fake News Detection
 * Advanced heuristic-based fake news detector with improved accuracy
 * Uses multiple features: sentiment analysis, linguistic patterns, credibility indicators
 * 
 * @param {string} title - Article title
 * @param {string} content - Article content
 * @returns {Object} { fake_probability, confidence_score }
 */

/**
 * Advanced fake news detection using multiple heuristics
 * 
 * @param {string} title - Article title
 * @param {string} content - Article content
 * @returns {Object} { fake_probability, confidence_score }
 */
const detectFakeNews = async (title, content) => {
  try {
    const text = (title + ' ' + content).toLowerCase();
    const fullText = title + ' ' + content;
    
    let fakeScore = 0;
    let confidenceFactors = [];
    
    // 1. Clickbait and sensational language patterns (strong indicators)
    const clickbaitPatterns = [
      /\b(shocking|you won't believe|this will blow your mind|doctors hate|secret that|hidden truth)\b/gi,
      /\b(miracle|cure|guaranteed|instant|immediate|overnight)\b/gi,
      /\b(click here|limited time|act now|exclusive|breaking now)\b/gi,
      /\b(amazing trick|one weird trick|this one thing|simple hack)\b/gi
    ];
    
    let clickbaitScore = 0;
    clickbaitPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) clickbaitScore += matches.length * 0.08;
    });
    fakeScore += Math.min(clickbaitScore, 0.35);
    if (clickbaitScore > 0) confidenceFactors.push(0.15);
    
    // 2. Emotional and exaggerated language
    const emotionalWords = [
      'outrageous', 'unbelievable', 'absolutely', 'completely', 'totally',
      'insane', 'crazy', 'incredible', 'amazing', 'fantastic', 'terrible',
      'horrible', 'disgusting', 'unthinkable'
    ];
    const emotionalCount = emotionalWords.filter(word => text.includes(word)).length;
    fakeScore += Math.min(emotionalCount * 0.04, 0.15);
    
    // 3. Questionable grammar and punctuation (multiple exclamation marks, all caps)
    const excessivePunctuation = (text.match(/!{2,}/g) || []).length;
    const allCapsWords = (title.match(/\b[A-Z]{3,}\b/g) || []).length;
    fakeScore += Math.min(excessivePunctuation * 0.03 + allCapsWords * 0.02, 0.1);
    
    // 4. Credibility indicators (negative factors)
    const credibleIndicators = [
      /\b(according to|study shows|research indicates|published in|journal|university|scientist|researcher|expert)\b/gi,
      /\b(source:|citation:|reference:|based on data|statistics|survey)\b/gi
    ];
    
    let credibilityScore = 0;
    credibleIndicators.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) credibilityScore += matches.length * 0.05;
    });
    fakeScore -= Math.min(credibilityScore, 0.25);
    if (credibilityScore > 0) confidenceFactors.push(0.1);
    
    // 5. Content length and structure (very short or very unstructured = suspicious)
    const wordCount = fullText.split(/\s+/).filter(w => w.length > 0).length;
    const sentenceCount = fullText.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
    const avgWordsPerSentence = sentenceCount > 0 ? wordCount / sentenceCount : 0;
    
    if (wordCount < 100) {
      fakeScore += 0.15; // Very short articles are suspicious
    } else if (wordCount > 300) {
      fakeScore -= 0.1; // Longer articles tend to be more credible
      confidenceFactors.push(0.08);
    }
    
    if (avgWordsPerSentence > 0 && avgWordsPerSentence < 8) {
      fakeScore += 0.05; // Very short sentences (typical of clickbait)
    }
    
    // 6. Specific fake news patterns
    const fakeNewsPatterns = [
      /\b(conspiracy|cover-up|they don't want you to know|mainstream media lies)\b/gi,
      /\b(viral video|just watch|you'll be shocked|nobody talks about)\b/gi,
      /\b(proven to work|100% effective|scientists baffled|doctors shocked)\b/gi
    ];
    
    let fakePatternScore = 0;
    fakeNewsPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) fakePatternScore += matches.length * 0.1;
    });
    fakeScore += Math.min(fakePatternScore, 0.3);
    if (fakePatternScore > 0) confidenceFactors.push(0.2);
    
    // 7. Satirical or humorous content detection (often misclassified as fake)
    const satiricalIndicators = [
      /\b(imaginary|fictional|not real|satire|joke|humor|parody)\b/gi,
      /\b(totally unbelievable|clearly fake|obviously|supposedly|allegedly)\b/gi
    ];
    
    let satiricalScore = 0;
    satiricalIndicators.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) satiricalScore += matches.length * 0.15;
    });
    if (satiricalScore > 0.2) {
      fakeScore = Math.max(fakeScore, 0.7); // High probability if explicitly satirical
      confidenceFactors.push(0.25);
    }
    
    // Normalize fake probability to 0-1 range
    let fake_probability = Math.max(0.05, Math.min(0.95, 0.3 + fakeScore));
    
    // Adjust based on title-content consistency
    const titleWords = title.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    const contentWords = content.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    const titleInContent = titleWords.filter(word => content.includes(word)).length / Math.max(titleWords.length, 1);
    
    if (titleInContent < 0.3 && wordCount > 200) {
      fake_probability += 0.1; // Title doesn't match content = suspicious
    }
    
    // Final normalization
    fake_probability = Math.max(0.05, Math.min(0.95, fake_probability));
    
    // Calculate confidence score based on multiple factors
    let baseConfidence = 0.4;
    baseConfidence += Math.min(wordCount / 2000, 0.3); // More content = more confident
    baseConfidence += confidenceFactors.reduce((sum, val) => sum + val, 0);
    
    // Adjust confidence based on how clear the signal is
    if (fake_probability > 0.7 || fake_probability < 0.3) {
      baseConfidence += 0.15; // Clear predictions = higher confidence
    } else {
      baseConfidence -= 0.1; // Ambiguous = lower confidence
    }
    
    const confidence_score = Math.max(0.3, Math.min(0.95, baseConfidence));
    
    return {
      fake_probability: parseFloat(fake_probability.toFixed(4)),
      confidence_score: parseFloat(confidence_score.toFixed(4))
    };
  } catch (error) {
    console.error('ML Model Error:', error);
    // Fallback: Return neutral prediction
    return {
      fake_probability: 0.5,
      confidence_score: 0.3
    };
  }
};

module.exports = { detectFakeNews };

