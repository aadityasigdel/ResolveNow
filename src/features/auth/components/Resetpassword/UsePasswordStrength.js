import { useEffect, useState } from "react";

export const usePasswordStrength = (password) => {
    const [strength, setStrength] = useState({
        score: 0,
        criteria: {
            length: false,
            uppercase: false,
            lowercase: false,
            number: false,
            special: false,
        },
    });

    useEffect(() => {
        const criteria = {
            length: password.length >= 5,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /[0-9]/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
        };
        const score = Object.values(criteria).filter(Boolean).length;
        setStrength({ score, criteria });
    }, [password]);

    return strength;
};
