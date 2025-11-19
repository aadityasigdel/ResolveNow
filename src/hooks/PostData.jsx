import React from "react";

export default function PostData() {
    const [result, setResult] = useState([]);
    const [responseError, setResponseError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorCode, setErrorCode] = useState();
    const [statusCode, setStatusCode] = useState(null);

    const usePostData = async (url, newFormData) => {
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
