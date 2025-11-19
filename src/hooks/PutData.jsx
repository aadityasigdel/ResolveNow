import React from 'react'

export default function PutData() {
  const [result, setResult] = useState([]);
    const [responseError, setResponseError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorCode, setErrorCode] = useState();
    const [statusCode, setStatusCode] = useState(null);

    const usePutData = async (url, updateFormData) => {
        try {
            //set Data to hooks
        } catch {
            //Display Errors
        }
    };

    return {
        result,
        responseError,
        loading,
        errorCode,
        statusCode,
    };
}
