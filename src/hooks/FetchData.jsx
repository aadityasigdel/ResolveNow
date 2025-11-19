import { stat } from "fs";
import React, { useState } from "react";

export default function FetchData() {
    const [result, setResult] = useState([]);
    const [responseError, setResponseError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errorCode, setErrorCode] = useState();
    const [statusCode, setStatusCode] = useState(null);

    const useFetchData = async (url) => {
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
