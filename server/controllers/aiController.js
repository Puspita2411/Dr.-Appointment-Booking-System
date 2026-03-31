const Doctor = require('../models/Doctor');

// Rule-based AI engine for symptom checking and doctor recommendations
const symptomMap = {
  // Head & Neurological
  headache: { condition: 'Tension headache / Migraine', specialty: 'Neurologist', severity: 'moderate' },
  migraine: { condition: 'Migraine', specialty: 'Neurologist', severity: 'moderate' },
  dizziness: { condition: 'Vertigo / Inner ear disorder', specialty: 'ENT Specialist', severity: 'moderate' },
  seizure: { condition: 'Seizure disorder / Epilepsy', specialty: 'Neurologist', severity: 'high' },
  memory: { condition: 'Memory issues / Cognitive decline', specialty: 'Neurologist', severity: 'high' },
  numbness: { condition: 'Nerve compression / Neuropathy', specialty: 'Neurologist', severity: 'moderate' },

  // Heart & Chest
  'chest pain': { condition: 'Possible cardiac issue', specialty: 'Cardiologist', severity: 'high' },
  palpitation: { condition: 'Heart palpitations / Arrhythmia', specialty: 'Cardiologist', severity: 'high' },
  'shortness of breath': { condition: 'Respiratory / Cardiac issue', specialty: 'Pulmonologist', severity: 'high' },
  'high blood pressure': { condition: 'Hypertension', specialty: 'Cardiologist', severity: 'high' },
  hypertension: { condition: 'Hypertension', specialty: 'Cardiologist', severity: 'high' },

  // Skin
  rash: { condition: 'Skin allergy / Dermatitis', specialty: 'Dermatologist', severity: 'low' },
  acne: { condition: 'Acne vulgaris', specialty: 'Dermatologist', severity: 'low' },
  eczema: { condition: 'Eczema / Atopic dermatitis', specialty: 'Dermatologist', severity: 'moderate' },
  psoriasis: { condition: 'Psoriasis', specialty: 'Dermatologist', severity: 'moderate' },
  'hair loss': { condition: 'Alopecia', specialty: 'Dermatologist', severity: 'low' },
  itching: { condition: 'Allergic reaction / Dermatitis', specialty: 'Dermatologist', severity: 'low' },

  // Stomach / Digestive
  'stomach pain': { condition: 'Gastritis / IBS', specialty: 'Gastroenterologist', severity: 'moderate' },
  vomiting: { condition: 'Gastroenteritis / Food poisoning', specialty: 'Gastroenterologist', severity: 'moderate' },
  nausea: { condition: 'Gastritis / Motion sickness', specialty: 'Gastroenterologist', severity: 'low' },
  diarrhea: { condition: 'Gastroenteritis / IBS', specialty: 'Gastroenterologist', severity: 'moderate' },
  constipation: { condition: 'Constipation / IBS', specialty: 'Gastroenterologist', severity: 'low' },
  acidity: { condition: 'GERD / Acid reflux', specialty: 'Gastroenterologist', severity: 'low' },
  'acid reflux': { condition: 'GERD', specialty: 'Gastroenterologist', severity: 'low' },
  jaundice: { condition: 'Liver disease / Hepatitis', specialty: 'Gastroenterologist', severity: 'high' },

  // Bones & Joints
  'joint pain': { condition: 'Arthritis / Joint inflammation', specialty: 'Orthopedist', severity: 'moderate' },
  'back pain': { condition: 'Musculoskeletal pain / Disc issue', specialty: 'Orthopedist', severity: 'moderate' },
  'knee pain': { condition: 'Knee injury / Arthritis', specialty: 'Orthopedist', severity: 'moderate' },
  fracture: { condition: 'Bone fracture', specialty: 'Orthopedist', severity: 'high' },
  arthritis: { condition: 'Arthritis', specialty: 'Rheumatologist', severity: 'moderate' },

  // Eyes
  'eye pain': { condition: 'Eye strain / Infection', specialty: 'Ophthalmologist', severity: 'moderate' },
  'blurred vision': { condition: 'Vision problem / Refractive error', specialty: 'Ophthalmologist', severity: 'moderate' },
  'red eye': { condition: 'Conjunctivitis / Eye infection', specialty: 'Ophthalmologist', severity: 'low' },

  // ENT
  'sore throat': { condition: 'Pharyngitis / Tonsillitis', specialty: 'ENT Specialist', severity: 'low' },
  'ear pain': { condition: 'Ear infection / Otitis', specialty: 'ENT Specialist', severity: 'moderate' },
  'hearing loss': { condition: 'Hearing impairment', specialty: 'ENT Specialist', severity: 'high' },
  'runny nose': { condition: 'Rhinitis / Common cold', specialty: 'General Physician', severity: 'low' },
  sneezing: { condition: 'Allergic rhinitis / Cold', specialty: 'General Physician', severity: 'low' },

  // Children
  fever: { condition: 'Fever (possibly viral/bacterial)', specialty: 'General Physician', severity: 'moderate' },
  cough: { condition: 'Upper respiratory tract infection', specialty: 'General Physician', severity: 'low' },
  cold: { condition: 'Common cold', specialty: 'General Physician', severity: 'low' },

  // Mental Health
  anxiety: { condition: 'Anxiety disorder', specialty: 'Psychiatrist', severity: 'moderate' },
  depression: { condition: 'Depression', specialty: 'Psychiatrist', severity: 'high' },
  insomnia: { condition: 'Sleep disorder / Insomnia', specialty: 'Psychiatrist', severity: 'moderate' },
  stress: { condition: 'Stress / Burnout', specialty: 'Psychiatrist', severity: 'moderate' },

  // Diabetes / Endocrine
  diabetes: { condition: 'Diabetes mellitus', specialty: 'Endocrinologist', severity: 'high' },
  thyroid: { condition: 'Thyroid disorder', specialty: 'Endocrinologist', severity: 'moderate' },
  obesity: { condition: 'Obesity / Metabolic disorder', specialty: 'Endocrinologist', severity: 'moderate' },

  // Kidney / Urology
  'kidney pain': { condition: 'Kidney stones / UTI', specialty: 'Nephrologist', severity: 'high' },
  'urinary pain': { condition: 'Urinary tract infection', specialty: 'Urologist', severity: 'moderate' },
  'frequent urination': { condition: 'UTI / Diabetes / Prostate issue', specialty: 'Urologist', severity: 'moderate' },

  // Lungs
  asthma: { condition: 'Asthma / Bronchospasm', specialty: 'Pulmonologist', severity: 'high' },
  'breathing difficulty': { condition: 'Respiratory issue', specialty: 'Pulmonologist', severity: 'high' },

  // Women's Health
  'irregular periods': { condition: 'Menstrual irregularity / PCOS', specialty: 'Gynecologist', severity: 'moderate' },
  pregnancy: { condition: 'Pregnancy', specialty: 'Gynecologist', severity: 'moderate' },

  // Teeth
  toothache: { condition: 'Dental caries / Tooth infection', specialty: 'Dentist', severity: 'moderate' },
  'gum pain': { condition: 'Gingivitis / Periodontal disease', specialty: 'Dentist', severity: 'moderate' },
};

// Chatbot knowledge base
const botResponses = {
  greet: ['hello', 'hi', 'hey', 'good morning', 'good evening', 'good afternoon', 'namaste'],
  book: ['book', 'appointment', 'schedule', 'consult', 'see a doctor', 'make appointment'],
  cancel: ['cancel', 'cancellation', 'cancelappointment'],
  reschedule: ['reschedule', 'change appointment', 'change date'],
  emergency: ['emergency', 'urgent', 'critical', 'serious', 'chest pain'],
  fees: ['fees', 'charges', 'cost', 'price', 'how much'],
  timing: ['timing', 'time', 'hours', 'when', 'working hours', 'available'],
  specialization: ['specialization', 'specialist', 'department', 'type of doctor'],
  location: ['location', 'where', 'hospital', 'clinic', 'address'],
};

const analyzeSymptoms = (symptoms) => {
  const lower = symptoms.toLowerCase();
  const results = [];

  for (const [key, value] of Object.entries(symptomMap)) {
    if (lower.includes(key)) {
      results.push({ symptom: key, ...value });
    }
  }

  if (results.length === 0) return null;

  // Get highest severity
  const highSeverity = results.find(r => r.severity === 'high');
  const primary = highSeverity || results[0];

  const specialties = [...new Set(results.map(r => r.specialty))];
  return { primary, specialties, allResults: results };
};

// @POST /api/ai/chat
const chat = async (req, res) => {
  try {
    const { message } = req.body;
    const lower = message.toLowerCase();

    // Check for Gemini API key
    if (process.env.GEMINI_API_KEY) {
      return await geminiChat(req, res, message);
    }

    let reply = '';
    let action = null;

    // Greetings
    if (botResponses.greet.some(g => lower.includes(g))) {
      reply = "👋 Hello! I'm **MediBot**, your AI health assistant for Dr. Appointment Booking System.\n\nI can help you:\n• 🔍 Find the right doctor\n• 📅 Guide you through booking\n• 🩺 Check your symptoms\n• ❓ Answer questions\n\nWhat can I do for you today?";
    }
    // Emergency
    else if (botResponses.emergency.some(g => lower.includes(g))) {
      reply = "🚨 **This sounds like an emergency!**\n\nPlease:\n1. Call **112** (Emergency) immediately\n2. Or visit the nearest hospital ER\n3. Or use our **Emergency Book Now** feature on the home page\n\n⚠️ Do NOT delay if you're experiencing chest pain or difficulty breathing.";
      action = 'emergency';
    }
    // Booking
    else if (botResponses.book.some(g => lower.includes(g))) {
      reply = "📅 **How to Book an Appointment:**\n\n1. 🔍 Go to **Find Doctors** page\n2. 🔎 Search by specialization or name\n3. 👤 Click on a doctor's profile\n4. 📅 Select your preferred date\n5. ⏰ Choose an available time slot\n6. ✅ Confirm & pay\n\nWould you like me to take you to the doctors list?";
      action = 'navigate_doctors';
    }
    // Cancel
    else if (botResponses.cancel.some(g => lower.includes(g))) {
      reply = "❌ **To Cancel an Appointment:**\n\n1. Go to your **Patient Dashboard**\n2. Click **My Appointments**\n3. Find the appointment you want to cancel\n4. Click the **Cancel** button\n\nNote: Please cancel at least 24 hours before the appointment.";
      action = 'navigate_dashboard';
    }
    // Reschedule
    else if (botResponses.reschedule.some(g => lower.includes(g))) {
      reply = "🔄 **To Reschedule an Appointment:**\n\n1. Go to your **Patient Dashboard**\n2. Click **My Appointments**\n3. Find your appointment\n4. Click **Reschedule**\n5. Select a new date & time\n\nYour previous slot will be freed for other patients.";
      action = 'navigate_dashboard';
    }
    // Fees
    else if (botResponses.fees.some(g => lower.includes(g))) {
      const doctors = await Doctor.find({ isActive: true }).select('name specialization fees').limit(5).sort({ fees: 1 });
      reply = `💰 **Doctor Consultation Fees:**\n\nFees vary by specialization. Here are some examples:\n\n${doctors.map(d => `• **${d.name}** (${d.specialization}) — ₹${d.fees}`).join('\n')}\n\nVisit the Doctors page to see all available doctors and their fees.`;
    }
    // Timing / hours
    else if (botResponses.timing.some(g => lower.includes(g))) {
      reply = "🕐 **Consultation Hours:**\n\n☀️ **Morning Session:** 9:00 AM – 1:00 PM\n🌆 **Evening Session:** 5:00 PM – 8:00 PM\n\nMost doctors work **Monday to Friday**. Some also work on Saturdays.\n\nCheck the individual doctor's profile for exact availability.";
    }
    // Specialization
    else if (botResponses.specialization.some(g => lower.includes(g))) {
      reply = "🏥 **Available Specializations:**\n\n• General Physician\n• Cardiologist (Heart)\n• Dermatologist (Skin)\n• Neurologist (Brain & Nerves)\n• Orthopedist (Bones & Joints)\n• Pediatrician (Children)\n• Psychiatrist (Mental Health)\n• Gynecologist\n• ENT Specialist\n• Dentist\n• Gastroenterologist\n• Ophthalmologist (Eyes)\n• And more!\n\nUse the **Symptom Checker** if you're unsure which specialist you need!";
    }
    // Symptom detection from chat
    else {
      const analysis = analyzeSymptoms(lower);
      if (analysis) {
        const { primary, specialties } = analysis;
        const severityEmoji = primary.severity === 'high' ? '🔴' : primary.severity === 'moderate' ? '🟡' : '🟢';
        reply = `🩺 **Based on your symptoms, here's what I found:**\n\n**Possible Condition:** ${primary.condition}\n**Recommended Specialist:** ${primary.specialty}\n**Severity:** ${severityEmoji} ${primary.severity.charAt(0).toUpperCase() + primary.severity.slice(1)}\n\n${specialties.length > 1 ? `**You may also consult:** ${specialties.slice(1).join(', ')}\n\n` : ''}💡 Use our **Symptom Checker** for a detailed analysis, or go to **Find Doctors** to book with a ${primary.specialty}.`;
        action = 'symptom_check';
      } else {
        reply = "🤔 I'm not sure I understand that. Here's what I can help with:\n\n• 🩺 **Symptom checking** — just describe your symptoms!\n• 📅 **Book an appointment** — say \"I want to book\"\n• 👨‍⚕️ **Find doctors** — say \"find a cardiologist\"\n• ❌ **Cancel appointment** — say \"cancel my appointment\"\n• 💰 **Check fees** — say \"what are the fees\"\n\nTry describing your symptoms and I'll suggest the right doctor! 😊";
      }
    }

    res.json({ reply, action });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Gemini API integration (used if API key is set)
const geminiChat = async (req, res, message) => {
  try {
    const fetch = require('node-fetch');
    const systemPrompt = `You are MediBot, an AI health assistant for Dr. Appointment Booking System. 
    You help patients find the right doctors, book appointments, and understand their symptoms.
    Available specializations: General Physician, Cardiologist, Dermatologist, Neurologist, Orthopedist, Pediatrician, Psychiatrist, Gynecologist, ENT Specialist, Dentist, Gastroenterologist, Ophthalmologist.
    Always recommend seeing a real doctor. Keep responses concise, friendly, and helpful. Use emojis appropriately.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: systemPrompt + '\n\nUser: ' + message }] }]
      })
    });
    const data = await response.json();
    const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't process that. Please try again.";
    res.json({ reply, action: null });
  } catch (err) {
    res.status(500).json({ message: 'AI service unavailable' });
  }
};

// @POST /api/ai/symptom-check
const symptomCheck = async (req, res) => {
  try {
    const { symptoms } = req.body;
    const analysis = analyzeSymptoms(symptoms);

    if (!analysis) {
      return res.json({
        found: false,
        message: "I couldn't identify specific conditions from your symptoms. Please consult a General Physician for a proper diagnosis.",
        recommendedSpecialty: 'General Physician',
        doctors: await Doctor.find({ specialization: 'General Physician', isActive: true }).select('-password').limit(4).sort({ rating: -1 })
      });
    }

    const { primary, specialties, allResults } = analysis;
    const doctors = await Doctor.find({
      specialization: primary.specialty,
      isActive: true
    }).select('-password').limit(4).sort({ rating: -1, experience: -1 });

    res.json({
      found: true,
      primaryCondition: primary.condition,
      severity: primary.severity,
      recommendedSpecialty: primary.specialty,
      allSpecialties: specialties,
      allConditions: allResults,
      doctors,
      advice: primary.severity === 'high'
        ? '⚠️ Your symptoms seem serious. Please seek medical attention soon.'
        : primary.severity === 'moderate'
        ? '📋 It\'s advisable to book a consultation within a few days.'
        : '✅ Your symptoms are mild. Monitor them, and consult if they persist.'
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { chat, symptomCheck };
