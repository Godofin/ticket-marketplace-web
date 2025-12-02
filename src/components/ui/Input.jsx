import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

const Input = ({ icon: Icon, ...props }) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = props.type === 'password';

  return (
    <div className="relative mb-5 group">
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-[#0091AD] transition-colors">
            <Icon size={18} />
          </div>
        )}
        
        <input
          className={`w-full ${Icon ? 'pl-11' : 'pl-4'} pr-10 py-3.5 bg-gray-50 border border-transparent rounded-lg focus:bg-white focus:ring-2 focus:ring-[#0091AD]/20 focus:border-[#0091AD] outline-none transition-all duration-200 text-gray-900 placeholder-gray-400 font-medium`}
          type={isPassword ? (showPassword ? 'text' : 'password') : props.type}
          {...props}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </div>
  );
};

export default Input;