import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../AuthContext';

const OAuthSuccess = () => {
    const [searchParams] = useSearchParams();
    const { oauthSuccess } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const token = searchParams.get('token');
        if (token) {
            oauthSuccess(token);
            navigate('/dashboard');
        } else {
            navigate('/login');
        }
    }, [searchParams, oauthSuccess, navigate]);

    return (
        <div style={styles.container}>
            <h2>Logging you in...</h2>
        </div>
    );
};

const styles = {
    container: { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f4f7f6' }
};

export default OAuthSuccess;
