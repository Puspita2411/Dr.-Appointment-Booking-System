import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;

export const SPECIALIZATIONS = [
  'General Physician', 'Cardiologist', 'Dermatologist', 'Neurologist',
  'Orthopedist', 'Pediatrician', 'Psychiatrist', 'Gynecologist',
  'Ophthalmologist', 'ENT Specialist', 'Dentist', 'Gastroenterologist',
  'Pulmonologist', 'Urologist', 'Endocrinologist', 'Nephrologist',
  'Rheumatologist', 'Physiotherapist', 'Oncologist', 'Radiologist'
];

export const SPEC_ICONS = {
  'General Physician': '🩺', 'Cardiologist': '❤️', 'Dermatologist': '🌿',
  'Neurologist': '🧠', 'Orthopedist': '🦴', 'Pediatrician': '👶',
  'Psychiatrist': '🧘', 'Gynecologist': '👩‍⚕️', 'Ophthalmologist': '👁️',
  'ENT Specialist': '👂', 'Dentist': '🦷', 'Gastroenterologist': '🫃',
  'Pulmonologist': '🫁', 'Urologist': '⚕️', 'Endocrinologist': '🔬',
  'Nephrologist': '💧', 'Oncologist': '🎗️', 'Physiotherapist': '💪',
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
};

export const formatCurrency = (amount) => `₹${amount}`;

export const getInitials = (name) => {
  if (!name) return '?';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
};

export const renderStars = (rating) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - half);
};
