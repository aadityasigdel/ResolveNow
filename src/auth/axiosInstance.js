import axios from "axios";
import React from 'react'
const baseURL = process.env.REACT_APP_API_BASE_URL;
if (!baseURL) {
    console.warn("⚠️ REACT_APP_API_BASE_URL is not defined in your .env file");
}
const axiosInstance = axios.create({
    baseURL: SecretURL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

