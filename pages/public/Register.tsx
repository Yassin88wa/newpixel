
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

const Register = () => {
  const navigate = useNavigate();

  useEffect(() => {
      // Redirect to login since registration is handled via Discord there
      setTimeout(() => navigate('/login'), 1000);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-[#030303] flex items-center justify-center">
        <div className="text-center">
            <Loader2 className="w-10 h-10 text-respect-blue animate-spin mx-auto mb-4" />
            <h2 className="text-white font-bold text-xl">جاري التوجيه لصفحة الدخول...</h2>
            <p className="text-gray-500 mt-2">التسجيل متاح فقط عبر ديسكورد</p>
        </div>
    </div>
  );
};

export default Register;
