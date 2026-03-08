import { FcGoogle } from "react-icons/fc";
import Button from "../../../../components/ui/Button";

const SocialLogin = () => {
    return (
        <Button type="submit" variant="secondary" fullWidth>
            <FcGoogle className="text-xl" />
            <span>Google</span>
        </Button>
    );
};

export default SocialLogin;
