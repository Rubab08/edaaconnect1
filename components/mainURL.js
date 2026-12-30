import axios from 'axios';

const API_URL =
  'https://shelve-aspirate-unretired.ngrok-free.dev/api';

axios.defaults.headers.common['ngrok-skip-browser-warning'] = 'true';




// GET REQUEST

export const getRequest = async (endpoint, config = {}) => {

  try {

    const response = await axios.get(
      `${API_URL}${endpoint}`,
      config
    );

    return response.data;

  } catch (error) {

    console.error(
      `Error in getRequest for ${endpoint}:`,
      error.message
    );

    throw error;

  }

};


// POST REQUEST

export const postRequest = async (
  endpoint,
  data,
  config = {}
) => {

  try {

    const response = await axios.post(
      `${API_URL}${endpoint}`,
      data,
      config
    );

    return response;

  } catch (error) {

    console.error(
      `Error in postRequest for ${endpoint}:`,
      error.message
    );

    throw error;

  }

};

export default API_URL;