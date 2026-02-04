import { Navigate, Outlet } from 'react-router-dom';

const PrivateRoute = () => {

    // İleride burası gerçek bir auth sistemine bağlanacak.
    const token = localStorage.getItem('token');

    return token ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PrivateRoute;