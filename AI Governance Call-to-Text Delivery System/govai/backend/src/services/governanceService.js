const profanityList = [
  'damn',
  'hell',
  'idiot',
  'stupid',
  'trash',
  'hate',
  'shut up',
];

const hasProfanity = (text = '') => {
  const lower = text.toLowerCase();
  return profanityList.some((w) => lower.includes(w));
};

const maskPhoneNumbers = (text = '') =>
  text.replace(/(\+?\d[\d\s\-()]{6,}\d)/g, (match) =>
    match.replace(/\d/g, '*')
  );

const maskAddressInText = (text = '') =>
  text.replace(
    /\b\d{1,5}\s+[\w\s]{2,30}\s(?:street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr|way|court|ct|crescent|cres)\b/gi,
    '[REDACTED_ADDRESS]'
  );

export const applyGovernance = ({ transcription, aiResult, transcriptionConfidence }) => {
  const flags = [];
  let status = 'APPROVED';

  const confidence = Number(aiResult?.confidence ?? transcriptionConfidence ?? 0);
  if (confidence < 80) {
    flags.push('LOW_CONFIDENCE');
    status = 'REVIEW_REQUIRED';
  }

  if (hasProfanity(transcription)) {
    flags.push('INAPPROPRIATE');
    status = 'BLOCKED';
  }

  const entities = aiResult?.entities || {};
  if (!entities.order_id) {
    flags.push('MISSING_ORDER_ID');
    if (status !== 'BLOCKED') status = 'REVIEW_REQUIRED';
  }
  if (!entities.new_address) {
    flags.push('MISSING_ADDRESS');
    if (status !== 'BLOCKED') status = 'REVIEW_REQUIRED';
  }

  // Mask sensitive data
  let maskedTranscription = maskPhoneNumbers(transcription);
  maskedTranscription = maskAddressInText(maskedTranscription);
  if (entities.new_address && maskedTranscription.includes(entities.new_address)) {
    maskedTranscription = maskedTranscription.replaceAll(entities.new_address, '[REDACTED_ADDRESS]');
  }

  const maskedEntities = {
    ...entities,
    new_address: entities.new_address ? '[REDACTED_ADDRESS]' : undefined,
  };

  let governanceScore = 100;
  if (flags.includes('LOW_CONFIDENCE')) governanceScore -= 25;
  if (flags.includes('MISSING_ORDER_ID')) governanceScore -= 20;
  if (flags.includes('MISSING_ADDRESS')) governanceScore -= 15;
  if (flags.includes('INAPPROPRIATE')) governanceScore -= 40;
  governanceScore = Math.max(0, governanceScore);

  return {
    status,
    flags,
    governance_score: governanceScore,
    masked_transcription: maskedTranscription,
    masked_entities: maskedEntities,
    confidence,
  };
};
