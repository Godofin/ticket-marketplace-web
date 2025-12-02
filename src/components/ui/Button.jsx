import React from 'react';
import { Loader2 } from 'lucide-react';

const Button = ({ children, isLoading, variant = 'primary', ...props }) => {
  const baseStyles = "w-full py-3.5 px-4 font-bold rounded-lg transition-all duration-200 transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center gap-2 text-sm uppercase tracking-wide";
  
  const variants = {
    primary: "bg-[#0091AD] hover:bg-[#2E6F95] text-white shadow-lg shadow-[#0091AD]/30",
    secondary: "bg-[#B7094C] hover:bg-[#892B64] text-white shadow-lg shadow-[#B7094C]/30",
    outline: "bg-transparent border-2 border-[#0091AD] text-[#0091AD] hover:bg-[#0091AD]/5"
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant] || variants.primary}`}
      disabled={isLoading}
      {...props}
    >
      {isLoading ? <Loader2 size={20} className="animate-spin" /> : children}
    </button>
  );
};

export default Button;