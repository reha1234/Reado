// components/books/DefaultBookCover.tsx
"use client";

interface DefaultBookCoverProps {
  title: string;
  author?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

// Generate a consistent gradient based on title hash
function getGradientFromTitle(title: string): string {
  // Create a simple hash from title
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = title.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  // Use hash to select from predefined gradients
  const gradients = [
    'bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700',
    'bg-gradient-to-br from-amber-500 via-orange-600 to-red-700',
    'bg-gradient-to-br from-purple-500 via-indigo-600 to-blue-700',
    'bg-gradient-to-br from-pink-500 via-rose-600 to-red-700',
    'bg-gradient-to-br from-blue-500 via-cyan-600 to-teal-700',
    'bg-gradient-to-br from-green-500 via-emerald-600 to-teal-700',
    'bg-gradient-to-br from-violet-500 via-purple-600 to-fuchsia-700',
    'bg-gradient-to-br from-amber-400 via-yellow-500 to-orange-600',
    'bg-gradient-to-br from-slate-500 via-gray-600 to-stone-700',
    'bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700',
    'bg-gradient-to-br from-teal-500 via-emerald-600 to-green-700',
    'bg-gradient-to-br from-rose-500 via-pink-600 to-fuchsia-700',
  ];
  
  const index = Math.abs(hash) % gradients.length;
  return gradients[index];
}

// Get initials from title
function getInitials(title: string, author?: string): string {
  const words = title.split(' ').filter(w => w.length > 0);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  if (words.length === 1) {
    return words[0].substring(0, 2).toUpperCase();
  }
  if (author) {
    const authorWords = author.split(' ').filter(w => w.length > 0);
    if (authorWords.length > 0) {
      return ((words[0]?.[0] || '') + authorWords[0][0]).toUpperCase();
    }
  }
  return '📚';
}

export default function DefaultBookCover({ 
  title, 
  author, 
  className = '', 
  size = 'md' 
}: DefaultBookCoverProps) {
  const gradient = getGradientFromTitle(title);
  const initials = getInitials(title, author);
  
  const sizeClasses = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-6xl',
  };
  
  return (
    <div className={`${gradient} ${className} flex items-center justify-center relative overflow-hidden shadow-lg`}>
      {/* Decorative pattern overlay */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 w-full h-full" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}></div>
      </div>
      
      {/* Book spine effect */}
      <div className="absolute left-0 top-0 bottom-0 w-2 bg-black/20"></div>
      
      {/* Content */}
      <div className="relative z-10 text-center p-4">
        <div className={`${sizeClasses[size]} font-bold text-white drop-shadow-lg mb-2`}>
          {initials}
        </div>
        {size === 'lg' && (
          <div className="text-white/90 text-xs font-medium mt-2 px-2">
            {title.length > 20 ? title.substring(0, 20) + '...' : title}
          </div>
        )}
      </div>
      
      {/* Shine effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent pointer-events-none"></div>
    </div>
  );
}

