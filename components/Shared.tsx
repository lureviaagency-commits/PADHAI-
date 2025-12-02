import React, { useRef, useState } from 'react';

// --- 3D TILT CARD (Premium Tech) ---
export const TiltCard: React.FC<{ children: React.ReactNode, className?: string, onClick?: () => void }> = ({ children, className, onClick }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Subtle tilt
    const rotateX = ((y - centerY) / centerY) * -4; 
    const rotateY = ((x - centerX) / centerX) * 4;

    setRotation({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotation({ x: 0, y: 0 });
  };

  return (
    <div className="perspective-container h-full">
      <div 
        ref={cardRef}
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        className={`glass-panel rounded-2xl h-full transition-all duration-300 ease-out preserve-3d ${onClick ? 'cursor-pointer hover:border-brand-500/30 hover:shadow-brand-500/10' : ''} ${className}`}
        style={{
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg) scale(${isHovered ? 1.02 : 1})`,
        }}
      >
        <div style={{ transform: 'translateZ(12px)' }}>
          {children}
        </div>
      </div>
    </div>
  );
};

// --- PREMIUM INPUT ---
export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label?: string, icon?: React.ReactNode }> = ({ label, icon, className, ...props }) => (
  <div className="w-full">
    {label && <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">{label}</label>}
    <div className="relative group">
      {icon && <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-brand-400 transition-colors pointer-events-none">{icon}</div>}
      <input
        className={`w-full bg-surface-900/60 border border-white/10 rounded-xl ${icon ? 'pl-11' : 'pl-4'} pr-4 py-3.5 text-white placeholder-slate-600 focus:outline-none focus:border-brand-500/50 focus:bg-surface-900 focus:ring-1 focus:ring-brand-500/20 transition-all duration-200 ${className}`}
        {...props}
      />
    </div>
  </div>
);

// --- PREMIUM BUTTON ---
export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'glass' | 'danger' }> = ({ children, variant = 'primary', className, ...props }) => {
  const baseStyles = "px-6 py-3 rounded-xl font-medium transition-all duration-300 transform active:scale-[0.98] flex items-center justify-center gap-2 relative overflow-hidden text-sm tracking-wide disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-brand-600 hover:bg-brand-500 text-white shadow-lg shadow-brand-900/40 border border-brand-500/20 hover:shadow-brand-500/20",
    secondary: "bg-surface-800 hover:bg-surface-700 text-slate-200 border border-white/5 hover:border-white/10",
    outline: "bg-transparent border border-slate-600 hover:border-brand-400 text-slate-300 hover:text-brand-400",
    ghost: "bg-transparent hover:bg-white/5 text-slate-400 hover:text-white",
    glass: "backdrop-blur-md bg-white/5 hover:bg-white/10 text-white border border-white/10 shadow-sm",
    danger: "bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20"
  };
  
  return (
    <button className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
};

// --- STATUS BADGE ---
export const Badge: React.FC<{ children: React.ReactNode, variant?: 'brand' | 'accent' | 'success' | 'outline', className?: string }> = ({ children, variant = 'brand', className }) => {
  const styles = {
    brand: 'bg-brand-500/10 text-brand-300 border-brand-500/20',
    accent: 'bg-accent-purple/10 text-accent-purple border-accent-purple/20',
    success: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
    outline: 'bg-transparent text-slate-400 border-slate-700 border',
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${styles[variant]} flex items-center gap-1.5 w-fit ${className || ''}`}>
      {children}
    </span>
  );
};