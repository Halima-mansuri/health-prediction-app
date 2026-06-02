import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const patientService = {
  // Get all patients
  getAllPatients: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/patients`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch patients' };
    }
  },

  // Get a single patient by ID
  getPatient: async (id) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/patients/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to fetch patient' };
    }
  },

  // Create a new patient
  createPatient: async (patientData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/patients`, patientData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to create patient' };
    }
  },

  // Update an existing patient
  updatePatient: async (id, patientData) => {
    try {
      const response = await axios.put(`${API_BASE_URL}/patients/${id}`, patientData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to update patient' };
    }
  },

  // Delete a patient
  deletePatient: async (id) => {
    try {
      const response = await axios.delete(`${API_BASE_URL}/patients/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Failed to delete patient' };
    }
  },

  // Health check
  healthCheck: async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/health`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { error: 'Health check failed' };
    }
  }
};

export default patientService;
